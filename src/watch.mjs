import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { loadConfig } from './config.mjs'
import { MAX_MINIS, MINIS_OVERFLOW_MODES } from './sprites.mjs'
import { patchThemeLiveOverride } from './theme.mjs'

const TOOL_BY_KIND = [
  [/^web|browser|chrome|search_web|fetch|playwright|puppeteer|preview_/i, 'web'],
  [/computer[-_]?use|cua[-_]?linux|desktop|mouse|keyboard|click|screenshot/i, 'mouse'],
  [/subagent|delegate_task|swarm|workflow|agent|task/i, 'team'],
  [/send_message|reply|comment|notify/i, 'reply'],
  [/bash|shell|powershell|terminal|run_command|exec|monitor/i, 'command'],
  [/edit|write|create|patch|replace|format|notebook/i, 'code'],
  [/read|grep|glob|find|list|search|view|inspect|status|ls|cat|lsp|skill/i, 'read'],
]

export const ACTIVE_SUBAGENT_STATUSES = ['pending', 'running', 'waiting']

/**
 * Classify a dynamic tool name into one of Busy Clawd's scene ids.
 */
export function classifyToolName(toolName) {
  if (!toolName || typeof toolName !== 'string') return 'command'
  const cleaned = toolName.replace(/^mcp__[^_]+__/, '')
  for (const [pattern, scene] of TOOL_BY_KIND) {
    if (pattern.test(cleaned) || pattern.test(toolName)) return scene
  }
  return 'command'
}

/**
 * Map a T3 Code projection turn item row to a Busy Clawd scene id.
 */
export function mapTurnItemToScene(item) {
  if (!item) return 'think'
  if (item.status === 'failed' || item.type === 'error') return 'stuck'
  switch (item.type) {
    case 'approval_request':
    case 'user_input_request':
    case 'secret_request':
    case 'link_request':
    case 'handoff_request':
      return 'shielded'
    case 'compaction':
      return 'compact'
    case 'command_execution':
      return 'command'
    case 'file_change':
      return 'code'
    case 'file_search':
      return 'read'
    case 'web_search':
      return 'web'
    case 'reasoning':
      return 'think'
    case 'subagent':
      return 'team'
    case 'proposed_plan':
      return 'plan'
    case 'assistant_message':
      return 'reply'
    case 'dynamic_tool': {
      let toolName = ''
      try {
        const payload = JSON.parse(item.payload_json || '{}')
        toolName = payload.toolName || payload.name || payload.tool || ''
      } catch {}
      return classifyToolName(toolName)
    }
    default:
      return 'think'
  }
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

/**
 * Fast indexed (~4ms) read-only snapshot of active & recent subagents from T3 Code's statev2.sqlite.
 * Traverses active runs + recently updated threads + nested child_thread_id trees without full-table scans.
 * With rootThreadId, only that thread's own tree is read.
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
  const stmtActiveByThread = db.prepare(
    `SELECT subagent_id, thread_id, child_thread_id, provider, driver, origin, status, started_at, completed_at, updated_at, payload_json
     FROM orchestration_v2_projection_subagents
     WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting')`,
  )
  const stmtRecentByThread = db.prepare(
    `SELECT subagent_id, thread_id, child_thread_id, provider, driver, origin, status, started_at, completed_at, updated_at, payload_json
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
      if (r.child_thread_id && !visitedThreads.has(r.child_thread_id)) {
        visitedThreads.add(r.child_thread_id)
        queue.push(r.child_thread_id)
      }
    }
  }

  const statusOrder = { running: 0, waiting: 1, pending: 2 }
  const activeSubagents = activeRows
    .map(r => parseSubagentRow(r, threadTitles))
    .sort((a, b) => {
      const sa = statusOrder[a.status] ?? 9
      const sb = statusOrder[b.status] ?? 9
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

/**
 * Count active subagents (pending/running/waiting) for a specific thread and any nested child threads.
 */
export function countActiveSubagentsForThread(db, rootThreadId) {
  const stmt = db.prepare(
    `SELECT subagent_id, child_thread_id
     FROM orchestration_v2_projection_subagents
     WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting')`,
  )
  const visitedThreads = new Set([rootThreadId])
  const seenSubs = new Set()
  const queue = [rootThreadId]
  while (queue.length > 0) {
    const tid = queue.shift()
    for (const r of stmt.all(tid)) {
      seenSubs.add(r.subagent_id)
      if (r.child_thread_id && !visitedThreads.has(r.child_thread_id)) {
        visitedThreads.add(r.child_thread_id)
        queue.push(r.child_thread_id)
      }
    }
  }
  return seenSubs.size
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

  try {
    const turns = db
      .prepare(
        `SELECT status, payload_json
         FROM orchestration_v2_projection_provider_turns
         WHERE thread_id = ?
         ORDER BY ordinal DESC LIMIT 6`,
      )
      .all(threadId)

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
    const pThreads = db
      .prepare(
        `SELECT provider, payload_json
         FROM orchestration_v2_projection_provider_threads
         WHERE thread_id = ?
         ORDER BY updated_at DESC LIMIT 3`,
      )
      .all(threadId)

    for (const row of pThreads) {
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

function queryWorkflowsAndInteractions(db, rootThreadId, subSnap, scoped) {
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
           AND (?1 IS NULL OR run_id IN (
             SELECT run_id FROM workflow_steps WHERE thread_id IN (SELECT value FROM json_each(?1))
           ))
         ORDER BY updated_at DESC LIMIT 6`,
      )
      .all(scopeJson)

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
            ts: s.startedAt || r.updated_at || new Date().toISOString(),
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
        ts: new Date().toISOString(),
      })
    }
  } catch {}

  // Also synthesize live parent <-> subagent delegation / message edges so Purple Hyperspace
  // and flying paper planes light up during subagent swarms as well as formal workflows.
  const activeSubs = subSnap.activeSubagents
  for (const s of activeSubs.slice(0, 16)) {
    const parent = s.threadId === rootThreadId ? 'coordinator' : s.threadId
    interactions.push({
      id: `sub:${s.id}:${s.status}`,
      from: parent,
      to: s.id,
      kind: s.status === 'waiting' ? 'waiting' : 'delegate',
      label: s.title.slice(0, 32),
      ts: s.updatedAt || s.startedAt || new Date().toISOString(),
    })
  }

  // Recent inter-agent messages / tool dispatches on the focal thread
  if (rootThreadId) {
    try {
      const recentTools = db
        .prepare(
          `SELECT item_id, type, status, payload_json, updated_at
           FROM orchestration_v2_projection_turn_items
           WHERE thread_id = ?
           ORDER BY ordinal DESC LIMIT 8`,
        )
        .all(rootThreadId)

      for (const item of recentTools) {
        if (item.type !== 'dynamic_tool' && item.type !== 'subagent') continue
        let toolName = item.type
        try {
          const p = JSON.parse(item.payload_json || '{}')
          toolName = p.toolName || p.name || p.title || item.type
        } catch {}
        if (/send_message|delegate|subagent|swarm|workflow/i.test(String(toolName))) {
          interactions.push({
            id: `tool:${item.item_id}`,
            from: 'coordinator',
            to: activeSubs[0]?.id || 'subagent',
            kind: /send_message/i.test(String(toolName)) ? 'message' : 'delegate',
            label: String(toolName).slice(0, 32),
            ts: item.updated_at || new Date().toISOString(),
          })
        }
      }
    } catch {}
  }

  return { workflows, interactions: interactions.slice(0, 24) }
}

/**
 * Whether the thread's latest run has T3 Code's Ultracode option switched on.
 */
function isUltracodeThread(db, threadId) {
  const row = db
    .prepare(
      `SELECT payload_json FROM orchestration_v2_projection_runs
       WHERE thread_id = ? AND status <> 'queued' ORDER BY ordinal DESC LIMIT 1`,
    )
    .get(threadId)
  const options = JSON.parse(row?.payload_json || '{}').modelSelection?.options
  return Array.isArray(options) && options.some(o => o.id === 'ultracode' && o.value === true)
}

/**
 * Fast indexed (<5ms) telemetry snapshot powering the live Electron plugin:
 * scene, tool label, tokens in/out + context usage, active subagents, workflows, and agent interactions.
 * With a threadId, everything describes that thread only ('' = no thread on screen). Without one, it follows the newest run.
 */
export function queryLiveTelemetry(db, { threadId = null, userdataDir = null } = {}) {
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

  let scene = 'idle'
  let toolLabel = 'Standing by'
  let working = false
  let startedAt = activeRun?.requested_at || null

  if (focalThreadId) {
    const pendingReqs =
      db
        .prepare(
          `SELECT COUNT(*) AS n
           FROM orchestration_v2_projection_runtime_requests
           WHERE thread_id = ? AND status = 'pending'`,
        )
        .get(focalThreadId)?.n ?? 0

    const liveItem = db
      .prepare(
        `SELECT type, status, payload_json, updated_at
         FROM orchestration_v2_projection_turn_items
         WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting')
         ORDER BY ordinal DESC LIMIT 1`,
      )
      .get(focalThreadId)

    const lastItem =
      liveItem ||
      db
        .prepare(
          `SELECT type, status, payload_json, updated_at
           FROM orchestration_v2_projection_turn_items
           WHERE thread_id = ?
           ORDER BY ordinal DESC LIMIT 1`,
        )
        .get(focalThreadId)

    if (pendingReqs > 0) {
      working = true
      scene = 'shielded'
      toolLabel = 'Waiting for approval'
    } else if (activeRun || liveItem) {
      working = true
      scene = mapTurnItemToScene(lastItem)
      if (effectiveSubCount > 4 && (scene === 'think' || scene === 'idle' || scene === 'team')) {
        scene = 'swarm'
      } else if (effectiveSubCount > 0 && (scene === 'think' || scene === 'idle')) {
        scene = 'team'
      }
      if (lastItem?.type === 'dynamic_tool') {
        try {
          const p = JSON.parse(lastItem.payload_json || '{}')
          toolLabel = String(p.toolName || p.name || p.tool || 'Running tool').slice(0, 48)
        } catch {
          toolLabel = 'Running tool'
        }
      } else {
        const labels = {
          think: 'Thinking',
          command: 'Running command',
          code: 'Editing code',
          read: 'Reading files',
          web: 'Searching web',
          reply: 'Writing reply',
          mouse: 'Using desktop',
          team: `Orchestrating ${Math.max(1, effectiveSubCount)} agent${effectiveSubCount === 1 ? '' : 's'}`,
          swarm: `Swarming ${effectiveSubCount} agents`,
          compact: 'Compacting context',
          shielded: 'Waiting for approval',
          stuck: 'Retrying',
          plan: 'Drafting plan',
        }
        toolLabel = labels[scene] || 'Working'
      }
    } else if (effectiveSubCount > 0) {
      working = true
      scene = effectiveSubCount > 4 ? 'swarm' : 'team'
      toolLabel = `${effectiveSubCount} background subagent${effectiveSubCount === 1 ? '' : 's'}`
      startedAt = subSnap.activeSubagents[0]?.startedAt || null
    }
  }

  const tokens = extractTokenMetrics(db, focalThreadId)
  const { workflows, interactions } = queryWorkflowsAndInteractions(db, focalThreadId, subSnap, scoped)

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
    scene,
    toolLabel,
    startedAt,
    activeRunCount: nonQueuedRuns.length,
    activeSubagentCount: effectiveSubCount,
    totalActiveSubagents: subSnap.activeCount,
    subagentCounts: subSnap.counts,
    activeSubagents: subSnap.activeSubagents.slice(0, 24),
    tokens,
    workflows,
    interactions,
    ultracode: isUltracodeThread(db, focalThreadId),
    activityIntensity,
    activeThemeId,
  }
}

export async function readLiveTelemetrySnapshot({ baseDir, threadId = null } = {}) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dbPath = join(userdataDir, 'statev2.sqlite')
  if (!existsSync(dbPath)) {
    return {
      available: false,
      reason: `T3 Code database not found at ${dbPath}`,
      threadId,
      working: false,
      scene: 'idle',
      toolLabel: 'Standing by',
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
    return queryLiveTelemetry(db, { threadId, userdataDir })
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
    const stmtLiveItem = db.prepare(
      `SELECT type, status, payload_json
       FROM orchestration_v2_projection_turn_items
       WHERE thread_id = ? AND status IN ('pending', 'running', 'waiting')
       ORDER BY ordinal DESC LIMIT 1`,
    )
    const stmtLastItem = db.prepare(
      `SELECT type, status, payload_json
       FROM orchestration_v2_projection_turn_items
       WHERE thread_id = ?
       ORDER BY ordinal DESC LIMIT 1`,
    )
    const stmtPendingReqs = db.prepare(
      `SELECT COUNT(*) AS n
       FROM orchestration_v2_projection_runtime_requests
       WHERE thread_id = ? AND status = 'pending'`,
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

        const pendingReqs = stmtPendingReqs.get(top.thread_id)?.n ?? 0
        let activeSubs = 0
        try {
          activeSubs = countActiveSubagentsForThread(db, top.thread_id)
        } catch {}

        if (pendingReqs > 0) {
          applyLive('shielded', activeSubs)
          return
        }

        const liveItem = stmtLiveItem.get(top.thread_id)
        const latestItem = liveItem || stmtLastItem.get(top.thread_id)
        let scene = mapTurnItemToScene(latestItem)
        const display = computeSubagentDisplay({
          activeCount: activeSubs,
          maxMinis: effectiveMaxMinis,
          overflowMode: effectiveOverflow,
        })
        if (display.useSwarmScreen && (scene === 'think' || scene === 'idle' || scene === 'team')) {
          scene = 'swarm'
        } else if (activeSubs > 0 && (scene === 'think' || scene === 'idle')) {
          scene = 'team'
        }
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
