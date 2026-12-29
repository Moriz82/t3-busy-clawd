import { ACTIONS } from '../activity.mjs'
import { BUILTIN_AVATARS } from '../avatars/index.js'

export const MAX_BYTES = 1024 * 1024
const names = new Map(BUILTIN_AVATARS.map(({ id, name }) => [id, name]))
const pauses = new Set(['idle', 'sleep', 'wait', 'approval', 'question', 'secret'])
const fields = ['id', 'start', 'end', 'action', 'result', 'retryOf']

function check(ok, message) {
  if (!ok) throw new Error(message)
}

function record(value, keys) {
  check(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(key => keys.includes(key)), 'Use only the fields in the Night Shift format.')
}

function list(items, max, kind) {
  check(Array.isArray(items) && items.length > 0 && items.length <= max, `Expected 1 to ${max} ${kind}.`)
}

const isId = n => Number.isSafeInteger(n) && n > 0 && n <= 999999
const second = (n, duration) => Number.isInteger(n) && n >= 0 && n < duration

/** IDs and retry references belong to one worker inside one thread. Never join by avatar or by a global ID. */
function compileWorker(worker, index, duration) {
  record(worker, ['avatar', 'events'])
  check(names.has(worker.avatar), 'Choose a built-in avatar.')
  list(worker.events, 2000, 'events per worker')
  const byId = new Map()
  for (const event of worker.events) {
    record(event, fields)
    const { id, start, end, action, result, retryOf } = event
    check(isId(id) && second(start, duration) && (end === null || (Number.isInteger(end) && end > start && end <= duration)),
      'Each event needs a positive ID, a start and a later end or null.')
    check(typeof action === 'string' && Object.hasOwn(ACTIONS, action), 'Use a Busy Clawd action ID.')
    if (result !== undefined) {
      const valid = action === 'approval' ? ['approved', 'declined'] : ['test', 'build'].includes(action) ? ['passed', 'failed'] : []
      check(end !== null && valid.includes(result), 'Results need a matching action and an end time.')
    }
    check(retryOf === undefined || isId(retryOf), 'Use a positive ID for retryOf.')
    const prev = byId.get(id)
    check(!prev || fields.every(key => prev[key] === event[key]), 'An event ID has conflicting records.')
    byId.set(id, event)
  }

  const events = [...byId.values()].sort((a, b) => a.start - b.start)
  const retried = new Set()
  let lastEnd = 0
  for (const event of events) {
    check(event.start >= lastEnd, 'Events overlap on one worker.')
    lastEnd = event.end ?? duration
    if (event.retryOf === undefined) continue
    const failure = byId.get(event.retryOf)
    check(failure?.result === 'failed' && failure.action === event.action && failure.end <= event.start &&
      !retried.has(failure.id), 'Each retry must refer to one earlier, unretried failure on the same worker.')
    retried.add(failure.id)
  }
  return { avatar: worker.avatar, name: names.get(worker.avatar), role: index ? `Helper ${index}` : 'Lead', events }
}

/** The log covers the whole recording. Only explicit results are outcomes. */
function highlights(workers) {
  const log = []
  for (const worker of workers) {
    let previous
    for (const event of worker.events) {
      const { action, start, end, result, retryOf } = event
      const add = (at, type, label, outcome = false) => log.push({ at, type, label, outcome, event, worker })
      const subject = action === 'test' ? 'Tests' : 'Build'
      if (retryOf !== undefined) add(start, 'retry', `${subject} retried`)
      if (pauses.has(action)) add(start, 'pause', action === 'idle' ? 'Paused' : ACTIONS[action].label)
      if (action === 'refused' || (action === 'error' && !(previous?.result === 'failed' && previous.end === start))) {
        add(start, 'failed', ACTIONS[action].label)
      }
      if (result) {
        const label = action === 'approval' ? (result === 'approved' ? 'Approval granted' : 'Approval declined') : `${subject} ${result}`
        add(end, result, label, true)
      }
      previous = event
    }
  }
  return log.sort((a, b) => a.at - b.at)
}

export function compileReplay(data) {
  record(data, ['version', 'duration', 'threads'])
  const { duration, threads } = data
  check(data.version === 1 && Number.isInteger(duration) && duration >= 1 && duration <= 86400,
    'Use version 1 and a duration of 1 to 86400 seconds.')
  list(threads, 12, 'threads')
  const seen = new Set()
  return threads.map(thread => {
    record(thread, ['id', 'workers'])
    check(isId(thread.id) && !seen.has(thread.id), 'Use distinct positive thread IDs.')
    seen.add(thread.id)
    list(thread.workers, 5, 'workers per thread')
    const workers = thread.workers.map((w, i) => compileWorker(w, i, duration))
    const log = highlights(workers)
    return { id: thread.id, duration, workers, log }
  })
}

export async function readReplay(file) {
  check(file.size <= MAX_BYTES, 'Choose a Night Shift file of 1 MiB or less.')
  let text
  try {
    text = await file.text()
  } catch {
    throw new Error('The local file could not be read.')
  }
  let data
  try {
    data = JSON.parse(text)
  } catch {
    // JSON.parse errors may include input text. Never display it.
    throw new Error('Choose a valid Night Shift JSON file.')
  }
  return compileReplay(data)
}

export function category({ action, retryOf }) {
  if (pauses.has(action)) return 'pause'
  if (action === 'error' || action === 'refused') return 'failed'
  if (action === 'done') return 'done'
  return retryOf === undefined ? 'work' : 'retry'
}

/** Half-open intervals. A null end means still open at the last sample. Gaps are unknown. */
export function frameAt(thread, position) {
  const at = Math.max(0, Math.min(thread.duration, Math.floor(position)))
  let work = 0
  let paused = 0
  let retries = 0
  const current = thread.workers.map(({ events }) => {
    let current = null
    for (const event of events) {
      if (event.start > at) break
      const elapsed = Math.min(event.end ?? at, at) - event.start
      const kind = category(event)
      if (kind === 'pause') paused += elapsed
      if (kind === 'work' || kind === 'retry') work += elapsed
      if (kind === 'retry') retries++
      if (event.end === null || at < event.end) current = event
    }
    return current
  })
  return { at, current, work, paused, retries }
}

/** Use one absolute time origin, even across skipped frames and thread changes. */
export class ReplayClock {
  constructor(duration) {
    this.duration = duration
    this.rate = 120
    this.seek(0)
  }
  read(now) {
    const elapsed = this.started === null ? 0 : (now - this.started) * this.rate / 1000
    // Avoid rounding an exact second down when a frame timestamp is fractional.
    return Math.min(this.duration, Math.round((this.offset + elapsed) * 1e6) / 1e6)
  }
  seek(at) {
    this.started = null
    this.offset = Math.min(this.duration, Math.max(0, at))
  }
  play(now) {
    if (this.read(now) >= this.duration) this.seek(0)
    if (this.started === null) this.started = now
  }
  setRate(rate, now) {
    this.offset = this.read(now)
    if (this.started !== null) this.started = now
    this.rate = rate
  }
}
