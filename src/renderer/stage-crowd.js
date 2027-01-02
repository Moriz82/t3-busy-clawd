import { Crew } from './stage-crew.js'

/**
 * Everyone at work in the chat, each with a helper of its own: the lead's agents, the ones those started, and so on. No drawing
 * here. Places count from the lead outwards and from the message box upwards, in the engine's pixels.
 */

/** How big an agent is by its level, the lead's own first. */
const LEVELS = [1, 0.74, 0.58]
/** As small as anyone gets. Who does not fit at that size is only counted. */
const LEAST = 0.28
/** How tall a helper is with its icon over it, and with the line its family stands on. */
const TALL = 33
const WIDE = 38
/** Between two families. */
const GAP = 7
const MOVE_MS = 170
const GROW_MS = 200
const WAVE_MS = 1100
const SHRINK_MS = 220

const sizeOf = level => LEVELS[Math.min(level, LEVELS.length) - 1]

/** Everyone in order, in families: an agent of the lead, or one whose starter is not there, with all below it. */
function familiesOf(agents) {
  const there = new Set(agents.map(one => one.key))
  const families = []
  for (const one of agents) {
    if (!there.has(one.parentKey) || families.length === 0) families.push([])
    families.at(-1).push(one)
  }
  return families
}

/** Fills rows from the lead outwards. A family only breaks if it is wider than a row. */
function rowsAt(families, size, width) {
  const seats = []
  const lines = []
  let [x, y, tall, across] = [0, 0, 0, 0]
  const nextRow = () => {
    y += tall
    x = tall = 0
  }
  for (const family of families) {
    const wide = family.reduce((sum, { level }) => sum + WIDE * size * sizeOf(level), 0)
    if (x > 0 && x + wide > width && wide <= width) nextRow()
    let line = null
    for (const { key, level } of family) {
      const s = size * sizeOf(level)
      if (x > 0 && x + WIDE * s > width) {
        nextRow()
        line = null
      }
      if (line === null) lines.push((line = { key: family[0].key, isFamily: family.length > 1, from: x, to: x, y }))
      seats.push({ key, x, y, s })
      x += WIDE * s
      line.to = x
      across = Math.max(across, x)
      tall = Math.max(tall, TALL * s)
    }
    x += GAP * size
  }
  return { seats, lines, width: across, height: y + tall }
}

/**
 * Where everyone stands so that all of them fit in `width` by `height`: as big as that lets them be, but no bigger than `most`.
 * `agents` are { key, level, parentKey }, each right before the ones it started. `left` is how many did not fit.
 */
export function seatAll(agents, { width, height, most = 1 }) {
  const fits = rows => rows.height <= height && rows.width <= width
  let count = agents.length
  for (;;) {
    const families = familiesOf(agents.slice(0, count))
    for (let size = most; ; size = Math.max(Math.min(LEAST, most), size * 0.96)) {
      const rows = rowsAt(families, size, width)
      if (fits(rows) || count <= 1) return { ...rows, left: agents.length - count }
      if (size <= LEAST) break
    }
    count -= Math.ceil(count / 20)
  }
}

/** The helpers of everyone. It is used as a Crew is, but they stand in rows, and come and go by growing and shrinking. */
export class Crowd extends Crew {
  constructor() {
    super()
    this.left = 0
    this.width = 0
    this.height = 0
    this.lines = []
    this.hired = 0
    this.asked = null
    /** Someone is gone and the others have not closed up yet. */
    this.isStale = false
  }

  /** `agents` as for a Crew. `room` is the { width, height, most } there is for all of them. */
  sync(agents, room, now, isInstant = false) {
    let unknown = 0
    const byKey = new Map(agents.map(agent => (agent ? [agent.agentKey ?? agent.id, agent] : [`unknown-${unknown++}`, null])))
    for (const mini of this.minis) {
      if (byKey.has(mini.key)) {
        mini.agent = byKey.get(mini.key)
        mini.goneAt = null
      } else mini.goneAt ??= now
    }
    const known = new Map(this.minis.map(mini => [mini.key, mini]))
    for (const [key, agent] of byKey) {
      if (known.has(key)) continue
      const mini = { key, agent, order: this.hired++, look: null, bornAt: now, risesAt: isInstant ? -Infinity : now, goneAt: null, reads: null, action: null, actionAt: 0, x: null, y: 0, s: 0, to: null }
      this.minis.push(mini)
      known.set(key, mini)
    }

    // Siblings keep the order they came in, and whoever waves goodbye keeps its place until it is gone.
    const startedBy = new Map()
    for (const mini of this.minis) {
      const parent = known.has(mini.agent?.parentKey) ? mini.agent.parentKey : null
      startedBy.set(parent, [...(startedBy.get(parent) ?? []), mini])
    }
    const ordered = []
    const add = (parent, head) => {
      for (const mini of (startedBy.get(parent) ?? []).sort((a, b) => a.order - b.order)) {
        mini.head = head ?? mini
        ordered.push(mini)
        add(mini.key, mini.head)
      }
    }
    add(null, null)
    // A family looks alike: the same hat and the same outfit.
    const heads = ordered.filter(mini => mini.head === mini)
    for (const mini of ordered) {
      if (mini.head !== mini) mini.look = mini.head.look
      else if (mini.look === null) {
        const times = look => heads.filter(other => other.look === look).length
        mini.look = [0, 1, 2, 3, 4, 5, 6, 7].reduce((best, look) => (times(look) < times(best) ? look : best))
      }
    }
    this.minis = ordered
    this.isStale = false

    const wanted = ordered.map(mini => ({ key: mini.key, level: mini.agent?.level ?? 1, parentKey: mini.agent?.parentKey ?? null }))
    const asked = JSON.stringify([wanted, room])
    if (asked === this.asked) return
    this.asked = asked
    const { seats, lines, width, height, left } = seatAll(wanted, room)
    const seatOf = new Map(seats.map(seat => [seat.key, seat]))
    for (const mini of ordered) {
      mini.to = seatOf.get(mini.key) ?? null
      if (mini.to && (mini.x === null || isInstant)) Object.assign(mini, { x: mini.to.x, y: mini.to.y, s: isInstant ? mini.to.s : mini.s })
    }
    this.lines = lines.map(line => ({ ...line, look: known.get(line.key).look }))
    Object.assign(this, { width, height, left })
  }

  /** Everyone who has a place. */
  get seated() {
    return this.minis.filter(mini => mini.to)
  }

  step(now, elapsedMs) {
    const by = ms => (elapsedMs === Infinity ? 1 : 1 - Math.exp(-elapsedMs / ms))
    const before = this.minis.length
    this.minis = this.minis.filter(mini => mini.goneAt === null || now - mini.goneAt < WAVE_MS + SHRINK_MS)
    if (this.minis.length < before) this.isStale = true
    for (const mini of this.minis) {
      if (!mini.to) continue
      const size = mini.goneAt !== null && now - mini.goneAt > WAVE_MS ? 0 : now < mini.risesAt ? 0 : mini.to.s
      mini.isWalking = Math.abs(mini.to.x - mini.x) > 0.6
      for (const [axis, to, ms] of [['x', mini.to.x, MOVE_MS], ['y', mini.to.y, MOVE_MS], ['s', size, GROW_MS / 2]]) {
        mini[axis] += (to - mini[axis]) * by(ms)
        if (Math.abs(to - mini[axis]) < 0.01) mini[axis] = to
      }
    }
    this.act(now)
  }

  /** How wide they are now, also while they are on their way to closer places. */
  extent() {
    return this.seated.reduce((most, { x, s }) => Math.max(most, x + WIDE * s), this.width)
  }

  isMoving(now) {
    return this.minis.some(({ to, x, y, s, goneAt, reads, risesAt }) => goneAt !== null || reads || (to && (x !== to.x || y !== to.y || s !== to.s)) || now < risesAt)
  }

  spot(mini) {
    return { x: mini.x + WIDE * mini.s, y: mini.y, s: mini.s }
  }

  /** Who stands at this place, if anyone. */
  at(x, y) {
    return this.seated.find(mini => mini.goneAt === null && x >= mini.x && x < mini.x + WIDE * mini.s && y >= mini.y && y < mini.y + TALL * mini.s)
  }

  static stance(mini, now) {
    const stride = mini.isWalking ? 1 + (Math.floor(now / 120) % 2) : 0
    return mini.goneAt === null ? { drop: 0, stride } : { drop: 0, stride: 0, leaving: Math.min(13, (now - mini.goneAt) / 100) }
  }
}
