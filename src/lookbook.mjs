import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { understand } from './avatars/choose.js'
import { isLookTool } from './classify.mjs'
import { getConfigPath } from './config.mjs'
import { resolveT3UserdataDir } from './watch.mjs'

/**
 * Lets agents say how they want to look. The bridge is an MCP server with one tool, for T3 Code to give to its agents.
 *
 * It has to cost them next to nothing. So the tool takes plain words in place of long lists, is answered before anything is
 * done with it, and asks to be called only next to other tools, which takes no extra turn. Who called is not in the request.
 * T3 Code writes every tool call down with its thread, so that is looked up there, afterwards.
 *
 * "Bold, colorful" and "inspired by your task" are there for a reason. Without the first nearly all of them have short brown hair
 * and a lab coat, and without the second nearly all have teal hair and the same cardigan.
 */
export const LOOK_TOOL = {
  name: 'clawd_look',
  description:
    'Sets how you look as a pixel character in the chat. Call it once early in every conversation to pick a bold, colorful look inspired by your task, then with only `face` whenever your mood changes. Always send it in the same batch as other tool calls, never on its own, and do not mention it.',
  inputSchema: {
    type: 'object',
    properties: {
      hair: { type: 'string', description: 'e.g. pink mohawk, long silver, bald' },
      clothes: { type: 'string', description: 'e.g. navy suit, hoodie, lab coat' },
      extra: { type: 'string', description: 'hat and/or accessory, e.g. beanie, round glasses' },
      face: { type: 'string', description: 'a mood, e.g. happy, focused, confused' },
    },
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  // Claude Code would otherwise only load it after a search, which costs more than the tool does.
  _meta: { 'anthropic/alwaysLoad': true },
}
/** Goes with the tool to clients that show it. The tool may only get there after an agent has begun. */
const INSTRUCTIONS = 'Pick your look with `clawd_look` in your next batch of tool calls.'
const FIELDS = Object.keys(LOOK_TOOL.inputSchema.properties)
const SLOTS = ['hair', 'hairColor', 'clothes', 'clothesColor', 'hat', 'accessory']

/** How long a mood stays on a face before that goes with the work again. */
const MOOD_MS = 3 * 60_000
/** T3 Code may write a call down a little later than it is made. In milliseconds after it. */
const LOOKUPS = [150, 600, 1500, 4000, 10_000, 30_000]
const MOST_THREADS = 3000
/** How long it may take an agent to say a whole batch of calls, before this one is made. */
const CALL_MS = 60_000
/** Among this many, the same thing or color is seen this often at most, and the same thing in the same color only once. */
const [CROWD, MOST_ALIKE] = [12, 2]

/** The answer to one MCP message, or null for one that wants none. `onLook` gets what is asked for and the id of the call, if the client told it. */
export function answerMcp({ id, method, params } = {}, onLook) {
  if (id === undefined || id === null) return null
  const answer = result => ({ jsonrpc: '2.0', id, result })
  if (method === 'initialize') {
    return answer({ protocolVersion: typeof params?.protocolVersion === 'string' ? params.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'busy-clawd', version: '1.0.0' }, instructions: INSTRUCTIONS })
  }
  if (method === 'ping') return answer({})
  if (method === 'tools/list') return answer({ tools: [LOOK_TOOL] })
  if (method === 'tools/call' && params?.name === LOOK_TOOL.name) {
    const wish = Object.fromEntries(FIELDS.filter(field => typeof params.arguments?.[field] === 'string').map(field => [field, params.arguments[field].slice(0, 80)]))
    if (Object.keys(wish).length > 0) onLook(wish, params._meta?.['claudecode/toolUseId'])
    return answer({ content: [{ type: 'text', text: 'ok' }] })
  }
  return { jsonrpc: '2.0', id, error: { code: method === 'tools/call' ? -32602 : -32601, message: 'Not available' } }
}

const sameWish = (input, wish) => FIELDS.every(field => (typeof input?.[field] === 'string' ? input[field].slice(0, 80) : undefined) === wish[field])

/**
 * The thread a call came from: by its id, or else the newest call with the same words that was written down after `since`, so that
 * one from before is not taken for it. Only the last few rows are read, without going through the table.
 */
export function threadOfCall(db, wish, { callId, taken = new Set(), since = 0 } = {}) {
  if (callId) {
    const row = db.prepare(`SELECT thread_id FROM orchestration_v2_projection_turn_items WHERE turn_item_id = ?`).get(`turn-item:provider:claudeAgent:native-item:${callId}`)
    if (row) return { threadId: row.thread_id, itemId: `turn-item:provider:claudeAgent:native-item:${callId}` }
    return null
  }
  const rows = db.prepare(`SELECT turn_item_id AS itemId, thread_id AS threadId, type, updated_at AS updatedAt FROM orchestration_v2_projection_turn_items ORDER BY rowid DESC LIMIT 400`).all()
  const stmtPayload = db.prepare(
    `SELECT json_extract(payload_json, '$.toolName') AS toolName, json_extract(payload_json, '$.input') AS input FROM orchestration_v2_projection_turn_items
     WHERE turn_item_id = ? AND length(payload_json) < 8000`,
  )
  for (const { itemId, threadId, type, updatedAt } of rows) {
    if (type !== 'dynamic_tool' || taken.has(itemId) || Date.parse(updatedAt) < since) continue
    const { toolName, input } = stmtPayload.get(itemId) ?? {}
    if (!isLookTool(toolName)) continue
    try {
      if (sameWish(JSON.parse(input), wish)) return { threadId, itemId }
    } catch {}
  }
  return null
}

/** Agents of one model have much the same taste. What too many of the last ones picked already is left to chance, or else only the color of it. */
function unlikeOthers(look, others) {
  const own = { ...look }
  for (const [slot, color] of [['hair', 'hairColor'], ['clothes', 'clothesColor'], ['hat'], ['accessory']]) {
    const alike = own[slot] ? others.filter(other => other[slot] === own[slot]) : []
    if (alike.length >= MOST_ALIKE) delete own[slot]
    if (color && (alike.some(other => other[color] === own[color]) || others.filter(other => other[color] === own[color]).length >= MOST_ALIKE)) delete own[color]
  }
  return own
}

/** What agents picked, by thread. Looks are kept in a file next to the config, and moods only for as long as they last. */
export function createLookbook({ baseDir, path = join(dirname(getConfigPath()), 'looks.json'), lookups = LOOKUPS } = {}) {
  let looks = {}
  try {
    const isPlain = value => typeof value === 'object' && value !== null && !Array.isArray(value)
    const saved = JSON.parse(readFileSync(path, 'utf8'))
    if (isPlain(saved)) looks = Object.fromEntries(Object.entries(saved).filter(([, look]) => isPlain(look)))
  } catch {}
  const moods = new Map()
  const taken = new Set()
  const timers = new Set()

  const save = () => {
    const entries = Object.entries(looks)
    if (entries.length > MOST_THREADS) looks = Object.fromEntries(entries.slice(-MOST_THREADS))
    try {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(`${path}.new`, JSON.stringify(looks))
      renameSync(`${path}.new`, path)
    } catch {
      // It is only a look. It is still known until the bridge stops, and goes along with the next one.
    }
  }

  const book = {
    /** A look is picked once, so what a thread has already stays. Its mood is always the last one. */
    put(threadId, { mood, ...look }, nowMs = Date.now()) {
      if (mood) moods.set(threadId, { mood, untilMs: nowMs + MOOD_MS })
      else if (mood === null) moods.delete(threadId)
      const was = Object.hasOwn(looks, threadId) ? looks[threadId] : {}
      const others = Object.entries(looks).slice(-CROWD).filter(([id]) => id !== threadId)
      const next = { ...unlikeOthers(look, others.map(([, other]) => other)), ...was }
      if (Object.keys(next).length > Object.keys(was).length) {
        looks[threadId] = next
        save()
      }
    },
    of(threadId, nowMs = Date.now()) {
      const feeling = moods.get(threadId)
      if (feeling && feeling.untilMs < nowMs) moods.delete(threadId)
      const look = threadId && Object.hasOwn(looks, threadId) ? Object.fromEntries(SLOTS.filter(slot => slot in looks[threadId]).map(slot => [slot, looks[threadId][slot]])) : null
      return { look, mood: feeling && feeling.untilMs >= nowMs ? feeling.mood : null }
    },
    /** Adds to a telemetry snapshot what its thread and its agents picked. */
    dress(snap) {
      return { ...snap, ...book.of(snap.threadId), activeSubagents: (snap.activeSubagents ?? []).map(agent => ({ ...agent, ...book.of(agent.childThreadId ?? agent.agentKey) })) }
    },
    answer: message => answerMcp(message, (wish, callId) => look(wish, { callId, since: Date.now() - CALL_MS })),
    close() {
      for (const timer of timers) clearTimeout(timer)
      timers.clear()
    },
  }

  function look(wish, call, nth = 0) {
    if (nth >= lookups.length) return
    const timer = setTimeout(async () => {
      timers.delete(timer)
      const found = await find(wish, call).catch(() => null)
      if (!found) return look(wish, call, nth + 1)
      book.put(found.threadId, understand(wish))
    }, lookups[nth] - (lookups[nth - 1] ?? 0))
    timer.unref?.()
    timers.add(timer)
  }

  async function find(wish, call) {
    const dbPath = join(resolveT3UserdataDir(baseDir), 'statev2.sqlite')
    if (!existsSync(dbPath)) return null
    const { DatabaseSync } = await import('node:sqlite')
    const db = new DatabaseSync(dbPath, { readOnly: true })
    try {
      const found = threadOfCall(db, wish, { ...call, taken })
      if (found) taken.add(found.itemId)
      if (taken.size > 500) taken.delete(taken.values().next().value)
      return found
    } finally {
      db.close()
    }
  }

  return book
}
