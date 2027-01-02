import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { ACTIONS } from './activity.mjs'
import { actionLabel, classifyItem, classifyTool, isRefusal } from './classify.mjs'
import { loadConfig } from './config.mjs'
import { MAX_MINIS, MINIS_OVERFLOW_MODES } from './sprites.mjs'
import { patchThemeLiveOverride } from './theme.mjs'

export const ACTIVE_SUBAGENT_STATUSES = ['pending', 'running', 'waiting']

/**
 * Classify a dynamic tool name into one of Busy Clawd's scene ids.
 */
export function classifyToolName(toolName) {
  return ACTIONS[classifyTool(toolName).action].scene
}

/**
 * Map a T3 Code projection turn item row to a Busy Clawd scene id.
 */
export function mapTurnItemToScene(item) {
  if (!item) return 'think'
  if (item.status === 'failed') return ACTIONS.error.scene
  const payload = JSON.parse(item.payload_json || '{}')
  return ACTIONS[classifyItem({ ...payload, type: item.type })?.action ?? 'think'].scene
}

/** Most tool calls are shorter than one poll, so a finished one stays on show this long. */
const HOLD_MS = 2000
/** A lead whose newest step is still an agent it started this long ago is blocked on that agent, not thinking. */
const BLOCKED_ON_AGENT_MS = 10_000
const EVENT_WINDOW_MS = 15_000
const RECENT_ITEMS = 40
/** Only on show while they are open: once settled they are history, not an action. */
const OPEN_ONLY = new Set(['approval_request', 'link_request', 'handoff_request', 'user_input_request', 'secret_request', 'checkpoint'])
const REQUEST_ACTIONS = { user_input: 'question', 'mcp-elicitation': 'question' }

function readItem(db, row) {
  const payload = db
    .prepare(
      `SELECT json_extract(payload_json, '$.toolName') AS toolName,
              CASE WHEN json_type(payload_json, '$.input') = 'object' THEN NULL ELSE json_extract(payload_json, '$.input') END AS command,
              CASE WHEN json_type(payload_json, '$.input') = 'object' THEN json_extract(payload_json, '$.input') END AS input,
              json_extract(payload_json, '$.fileName') AS fileName,
              json_extract(payload_json, '$.operation') AS operation,
              json_extract(payload_json, '$.failure') AS failure,
              json_extract(payload_json, '$.startedAt') AS startedAt,
              json_extract(payload_json, '$.completedAt') AS completedAt
       FROM orchestration_v2_projection_turn_items WHERE turn_item_id = ?`,
    )
    .get(row.turn_item_id)
  return { ...row, ...payload, failure: JSON.parse(payload.failure ?? 'null'), input: payload.input ? JSON.parse(payload.input) : payload.command }
}

/**
 * What the agent behind these items is doing at nowMs: its newest step that is running or only just finished.
 * rows = the newest items first, without payloads. Payloads can be megabytes, so only candidates are read.
 */
function currentStep(db, rows, nowMs) {
  for (const row of rows) {
    const open = ACTIVE_SUBAGENT_STATUSES.includes(row.status)
    if (!open && (OPEN_ONLY.has(row.type) || nowMs - Date.parse(row.updated_at) > HOLD_MS)) continue
    if (!classifyItem(row)) continue
    const item = readItem(db, row)
    // Starting an agent and changing the list are moments, though both items stay open long after.
    const momentAt = row.type === 'subagent' ? item.startedAt : row.type === 'todo_list' ? row.updated_at : open ? null : item.completedAt
    if (momentAt && nowMs - Date.parse(momentAt) > HOLD_MS) continue
    const step = classifyItem(item)
    if (!step) continue
    const { action, detail } = row.status === 'failed' ? { action: isRefusal(item.failure) ? 'refused' : 'error', detail: null } : step
    return { action, actionDetail: detail, actionId: row.turn_item_id }
  }
  return null
}

/** What an agent is doing between steps. */
function betweenSteps(db, rows, { run, hasAgents, nowMs }) {
  const last = rows.find(r => r.type === 'reasoning' || classifyItem(r))
  const blocked =
    hasAgents &&
    (run?.status === 'waiting' ||
      (last?.type === 'subagent' &&
        ACTIVE_SUBAGENT_STATUSES.includes(last.status) &&
        nowMs - Date.parse(readItem(db, last).startedAt) > BLOCKED_ON_AGENT_MS))
  const action = blocked ? 'wait' : 'think'
  return { action, actionDetail: null, actionId: `${action}:${last?.turn_item_id ?? run?.run_id ?? ''}` }
}

function recentRunItems(db, runId) {
  return db
    .prepare(
      `SELECT turn_item_id, type, status, updated_at FROM orchestration_v2_projection_turn_items
       WHERE run_id = ? ORDER BY ordinal DESC LIMIT ${RECENT_ITEMS}`,
    )
    .all(runId)
}

/** Items of the run that are still open but too far back to be among the recent ones, like a long build. */
function openRunItems(db, threadId, runId) {
  return db
    .prepare(
      `SELECT turn_item_id, type, status, updated_at FROM orchestration_v2_projection_turn_items
       WHERE thread_id = ? AND run_id = ? AND status IN ('pending', 'running', 'waiting') ORDER BY ordinal DESC`,
    )
    .all(threadId, runId)
}

function leadStep(db, run, { hasAgents, nowMs }) {
  const pending = db
    .prepare(
      `SELECT runtime_request_id, kind FROM orchestration_v2_projection_runtime_requests
       WHERE thread_id = ? AND status = 'pending' LIMIT 1`,
    )
    .get(run.thread_id)
  const rows = recentRunItems(db, run.run_id)
  if (pending) {
    return { rows, action: REQUEST_ACTIONS[pending.kind] ?? 'approval', actionDetail: null, actionId: pending.runtime_request_id }
  }
  const seen = new Set(rows.map(r => r.turn_item_id))
  const older = openRunItems(db, run.thread_id, run.run_id).filter(r => !seen.has(r.turn_item_id))
  return { rows, ...(currentStep(db, [...rows, ...older], nowMs) ?? betweenSteps(db, rows, { run, hasAgents, nowMs })) }
}

/** A subagent's own thread need not have runs, so its newest items are read by thread. */
function childStep(db, childThreadId, { hasAgents, nowMs }) {
  const rows = db
    .prepare(
      `SELECT turn_item_id, type, status, updated_at FROM orchestration_v2_projection_turn_items
       WHERE thread_id = ? ORDER BY ordinal DESC LIMIT 8`,
    )
    .all(childThreadId)
  return currentStep(db, rows, nowMs) ?? betweenSteps(db, rows, { hasAgents, nowMs })
}

/** The refusal that ended the thread's latest run, or null. It stands until the next run starts. */
function lastRefusal(db, threadId) {
  const run = db
    .prepare(`SELECT run_id, status FROM orchestration_v2_projection_runs WHERE thread_id = ? AND status <> 'queued' ORDER BY ordinal DESC LIMIT 1`)
    .get(threadId)
  if (run?.status !== 'failed') return null
  const row = db
    .prepare(
      `SELECT turn_item_id, updated_at, json_extract(payload_json, '$.failure') AS failure FROM orchestration_v2_projection_turn_items
       WHERE thread_id = ? AND run_id = ? AND type = 'error' AND status = 'failed' ORDER BY updated_at DESC LIMIT 1`,
    )
    .get(threadId, run.run_id)
  return row && isRefusal(JSON.parse(row.failure ?? 'null')) ? { action: 'refused', actionDetail: null, actionId: row.turn_item_id, refusedAt: row.updated_at } : null
}

/** One agent, whatever its number of rows: its thread here or on a linked computer. A subagent without a thread is its own row. */
const AGENT_KEY = `COALESCE(
  child_thread_id,
  json_extract(payload_json, '$.remoteChild.environmentId') || ':' || json_extract(payload_json, '$.remoteChild.threadId'),
  subagent_id
) AS agent_key`

/** A thread's subagents that are at work. */
const ACTIVE_BY_THREAD = `SELECT subagent_id, thread_id, child_thread_id, provider, driver, origin, status, started_at, completed_at, updated_at, payload_json, ${AGENT_KEY}
  FROM orchestration_v2_projection_subagents
  WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting')`

const targetOf = input => input?.threadId ?? input?.taskId ?? input?.to ?? input?.Recipient ?? input?.target ?? null

/** Real one-shot happenings of the last few seconds. Ids are stable, so each is acted out once. */
function recentEvents(db, threadId, rows, nowMs, activeSubagents) {
  const cutoff = new Date(nowMs - EVENT_WINDOW_MS).toISOString()
  const events = []
  // An agent is on the stage with one of its rows. What happens to the others happens to that one.
  const onStage = new Map(activeSubagents.map(s => [s.agentKey, s.id]))
  const idOf = a => onStage.get(a.agent_key) ?? a.subagent_id
  const agents = db
    .prepare(
      `SELECT subagent_id, status, started_at, completed_at, ${AGENT_KEY}
       FROM orchestration_v2_projection_subagents WHERE thread_id = ? ORDER BY started_at DESC LIMIT 200`,
    )
    .all(threadId)
  for (const a of agents) {
    if (a.started_at >= cutoff) events.push({ id: `delegate:${a.subagent_id}`, kind: 'delegate', agentId: idOf(a), ts: a.started_at })
    if (a.completed_at >= cutoff && (a.status === 'completed' || a.status === 'failed')) {
      events.push({ id: `result:${a.subagent_id}`, kind: 'result', agentId: idOf(a), ts: a.completed_at })
    }
  }
  for (const row of rows) {
    if (row.type !== 'dynamic_tool' || row.status !== 'completed' || row.updated_at < cutoff) continue
    const item = readItem(db, row)
    if (item.completedAt < cutoff || classifyTool(item.toolName).action !== 'message') continue
    const target = targetOf(item.input)
    const agent = target && agents.find(a => [a.agent_key, a.subagent_id].some(id => id === target || id.endsWith(`:${target}`)))
    events.push({ id: `message:${row.turn_item_id}`, kind: 'message', agentId: agent ? idOf(agent) : null, ts: item.completedAt })
  }
  return events.sort((a, b) => a.ts.localeCompare(b.ts))
}

/**
 * Compute how a given active subagent count should be managed on screen (1..cap minis vs overflow).
 */
export function computeSubagentDisplay({ activeCount = 0, maxMinis = MAX_MINIS, overflowMode = 'swarm' } = {}) {
  const safeCount = Math.max(0, Math.floor(Number(activeCount) || 0))
  const safeOverflow = MINIS_OVERFLOW_MODES.includes(overflowMode) ? overflowMode : 'swarm'
  const cap = safeOverflow === 'badge' ? 1 : Math.max(1, Math.min(MAX_MINIS, Number(maxMinis) || MAX_MINIS))
  const visibleMinis = Math.min(cap, safeCount)
  const overflowCount = Math.max(0, safeCount - cap)
  const isOverflow = safeCount > cap
  const swarmRow = isOverflow && safeOverflow !== 'badge'
  const badgeText = isOverflow
    ? safeOverflow === 'badge'
      ? `×${safeCount}`
      : `+${overflowCount} (${safeCount})`
    : ''
  const useSwarmScreen = isOverflow && safeOverflow === 'swarm'

  return {
    activeCount: safeCount,
    cap,
    overflowMode: safeOverflow,
    visibleMinis,
    overflowCount,
    isOverflow,
    swarmRow,
    useSwarmScreen,
    badgeText,
  }
}

export function resolveT3UserdataDir(baseDir) {
  const home = baseDir || process.env.T3CODE_HOME || join(homedir(), '.t3')
  return join(home, 'userdata')
}

export function resolveT3Binary() {
  const candidates = [join(homedir(), '.t3', 'bin', 't3'), 't3']
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore', timeout: 3000 })
      return bin
    } catch {}
  }
  return null
}

function checkUsageExhausted(t3Bin) {
  if (!t3Bin) return false
  try {
    const raw = execFileSync(t3Bin, ['usage', 'limits'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 4000,
    })
    const data = JSON.parse(raw)
    const accounts = Array.isArray(data.accounts) ? data.accounts : []
    const windows = accounts.flatMap(a => a?.limits?.windows ?? [])
    if (windows.length === 0) return false
    return windows.every(w => typeof w.remainingPercent === 'number' && w.remainingPercent <= 0)
  } catch {
    return false
  }
}

function atomicWriteJson(filePath, obj) {
  const tmp = `${filePath}.t3bc-${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8')
  renameSync(tmp, filePath)
}

function parseSubagentRow(row, threadTitles) {
  let payload = {}
  try {
    payload = JSON.parse(row.payload_json || '{}')
  } catch {}
  const title = (payload.title || payload.prompt || row.subagent_id || 'Subagent').toString().trim().slice(0, 120)
  const model = payload.executedModel || payload.model || payload.modelSelection?.model || null
  const progress = typeof payload.progress === 'string' && payload.progress.trim() ? payload.progress.trim().slice(0, 160) : null
  const remoteLabel = payload.remoteChild?.label || null
  return {
    id: row.subagent_id,
    agentKey: row.agent_key,
    threadId: row.thread_id,
    threadTitle: threadTitles.get(row.thread_id) || row.thread_id,
    childThreadId: row.child_thread_id || null,
    title,
    status: row.status,
    provider: row.provider || null,
    driver: row.driver || payload.driver || null,
    model,
    origin: row.origin || 'app_owned',
    startedAt: row.started_at || null,
    completedAt: row.completed_at || null,
    updatedAt: row.updated_at || null,
    progress,
    remoteLabel,
  }
}

const STATUS_ORDER = { running: 0, waiting: 1, pending: 2 }

/**
 * T3 Code adds a row for each message to an agent, also when the agent is still busy with an earlier one. That is one agent
 * with a queue and not many agents, so one row stays: the one it works on, or else the first in its queue.
 */
function oneRowPerAgent(rows) {
  const kept = new Map()
  for (const row of rows) {
    const other = kept.get(row.agent_key)
    const order = other && (STATUS_ORDER[row.status] - STATUS_ORDER[other.status] || String(row.started_at || '').localeCompare(String(other.started_at || '')))
    if (!other || order < 0) kept.set(row.agent_key, row)
  }
  return [...kept.values()]
}

/**
 * Fast indexed (~4ms) read-only snapshot of active & recent subagents from T3 Code's statev2.sqlite.
 * Traverses active runs + recently updated threads + nested child_thread_id trees without full-table scans.
 * With rootThreadId, only that thread's own subagents are read, which are the ones T3 Code counts for it.
 */
export function querySubagentsSnapshot(db, { recentThreadLimit = 30, includeRecent = true, rootThreadId = null } = {}) {
  const stmtSeedThreads = db.prepare(
    `SELECT thread_id FROM orchestration_v2_projection_runs
     WHERE status IN ('queued', 'preparing', 'starting', 'running', 'waiting')
     UNION
     SELECT thread_id FROM (
       SELECT thread_id FROM orchestration_v2_projection_threads
       WHERE deleted_at IS NULL AND archived_at IS NULL
       ORDER BY updated_at DESC LIMIT ?
     )`,
  )
  const stmtThreadMeta = db.prepare(`SELECT thread_id, title FROM orchestration_v2_projection_threads WHERE thread_id = ?`)
  const stmtActiveByThread = db.prepare(ACTIVE_BY_THREAD)
  const stmtRecentByThread = db.prepare(
    `SELECT subagent_id, thread_id, child_thread_id, provider, driver, origin, status, started_at, completed_at, updated_at, payload_json, ${AGENT_KEY}
     FROM orchestration_v2_projection_subagents
     WHERE thread_id = ? AND status IN ('completed', 'failed')
     ORDER BY started_at DESC LIMIT 8`,
  )

  const seedRows = rootThreadId === null ? stmtSeedThreads.all(recentThreadLimit) : [{ thread_id: rootThreadId }]
  const visitedThreads = new Set()
  const queue = []
  for (const r of seedRows) {
    if (r.thread_id && !visitedThreads.has(r.thread_id)) {
      visitedThreads.add(r.thread_id)
      queue.push(r.thread_id)
    }
  }

  const threadTitles = new Map()
  const getTitle = tid => {
    if (threadTitles.has(tid)) return threadTitles.get(tid)
    const meta = stmtThreadMeta.get(tid)
    const title = meta?.title || tid
    threadTitles.set(tid, title)
    return title
  }

  const activeRows = []
  const seenSubIds = new Set()
  while (queue.length > 0) {
    const tid = queue.shift()
    const rows = stmtActiveByThread.all(tid)
    for (const r of rows) {
      if (seenSubIds.has(r.subagent_id)) continue
      seenSubIds.add(r.subagent_id)
      getTitle(r.thread_id)
      activeRows.push(r)
      if (rootThreadId === null && r.child_thread_id && !visitedThreads.has(r.child_thread_id)) {
        visitedThreads.add(r.child_thread_id)
        queue.push(r.child_thread_id)
      }
    }
  }

  const activeSubagents = oneRowPerAgent(activeRows)
    .map(r => parseSubagentRow(r, threadTitles))
    .sort((a, b) => {
      const sa = STATUS_ORDER[a.status] ?? 9
      const sb = STATUS_ORDER[b.status] ?? 9
      if (sa !== sb) return sa - sb
      return String(b.updatedAt || b.startedAt || '').localeCompare(String(a.updatedAt || a.startedAt || ''))
    })

  const counts = {
    active: activeSubagents.length,
    running: activeSubagents.filter(s => s.status === 'running').length,
    waiting: activeSubagents.filter(s => s.status === 'waiting').length,
    pending: activeSubagents.filter(s => s.status === 'pending').length,
    completedRecent: 0,
    failedRecent: 0,
  }

  const recentSubagents = []
  if (includeRecent) {
    const recentCutMs = Date.now() - 30 * 60 * 1000
    const recentThreadsToCheck = [...visitedThreads].slice(0, 12)
    for (const tid of recentThreadsToCheck) {
      const rows = stmtRecentByThread.all(tid)
      for (const r of rows) {
        const ts = Date.parse(r.completed_at || r.updated_at || r.started_at || '')
        if (!Number.isNaN(ts) && ts < recentCutMs) continue
        getTitle(r.thread_id)
        const item = parseSubagentRow(r, threadTitles)
        recentSubagents.push(item)
        if (item.status === 'completed') counts.completedRecent++
        else if (item.status === 'failed') counts.failedRecent++
      }
    }
    recentSubagents.sort((a, b) =>
      String(b.completedAt || b.updatedAt || '').localeCompare(String(a.completedAt || a.updatedAt || '')),
    )
  }

  const threadMap = new Map()
  for (const s of activeSubagents) {
    let group = threadMap.get(s.threadId)
    if (!group) {
      group = { threadId: s.threadId, title: s.threadTitle, activeCount: 0, subagents: [] }
      threadMap.set(s.threadId, group)
    }
    group.activeCount++
    group.subagents.push(s)
  }
  const activeThreads = [...threadMap.values()].sort((a, b) => b.activeCount - a.activeCount)

  return {
    timestamp: new Date().toISOString(),
    activeCount: activeSubagents.length,
    counts,
    activeThreads,
    activeSubagents,
    recentSubagents: recentSubagents.slice(0, 20),
  }
}

/** More than this many would not fit beside Clawd. */
const MOST_ON_STAGE = 200

/**
 * Everyone at work under a thread: its own subagents, the ones those started, and so on. Each has its `level`, 1 for the
 * thread's own, and the `parentKey` of the closest agent above it that is at work too, or null. An agent comes right before the
 * ones it started.
 *
 * It looks from below: an agent may be done for now while one it started still works, so going down from the thread would miss
 * that one. Each step uses an index and none reads a whole table, which has a row for every message ever sent to an agent.
 */
export function everyoneUnder(db, rootThreadId) {
  const busyThreads = db
    .prepare(
      `WITH RECURSIVE parents(id) AS (
         SELECT MIN(thread_id) FROM orchestration_v2_projection_subagents
         UNION ALL
         SELECT (SELECT MIN(thread_id) FROM orchestration_v2_projection_subagents WHERE thread_id > parents.id) FROM parents WHERE parents.id IS NOT NULL
       )
       SELECT id FROM parents WHERE id IS NOT NULL AND EXISTS (
         SELECT 1 FROM orchestration_v2_projection_subagents s WHERE s.thread_id = parents.id AND s.status IN ('pending', 'running', 'waiting')
       )`,
    )
    .all()
  const stmtParent = db.prepare(`SELECT thread_id FROM orchestration_v2_projection_subagents WHERE child_thread_id = ? LIMIT 1`)
  /** The threads from this one up to the root, without the root, or null if it is not under it. */
  const pathUp = threadId => {
    const path = []
    for (let at = threadId; at !== rootThreadId; at = stmtParent.get(at)?.thread_id) {
      if (!at || path.includes(at)) return null
      path.push(at)
    }
    return path
  }

  const stmtActive = db.prepare(ACTIVE_BY_THREAD)
  const stmtTitle = db.prepare(`SELECT title FROM orchestration_v2_projection_threads WHERE thread_id = ?`)
  const agents = new Map()
  const paths = new Map()
  for (const { id } of busyThreads) {
    const path = pathUp(id)
    if (!path) continue
    const titles = new Map([[id, stmtTitle.get(id)?.title]])
    for (const row of oneRowPerAgent(stmtActive.all(id))) {
      agents.set(row.agent_key, { ...parseSubagentRow(row, titles), level: path.length + 1 })
      paths.set(row.agent_key, path)
    }
  }

  const startedBy = new Map()
  for (const [key, agent] of agents) {
    // A thread of this computer is the key of its agent.
    agent.parentKey = paths.get(key).find(threadId => agents.has(threadId)) ?? null
    startedBy.set(agent.parentKey, [...(startedBy.get(agent.parentKey) ?? []), agent])
  }
  const inOrder = parentKey =>
    (startedBy.get(parentKey) ?? [])
      .sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')))
      .flatMap(agent => [agent, ...inOrder(agent.agentKey)])
  return inOrder(null)
}

/**
 * Open T3 Code's statev2.sqlite read-only for a one-shot subagents snapshot (used by GUI /api/subagents).
 */
export async function readSubagentsSnapshot({ baseDir, recentThreadLimit = 30 } = {}) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dbPath = join(userdataDir, 'statev2.sqlite')
  if (!existsSync(dbPath)) {
    return {
      available: false,
      reason: `T3 Code database not found at ${dbPath}`,
      activeCount: 0,
      counts: { active: 0, running: 0, waiting: 0, pending: 0, completedRecent: 0, failedRecent: 0 },
      activeThreads: [],
      activeSubagents: [],
      recentSubagents: [],
    }
  }
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(dbPath, { readOnly: true })
  try {
    return { available: true, ...querySubagentsSnapshot(db, { recentThreadLimit, includeRecent: true }) }
  } finally {
    try {
      db.close()
    } catch {}
  }
}

function readActiveThemeId(userdataDir) {
  try {
    const settingsPath = join(userdataDir, 'settings.json')
    if (!existsSync(settingsPath)) return null
    const parsed = JSON.parse(readFileSync(settingsPath, 'utf8'))
    return typeof parsed?.defaultTheme === 'string' ? parsed.defaultTheme : null
  } catch {
    return null
  }
}

function extractTokenMetrics(db, threadId) {
  const out = {
    inputTokens: null,
    outputTokens: null,
    cachedInputTokens: null,
    usedTokens: null,
    maxTokens: null,
    reasoningOutputTokens: null,
    provider: null,
    model: null,
    source: null,
  }
  if (!threadId) return out

  const providerThreads = db
    .prepare(
      `SELECT provider_thread_id, provider, payload_json
       FROM orchestration_v2_projection_provider_threads
       WHERE thread_id = ?
       ORDER BY updated_at DESC LIMIT 3`,
    )
    .all(threadId)

  try {
    const stmtTurns = db.prepare(
      `SELECT status, payload_json
       FROM orchestration_v2_projection_provider_turns
       WHERE provider_thread_id = ? AND thread_id = ?
       ORDER BY ordinal DESC LIMIT 6`,
    )
    const turns = providerThreads.flatMap(p => stmtTurns.all(p.provider_thread_id, threadId))

    for (const row of turns) {
      let payload = null
      try {
        payload = JSON.parse(row.payload_json || 'null')
      } catch {}
      if (!payload) continue
      if (!out.model && typeof payload.model === 'string') out.model = payload.model
      const u = payload.tokenUsage || payload.turnTokenUsage || null
      if (u && typeof u === 'object') {
        if (typeof u.inputTokens === 'number') out.inputTokens = u.inputTokens
        if (typeof u.outputTokens === 'number') out.outputTokens = u.outputTokens
        if (typeof u.cachedInputTokens === 'number') out.cachedInputTokens = u.cachedInputTokens
        if (typeof u.usedTokens === 'number') out.usedTokens = u.usedTokens
        if (typeof u.maxTokens === 'number') out.maxTokens = u.maxTokens
        if (typeof u.reasoningOutputTokens === 'number') out.reasoningOutputTokens = u.reasoningOutputTokens
        out.source = 'provider_turn'
        if (out.inputTokens !== null || out.outputTokens !== null || out.usedTokens !== null) break
      }
    }
  } catch {}

  try {
    for (const row of providerThreads) {
      if (!out.provider && row.provider) out.provider = row.provider
      let payload = null
      try {
        payload = JSON.parse(row.payload_json || 'null')
      } catch {}
      const ctx = payload?.contextUsage
      if (ctx && typeof ctx === 'object') {
        if (out.usedTokens === null && typeof ctx.usedTokens === 'number') out.usedTokens = ctx.usedTokens
        if (out.maxTokens === null && typeof ctx.maxTokens === 'number') out.maxTokens = ctx.maxTokens
        if (out.inputTokens === null && typeof ctx.inputTokens === 'number') out.inputTokens = ctx.inputTokens
        if (out.outputTokens === null && typeof ctx.outputTokens === 'number') out.outputTokens = ctx.outputTokens
        if (out.cachedInputTokens === null && typeof ctx.cachedInputTokens === 'number') {
          out.cachedInputTokens = ctx.cachedInputTokens
        }
        if (!out.source) out.source = 'context_usage'
        break
      }
    }
  } catch {}

  return out
}

function queryWorkflowsAndInteractions(db, rootThreadId, subSnap, scoped, events) {
  const workflows = []
  const interactions = []
  const threadIds = new Set([rootThreadId, ...subSnap.activeSubagents.map(s => s.childThreadId)].filter(Boolean))
  const scopeJson = scoped ? JSON.stringify([...threadIds]) : null

  try {
    const runs = db
      .prepare(
        `SELECT run_id, workflow, title, status, detail, started_at, updated_at
         FROM workflow_runs
         WHERE (ended_at IS NULL OR status IN ('running', 'waiting', 'pending'))
           AND ($scope IS NULL OR run_id IN (
             SELECT run_id FROM workflow_steps WHERE thread_id IN (SELECT value FROM json_each($scope))
           ))
         ORDER BY updated_at DESC LIMIT 6`,
      )
      .all({ $scope: scopeJson }) // Node.js 22 cannot bind a numbered parameter such as ?1.

    const stmtSteps = db.prepare(
      `SELECT name, kind, status, detail, thread_id, said, started_at, ended_at
       FROM workflow_steps
       WHERE run_id = ?
       ORDER BY started_at ASC LIMIT 24`,
    )

    for (const r of runs) {
      const steps = stmtSteps.all(r.run_id).map(s => ({
        name: s.name,
        kind: s.kind,
        status: s.status,
        detail: s.detail ? String(s.detail).slice(0, 100) : null,
        threadId: s.thread_id || null,
        said: s.said ? String(s.said).slice(0, 120) : null,
        startedAt: s.started_at || null,
        endedAt: s.ended_at || null,
      }))
      workflows.push({
        runId: r.run_id,
        workflow: r.workflow,
        title: r.title || r.workflow,
        status: r.status,
        detail: r.detail ? String(r.detail).slice(0, 120) : null,
        startedAt: r.started_at || null,
        steps,
      })
      for (const s of steps) {
        if (s.status === 'running' || s.status === 'waiting') {
          interactions.push({
            id: `wf-step:${r.run_id}:${s.name}`,
            from: 'coordinator',
            to: s.threadId || s.name,
            kind: 'workflow_step',
            label: s.name,
            ts: s.startedAt || r.updated_at,
          })
        }
      }
    }

    const mailRows = db
      .prepare(
        `SELECT signal_id, address, value_json, sender_json
         FROM workflow_mail
         ORDER BY rowid DESC LIMIT 12`,
      )
      .all()

    for (const m of mailRows) {
      let sender = 'workflow'
      let senderThreadId = null
      try {
        const parsed = JSON.parse(m.sender_json || '{}')
        senderThreadId = parsed.threadId
        sender = parsed.name || parsed.threadId || parsed.step || 'workflow'
      } catch {}
      if (scoped && !threadIds.has(m.address) && !threadIds.has(senderThreadId)) continue
      interactions.push({
        id: `wf-mail:${m.signal_id}`,
        from: String(sender),
        to: String(m.address || 'agent'),
        kind: 'mail',
        label: 'mail',
        ts: null, // T3 Code does not record when mail was sent
      })
    }
  } catch {}

  const titles = new Map(subSnap.activeSubagents.map(s => [s.id, s.title.slice(0, 32)]))
  for (const { id, kind, agentId, ts } of events) {
    if (!agentId) continue
    const [from, to] = kind === 'result' ? [agentId, 'coordinator'] : ['coordinator', agentId]
    interactions.push({ id, from, to, kind, label: titles.get(agentId) ?? kind, ts })
  }

  return { workflows, interactions: interactions.slice(-24) }
}

/**
 * Who works in the thread: its latest run's agent and options, or the thread's own choice before the first run.
 */
function threadAgent(db, threadId) {
  const row =
    db
      .prepare(
        `SELECT json_extract(payload_json, '$.modelSelection') AS selection FROM orchestration_v2_projection_runs
         WHERE thread_id = ? AND status <> 'queued' ORDER BY ordinal DESC LIMIT 1`,
      )
      .get(threadId) ??
    db
      .prepare(`SELECT json_extract(payload_json, '$.modelSelection') AS selection FROM orchestration_v2_projection_threads WHERE thread_id = ?`)
      .get(threadId)
  const selection = JSON.parse(row?.selection || '{}')
  const provider = selection.instanceId ?? null
  const driver = db
    .prepare(`SELECT driver FROM orchestration_v2_projection_provider_threads WHERE provider_instance_id = ? LIMIT 1`)
    .get(provider)?.driver
  return {
    driver: driver ?? null,
    provider,
    model: selection.model ?? null,
    ultracode: Array.isArray(selection.options) && selection.options.some(o => o.id === 'ultracode' && o.value === true),
  }
}

/**
 * Fast indexed (<5ms) telemetry snapshot powering the live Electron plugin:
 * the current action, tokens in/out + context usage, active subagents, workflows, and one-shot events.
 * With a threadId, everything describes that thread only ('' = no thread on screen). Without one, it follows the newest run.
 * With `everyone`, the agents are all those at work under that thread. What the lead does still goes by its own agents.
 */
export function queryLiveTelemetry(db, { threadId = null, everyone = false, userdataDir = null, nowMs = Date.now() } = {}) {
  const activeRuns = db
    .prepare(
      `SELECT run_id, thread_id, provider, status, requested_at
       FROM orchestration_v2_projection_runs
       WHERE status IN ('queued', 'preparing', 'starting', 'running', 'waiting')`,
    )
    .all()

  const nonQueuedRuns = activeRuns.filter(r => r.status !== 'queued')
  nonQueuedRuns.sort((a, b) => String(b.requested_at || '').localeCompare(String(a.requested_at || '')))

  const scoped = threadId !== null
  let focalThreadId = threadId ?? nonQueuedRuns[0]?.thread_id ?? null
  if (focalThreadId === null) {
    const latest = db
      .prepare(
        `SELECT thread_id FROM orchestration_v2_projection_threads
         WHERE deleted_at IS NULL AND archived_at IS NULL
         ORDER BY updated_at DESC LIMIT 1`,
      )
      .get()
    focalThreadId = latest?.thread_id || null
  }

  const threadRun = nonQueuedRuns.find(r => r.thread_id === focalThreadId) || null
  const activeRun = threadRun || (scoped ? null : nonQueuedRuns[0] || null)

  const subSnap = querySubagentsSnapshot(db, { recentThreadLimit: 24, includeRecent: false, rootThreadId: threadId })
  const effectiveSubCount = subSnap.activeCount
  const onStage = everyone && threadId ? everyoneUnder(db, threadId) : subSnap.activeSubagents

  let step = { action: 'idle', actionDetail: null, actionId: null }
  let events = []
  let startedAt = activeRun?.requested_at || null
  if (focalThreadId) {
    let rows = []
    if (activeRun) {
      ;({ rows, ...step } = leadStep(db, activeRun, { hasAgents: effectiveSubCount > 0, nowMs }))
    } else if ((step = lastRefusal(db, focalThreadId) ?? step).action !== 'refused' && effectiveSubCount > 0) {
      const newest = subSnap.activeSubagents[0]
      step = { action: 'wait', actionDetail: null, actionId: `wait:${newest.id}` }
      startedAt = newest.startedAt
    }
    events = recentEvents(db, focalThreadId, rows, nowMs, subSnap.activeSubagents)
  }
  const working = step.action !== 'idle' && step.action !== 'refused'
  const toolLabel =
    step.action === 'wait' && effectiveSubCount > 0
      ? `Waiting for ${effectiveSubCount} agent${effectiveSubCount === 1 ? '' : 's'}`
      : actionLabel(step.action, step.actionDetail)

  const stmtHasAgents = db.prepare(
    `SELECT 1 FROM orchestration_v2_projection_subagents WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting') LIMIT 1`,
  )
  const activeSubagents = onStage.slice(0, everyone ? MOST_ON_STAGE : 24).map(s => {
    const child = s.childThreadId ? childStep(db, s.childThreadId, { hasAgents: Boolean(stmtHasAgents.get(s.childThreadId)), nowMs }) : null
    return { ...s, action: child?.action ?? 'think', actionDetail: child?.actionDetail ?? null }
  })

  const { ultracode, ...agent } = threadAgent(db, focalThreadId)
  const isAgent = Boolean(focalThreadId && db.prepare(`SELECT 1 FROM orchestration_v2_projection_subagents WHERE child_thread_id = ? LIMIT 1`).get(focalThreadId))
  const tokens = extractTokenMetrics(db, focalThreadId)
  const { workflows, interactions } = queryWorkflowsAndInteractions(db, focalThreadId, subSnap, scoped, events)

  // Activity intensity 0..1 used for typing sparks, glow, and hyperspace warp speed scaling
  const rawIntensity =
    (working ? 0.35 : 0) +
    Math.min(0.4, effectiveSubCount * 0.08) +
    Math.min(0.25, workflows.length * 0.25) +
    (activeRun ? 0.1 : 0)
  const activityIntensity = Math.max(0, Math.min(1, Number(rawIntensity.toFixed(2))))

  const activeThemeId = userdataDir ? readActiveThemeId(userdataDir) : null

  return {
    available: true,
    timestamp: new Date().toISOString(),
    threadId: focalThreadId,
    working,
    ...agent,
    isAgent,
    ...step,
    scene: ACTIONS[step.action].scene,
    toolLabel,
    events,
    startedAt,
    activeRunCount: nonQueuedRuns.length,
    activeSubagentCount: onStage.length,
    totalActiveSubagents: onStage.length,
    subagentCounts: subSnap.counts,
    activeSubagents,
    tokens,
    workflows,
    interactions,
    ultracode,
    activityIntensity,
    activeThemeId,
  }
}

export async function readLiveTelemetrySnapshot({ baseDir, threadId = null, everyone = false } = {}) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dbPath = join(userdataDir, 'statev2.sqlite')
  if (!existsSync(dbPath)) {
    return {
      available: false,
      reason: `T3 Code database not found at ${dbPath}`,
      threadId,
      working: false,
      driver: null,
      provider: null,
      model: null,
      action: 'idle',
      actionDetail: null,
      actionId: null,
      scene: 'idle',
      toolLabel: 'Standing by',
      events: [],
      startedAt: null,
      activeRunCount: 0,
      activeSubagentCount: 0,
      totalActiveSubagents: 0,
      subagentCounts: { active: 0, running: 0, waiting: 0, pending: 0, completedRecent: 0, failedRecent: 0 },
      activeSubagents: [],
      tokens: { inputTokens: null, outputTokens: null, cachedInputTokens: null, usedTokens: null, maxTokens: null },
      workflows: [],
      interactions: [],
      ultracode: false,
      activityIntensity: 0,
      activeThemeId: readActiveThemeId(userdataDir),
    }
  }
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(dbPath, { readOnly: true })
  try {
    return queryLiveTelemetry(db, { threadId, everyone, userdataDir })
  } finally {
    try {
      db.close()
    } catch {}
  }
}

/**
 * Create a reusable live-watcher controller (shared by CLI `watch` and GUI embedded watcher).
 */
export function createLiveWatcherController({ baseDir } = {}) {
  let timer = null
  let db = null
  let state = {
    running: false,
    scene: null,
    minis: 0,
    activeSubagents: 0,
    overflowCount: 0,
    badgeText: '',
    themeId: null,
  }

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = null
    if (db) {
      try {
        db.close()
      } catch {}
      db = null
    }
    if (state.themeId) {
      try {
        const themePath = join(resolveT3UserdataDir(baseDir), 'themes', `${state.themeId}.json`)
        if (existsSync(themePath)) {
          const cur = JSON.parse(readFileSync(themePath, 'utf8'))
          atomicWriteJson(themePath, patchThemeLiveOverride(cur, null))
        }
      } catch {}
    }
    state = {
      running: false,
      scene: null,
      minis: 0,
      activeSubagents: 0,
      overflowCount: 0,
      badgeText: '',
      themeId: null,
    }
    return { ...state }
  }

  const start = async ({
    themeId = 't3-busy-clawd',
    intervalMs = 450,
    sleepAfterSec = 300,
    celebrateMs = 3600,
    checkUsage = true,
    maxMinis,
    overflowMode,
    quiet = true,
  } = {}) => {
    stop()
    const { DatabaseSync } = await import('node:sqlite')
    const userdataDir = resolveT3UserdataDir(baseDir)
    const dbPath = join(userdataDir, 'statev2.sqlite')
    const themePath = join(userdataDir, 'themes', `${themeId}.json`)

    if (!existsSync(dbPath)) {
      throw new Error(`T3 Code database not found at ${dbPath}`)
    }
    if (!existsSync(themePath)) {
      throw new Error(`Theme file not found at ${themePath}. Run "t3-busy-clawd install" first.`)
    }

    const savedCfg = loadConfig()
    const effectiveMaxMinis = maxMinis ?? savedCfg.maxMinis ?? MAX_MINIS
    const effectiveOverflow = overflowMode ?? savedCfg.overflowMode ?? 'swarm'

    db = new DatabaseSync(dbPath, { readOnly: true })
    const t3Bin = checkUsage ? resolveT3Binary() : null

    const stmtActiveRuns = db.prepare(
      `SELECT run_id, thread_id, status, requested_at
       FROM orchestration_v2_projection_runs
       WHERE status IN ('queued', 'preparing', 'starting', 'running', 'waiting')`,
    )
    let wasActive = false
    let celebrateUntil = 0
    let lastActiveAt = Date.now()
    let usageCheckedAt = 0
    let usageExhausted = false
    let lastSignature = ''

    state = {
      running: true,
      scene: 'idle',
      minis: 0,
      activeSubagents: 0,
      overflowCount: 0,
      badgeText: '',
      themeId,
    }

    const applyLive = (scene, activeSubagents = 0) => {
      const display = computeSubagentDisplay({
        activeCount: activeSubagents,
        maxMinis: effectiveMaxMinis,
        overflowMode: effectiveOverflow,
      })
      const override = {
        scene,
        minis: display.visibleMinis,
        activeSubagents: display.activeCount,
        maxMinis: display.cap,
        swarmRow: display.swarmRow,
        badgeText: display.badgeText,
      }
      const sig = JSON.stringify(override)
      if (sig === lastSignature) return
      lastSignature = sig
      state.scene = scene
      state.minis = display.visibleMinis
      state.activeSubagents = display.activeCount
      state.overflowCount = display.overflowCount
      state.badgeText = display.badgeText
      try {
        const current = JSON.parse(readFileSync(themePath, 'utf8'))
        const updated = patchThemeLiveOverride(current, override, {
          maxMinis: display.cap,
          overflowMode: display.overflowMode,
        })
        atomicWriteJson(themePath, updated)
        if (!quiet) {
          const extra = display.badgeText ? ` badge="${display.badgeText}"` : ''
          console.log(
            `[t3-busy-clawd] ${new Date().toLocaleTimeString()} -> ${scene} (subagents=${display.activeCount}, minis=${display.visibleMinis}${extra})`,
          )
        }
      } catch (err) {
        if (!quiet) console.error(`[t3-busy-clawd] Failed updating theme: ${err.message}`)
      }
    }

    const tick = () => {
      const now = Date.now()
      if (checkUsage && now - usageCheckedAt > 60_000) {
        usageCheckedAt = now
        usageExhausted = checkUsageExhausted(t3Bin)
      }

      let activeRuns = []
      try {
        activeRuns = stmtActiveRuns.all().filter(r => r.status !== 'queued')
      } catch {
        return
      }

      if (activeRuns.length > 0) {
        activeRuns.sort((a, b) => String(b.requested_at || '').localeCompare(String(a.requested_at || '')))
        const top = activeRuns[0]
        wasActive = true
        lastActiveAt = now

        let activeSubs = 0
        let scene = 'think'
        try {
          activeSubs = querySubagentsSnapshot(db, { includeRecent: false, rootThreadId: top.thread_id }).activeCount
          scene = ACTIONS[leadStep(db, top, { hasAgents: activeSubs > 0, nowMs: now }).action].scene
        } catch {}
        const display = computeSubagentDisplay({
          activeCount: activeSubs,
          maxMinis: effectiveMaxMinis,
          overflowMode: effectiveOverflow,
        })
        if (display.useSwarmScreen && scene === 'team') scene = 'swarm'
        applyLive(scene, activeSubs)
        return
      }

      // Check for background/detached active subagents even if parent turn is waiting/idle
      let bgActiveSubs = 0
      try {
        const snap = querySubagentsSnapshot(db, { recentThreadLimit: 20, includeRecent: false })
        bgActiveSubs = snap.activeCount
      } catch {}

      if (bgActiveSubs > 0) {
        wasActive = true
        lastActiveAt = now
        const display = computeSubagentDisplay({
          activeCount: bgActiveSubs,
          maxMinis: effectiveMaxMinis,
          overflowMode: effectiveOverflow,
        })
        applyLive(display.useSwarmScreen ? 'swarm' : 'team', bgActiveSubs)
        return
      }

      // No active runs or active subagents
      if (wasActive) {
        wasActive = false
        celebrateUntil = now + celebrateMs
      }

      if (now < celebrateUntil) {
        applyLive('done', 0)
        return
      }

      if (usageExhausted || (sleepAfterSec > 0 && now - lastActiveAt >= sleepAfterSec * 1000)) {
        applyLive('sleep', 0)
        return
      }

      applyLive('idle', 0)
    }

    if (!quiet) {
      console.log(`[t3-busy-clawd] Watching ${dbPath}`)
      console.log(
        `[t3-busy-clawd] Live-updating ${themePath} (maxMinis=${effectiveMaxMinis}, overflow=${effectiveOverflow}; Ctrl+C to stop)`,
      )
    }

    tick()
    timer = setInterval(tick, Math.max(200, intervalMs))
    return { ...state }
  }

  return { start, stop, status: () => ({ ...state }) }
}

/**
 * Watch T3 Code's local statev2.sqlite (read-only) and hot-update the live override block
 * in `~/.t3/userdata/themes/<themeId>.json` whenever Clawd's state or active subagent count changes.
 */
export async function runWatcher(options = {}) {
  const controller = createLiveWatcherController({ baseDir: options.baseDir })
  await controller.start({ ...options, quiet: Boolean(options.quiet) })

  const cleanup = () => {
    controller.stop()
    if (!options.quiet) console.log('\n[t3-busy-clawd] Watcher stopped. Theme reverted to standalone pure-CSS mode.')
    process.exit(0)
  }

  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)
}
