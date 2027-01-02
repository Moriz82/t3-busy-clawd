import { ACTIONS } from '../activity.mjs'

/** Who is on the stage and since when. No drawing here: times are in milliseconds, places count from the lead outwards. */

export const HOLD_MS = 1000
const EVENT_FRESH_MS = 10_000
const RISE_MS = 260
const HOP_MS = 1300
const DUCK_MS = 260
const WALK_MS = 500

/** Whether `next` may take over from an action shown since `shownAt`. What needs the user, or ends the turn, never waits. */
export function mayChange(next, shownAt, now) {
  return ACTIONS[next].group === 'Needs you' || next === 'done' || next === 'refused' || now - shownAt >= HOLD_MS
}

/** Whether he was refused just now, and not in a thread that was opened later. Only then does lightning strike. */
export const isFreshRefusal = ({ action, refusedAt }, now) => action === 'refused' && now - Date.parse(refusedAt) < EVENT_FRESH_MS

/** Tells which events are to be played: each once, and none that was there before the thread was shown. */
export class EventFeed {
  constructor(shownAt) {
    this.shownAt = shownAt
    this.seen = new Set()
    this.last = null
  }

  /** `now` and `shownAt` are wall-clock times, as an event's `ts` is. */
  take(events, now) {
    if (events === this.last) return []
    this.last = events
    const fresh = events.filter(one => !this.seen.has(one.id) && +new Date(one.ts) > Math.max(this.shownAt, now - EVENT_FRESH_MS))
    this.seen = new Set(events.map(one => one.id))
    return fresh
  }
}

/** The helpers beside him. Each belongs to one agent for as long as that lives, with its own colour, outfit and place in line. */
export class Crew {
  constructor() {
    this.minis = []
  }

  /**
   * `agents` are the ones at work; one that is only counted, with nothing else known, is null. At most `cap` get a mini.
   * With `isInstant` they are simply there, as when a thread is opened.
   */
  sync(agents, cap, now, isInstant = false) {
    const byId = new Map(agents.filter(Boolean).map(agent => [agent.id, agent]))
    for (const mini of this.minis) {
      if (mini.goneAt !== null || mini.agent === null) continue
      const agent = byId.get(mini.agent.id)
      if (agent) mini.agent = agent
      else mini.goneAt = now
    }
    for (const agent of byId.values()) {
      if (this.of(agent.id)?.goneAt === null) continue
      const nameless = this.present().find(mini => mini.agent === null)
      if (nameless) nameless.agent = agent
      else if (this.present().length < cap) this.hire(agent, now, isInstant)
    }
    const unnamed = agents.filter(agent => agent === null).length
    const nameless = this.present().filter(mini => mini.agent === null)
    for (const mini of nameless.slice(unnamed)) mini.goneAt = now
    for (let i = nameless.length; i < unnamed && this.present().length < cap; i++) this.hire(null, now, isInstant)
    for (const mini of this.present().slice(cap)) mini.goneAt = now
  }

  hire(agent, now, isInstant) {
    const taken = new Set(this.minis.map(mini => mini.look))
    const look = [0, 1, 2, 3, 4, 5, 6, 7].find(i => !taken.has(i)) ?? 0
    this.minis.push({ agent, look, at: this.minis.length, bornAt: now, risesAt: isInstant ? -Infinity : now, goneAt: null, reads: null, action: null, actionAt: 0 })
  }

  /** The mini of this agent, the one that is still there if it had two. */
  of(agentId) {
    return this.minis.findLast(mini => mini.agent?.id === agentId)
  }

  present() {
    return this.minis.filter(mini => mini.goneAt === null)
  }

  /** Lets the time pass: those that left are gone, and the others close up. */
  step(now, elapsedMs) {
    this.minis = this.minis.filter(mini => mini.goneAt === null || now - mini.goneAt < HOP_MS + DUCK_MS)
    this.minis.forEach((mini, place) => {
      mini.at = Math.max(place, mini.at - elapsedMs / WALK_MS)
    })
    this.act(now)
  }

  /** Each goes on to what its agent does now. */
  act(now) {
    for (const mini of this.minis) {
      const wanted = mini.agent?.action
      if (wanted && wanted in ACTIONS && wanted !== mini.action && (mini.action === null || mayChange(wanted, mini.actionAt, now))) {
        mini.action = wanted
        mini.actionAt = now
      }
    }
  }

  /** How wide they stand. `each` is how wide a helper is. */
  extent(each) {
    return this.minis.reduce((most, mini) => Math.max(most, mini.at + 1), 0) * each
  }

  /** The left side of its place, counted from the lead outwards, its feet, counted upwards, and its size. */
  spot(mini, each) {
    return { x: (mini.at + 1) * each, y: 0, s: each / 38 }
  }

  isMoving(now) {
    return this.minis.some((mini, place) => mini.goneAt !== null || mini.reads || mini.at !== place || now - mini.risesAt < RISE_MS)
  }

  /** How one stands there now, in the engine's own terms. `height` is what it takes to be out of sight. */
  static stance(mini, now, height) {
    const up = Math.max(0, Math.min(1, (now - mini.risesAt) / RISE_MS))
    if (mini.goneAt === null) return { drop: height * (1 - up) ** 2, stride: mini.at % 1 ? 1 + (Math.floor(now / 120) % 2) : 0 }
    const gone = now - mini.goneAt
    return { drop: height * Math.max(0, (gone - HOP_MS) / DUCK_MS) ** 2, stride: 0, leaving: Math.min(13, gone / 100) }
  }
}
