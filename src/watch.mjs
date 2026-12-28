import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { patchThemeLiveOverride } from './theme.mjs'
import { MAX_MINIS } from './sprites.mjs'

const TOOL_BY_KIND = [
  [/^web|browser|chrome|search_web|fetch|playwright|puppeteer|preview_/i, 'web'],
  [/computer[-_]?use|cua[-_]?linux|desktop|mouse|keyboard|click|screenshot/i, 'mouse'],
  [/subagent|delegate_task|swarm|workflow|agent|task/i, 'team'],
  [/send_message|reply|comment|notify/i, 'reply'],
  [/bash|shell|powershell|terminal|run_command|exec|monitor/i, 'command'],
  [/edit|write|create|patch|replace|format|notebook/i, 'code'],
  [/read|grep|glob|find|list|search|view|inspect|status|ls|cat|lsp|skill/i, 'read'],
]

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

export function resolveT3UserdataDir(baseDir) {
  const home = baseDir || process.env.T3CODE_HOME || join(homedir(), '.t3')
  return join(home, 'userdata')
}

export function resolveT3Binary() {
  const candidates = [
    join(homedir(), '.t3', 'bin', 't3'),
    't3',
  ]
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

/**
 * Watch T3 Code's local statev2.sqlite (read-only) and hot-update the live override block
 * in `~/.t3/userdata/themes/<themeId>.json` whenever Clawd's state or active subagent count changes.
 */
export async function runWatcher({
  themeId = 't3-busy-clawd',
  baseDir,
  intervalMs = 450,
  sleepAfterSec = 300,
  celebrateMs = 3600,
  checkUsage = true,
  quiet = false,
} = {}) {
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

  const db = new DatabaseSync(dbPath, { readOnly: true })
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
  const stmtRunningSubs = db.prepare(
    `SELECT COUNT(*) AS n
     FROM orchestration_v2_projection_subagents
     WHERE thread_id = ? AND status = 'running'`,
  )

  let wasActive = false
  let celebrateUntil = 0
  let lastActiveAt = Date.now()
  let usageCheckedAt = 0
  let usageExhausted = false
  let lastSignature = ''

  const applyLive = override => {
    const sig = JSON.stringify(override)
    if (sig === lastSignature) return
    lastSignature = sig
    try {
      const current = JSON.parse(readFileSync(themePath, 'utf8'))
      const updated = patchThemeLiveOverride(current, override)
      atomicWriteJson(themePath, updated)
      if (!quiet) {
        const desc = override ? `${override.scene} (minis=${override.minis ?? 0})` : 'css-auto'
        console.log(`[t3-busy-clawd] ${new Date().toLocaleTimeString()} -> ${desc}`)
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
      const runningSubs = stmtRunningSubs.get(top.thread_id)?.n ?? 0
      const minis = Math.min(MAX_MINIS, runningSubs)

      if (pendingReqs > 0) {
        applyLive({ scene: 'shielded', minis })
        return
      }

      const liveItem = stmtLiveItem.get(top.thread_id)
      const latestItem = liveItem || stmtLastItem.get(top.thread_id)
      let scene = mapTurnItemToScene(latestItem)
      if (runningSubs > 0 && (scene === 'think' || scene === 'idle')) {
        scene = 'team'
      }
      applyLive({ scene, minis })
      return
    }

    // No active run right now
    if (wasActive) {
      wasActive = false
      celebrateUntil = now + celebrateMs
    }

    if (now < celebrateUntil) {
      applyLive({ scene: 'done', minis: 0 })
      return
    }

    if (usageExhausted || (sleepAfterSec > 0 && now - lastActiveAt >= sleepAfterSec * 1000)) {
      applyLive({ scene: 'sleep', minis: 0 })
      return
    }

    applyLive({ scene: 'idle', minis: 0 })
  }

  if (!quiet) {
    console.log(`[t3-busy-clawd] Watching ${dbPath}`)
    console.log(`[t3-busy-clawd] Live-updating ${themePath} (Ctrl+C to stop and restore pure-CSS mode)`)
  }

  tick()
  const timer = setInterval(tick, Math.max(200, intervalMs))

  const cleanup = () => {
    clearInterval(timer)
    try {
      db.close()
    } catch {}
    // Restore clean pure-CSS :has() mode on exit
    try {
      if (existsSync(themePath)) {
        const current = JSON.parse(readFileSync(themePath, 'utf8'))
        atomicWriteJson(themePath, patchThemeLiveOverride(current, null))
      }
    } catch {}
    if (!quiet) console.log('\n[t3-busy-clawd] Watcher stopped. Theme reverted to standalone pure-CSS mode.')
    process.exit(0)
  }

  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)
}
