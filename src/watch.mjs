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
 */
export function querySubagentsSnapshot(db, { recentThreadLimit = 30, includeRecent = true } = {}) {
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

  const seedRows = stmtSeedThreads.all(recentThreadLimit)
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
