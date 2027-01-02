/**
 * What fills the chat while many agents work, and the Matrix rain.
 * Looks: 'backdrop-rail' (stars behind the messages, agents in a rail), 'stage' (agents on a panel above the message box),
 * 'ribbon' (a strip along the message box) and 'off'.
 */
import { ACTIONS } from '../activity.mjs'
import { castFrame, keepsOwnLook, listAvatars, resolveAvatarId } from '../avatars/index.js'
import { faceOf, selfIn, SMALL_UNIT } from './actions.js'
import { Backdrop, fitCanvas, isDarkBehind } from './backdrop.js'
import { hyperspaceMayMove, hyperspaceTitle } from './scope.js'
import { isFreshRefusal } from './stage-crew.js'

const FRAME_MS = 1000 / 30
const RAIN_MS = 55
const RAIN_COLUMN = 18
const EVENT_FRESH_MS = 8000
const MAX_NODES = 10
const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789'
const PACKET_COLORS = { message: '#38bdf8', delegate: '#c084fc', result: '#4ade80', step: '#f0abfc' }
/** One character standing, hat included: x, y, width, height in engine units. */
const PORTRAIT = [18, 14, 36, 34]

const SAMPLE_AGENTS = [
  { id: 'sample-1', title: 'Architect', status: 'running', driver: 'claudeAgent', provider: 'claudeAgent', model: 'claude-opus-5', action: 'plan' },
  { id: 'sample-2', title: 'Code writer', status: 'running', driver: 'codex', provider: 'codex', model: 'gpt-5-codex', action: 'edit' },
  { id: 'sample-3', title: 'Test runner', status: 'running', driver: 'antigravity', provider: 'antigravity', model: 'gemini-3-pro', action: 'test' },
  { id: 'sample-4', title: 'Reviewer', status: 'waiting', driver: 'claudeAgent', provider: 'claudeAgent', model: 'claude-sonnet-5', action: 'read' },
]

const random = (from, to) => from + Math.random() * (to - from)
const clamp01 = n => Math.max(0, Math.min(1, n))

/** 1 over open space, `calm` over the column of text, with a soft edge between. */
export function textDim(x, lane, calm) {
  if (!lane) return 1
  const outside = Math.max(lane.left - x, x - lane.right)
  return calm + (1 - calm) * clamp01(outside / 70)
}

/* Stars */

const newStar = z => ({ x: random(-1, 1), y: random(-1, 1), z, hue: Math.random() < 0.75 ? random(262, 295) : random(305, 325), size: random(0.8, 2.2) })

function darkGlow(ctx, w, h, cx, cy, opacity) {
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.75)
  glow.addColorStop(0, `rgba(168, 85, 247, ${0.2 * opacity})`)
  glow.addColorStop(0.5, `rgba(109, 40, 217, ${0.2 * opacity})`)
  glow.addColorStop(1, `rgba(109, 40, 217, ${0.05 * opacity})`)
  return glow
}

/** Violet at the sides and nearly clear behind the text: small grey text has no contrast to spare on a light theme. */
function lightGlow(ctx, w, lane, opacity) {
  const glow = ctx.createLinearGradient(0, 0, w, 0)
  const at = (x, strength) => glow.addColorStop(clamp01(x / w), `rgba(139, 92, 246, ${strength * opacity})`)
  if (!lane) {
    at(0, 0.3)
    at(w / 2, 0.14)
    at(w, 0.3)
    return glow
  }
  const side = x => 0.045 + 0.3 * clamp01(x / 260)
  at(0, side(lane.left))
  at(lane.left - 10, 0.045)
  at(lane.right + 10, 0.045)
  at(w, side(w - lane.right))
  return glow
}

class Starfield {
  constructor() {
    this.stars = []
    this.lastMs = 0
  }

  /** lane = where the text is ({ left, right }), or null when nothing is written on top. */
  draw(ctx, w, h, { dark, opacity, speed, nowMs, lane = null, horizon = 0.46 }) {
    const count = Math.round(Math.max(45, Math.min(280, (w * h) / 5000)))
    while (this.stars.length < count) this.stars.push(newStar(random(0.05, 1)))
    this.stars.length = count
    const dz = Math.min(100, Math.max(0, nowMs - this.lastMs)) * 0.0004 * speed
    this.lastMs = nowMs

    const cx = lane ? (lane.left + lane.right) / 2 : w / 2
    const cy = h * horizon
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = dark ? darkGlow(ctx, w, h, cx, cy, opacity) : lightGlow(ctx, w, lane, opacity)
    ctx.fillRect(0, 0, w, h)

    ctx.lineCap = 'round'
    const calm = dark ? 0.26 : 0.18
    const trail = 0.03 + 0.025 * speed
    for (const star of this.stars) {
      star.z -= dz
      const x = cx + (star.x / star.z) * w * 0.3
      const y = cy + (star.y / star.z) * h * 0.3
      if (star.z <= 0.03 || x < -60 || x > w + 60 || y < -60 || y > h + 60) {
        Object.assign(star, newStar(random(0.7, 1)))
        continue
      }
      const near = 1 - star.z
      const tail = star.z + trail
      const tailX = cx + (star.x / tail) * w * 0.3
      const alpha = Math.min(1, near * 1.6) * opacity * Math.min(textDim(x, lane, calm), textDim(tailX, lane, calm))
      ctx.strokeStyle = dark ? `hsla(${star.hue}, 95%, 78%, ${alpha})` : `hsla(${star.hue - 8}, 78%, 56%, ${alpha})`
      ctx.lineWidth = Math.max(0.8, near * star.size * 1.5)
      ctx.beginPath()
      ctx.moveTo(tailX, cy + (star.y / tail) * h * 0.3)
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }
}

/* Matrix rain */

class Rain {
  constructor() {
    this.drops = []
    this.size = ''
    this.lastMs = -RAIN_MS
  }

  draw(ctx, w, h, { dark, opacity, nowMs, lane = null }) {
    const size = `${w}x${h}`
    if (size !== this.size) {
      this.size = size
      this.drops = Array.from({ length: Math.ceil(w / RAIN_COLUMN) }, () => ({ y: random(0, h), speed: random(6, 14) }))
      for (let i = 0; i < 24; i++) this.step(ctx, w, h, dark, opacity, lane)
    } else if (nowMs - this.lastMs >= RAIN_MS) {
      this.step(ctx, w, h, dark, opacity, lane)
    } else return
    this.lastMs = nowMs
  }

  step(ctx, w, h, dark, opacity, lane) {
    // Fades to clear, not to black, so the theme's own background stays
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace'
    this.drops.forEach((drop, i) => {
      const x = i * RAIN_COLUMN + 3
      const strength = opacity * textDim(x, lane, dark ? 0.5 : 0.4)
      const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      ctx.fillStyle = dark ? `rgba(180, 255, 200, ${Math.min(0.95, strength * 1.8)})` : `rgba(0, 95, 45, ${Math.min(0.95, strength * 1.8)})`
      ctx.fillText(glyph(), x, drop.y)
      ctx.fillStyle = dark ? `rgba(0, 255, 102, ${Math.min(0.85, strength * 1.2)})` : `rgba(0, 135, 62, ${Math.min(0.85, strength * 1.3)})`
      ctx.fillText(glyph(), x, drop.y - 14)
      drop.y += drop.speed
      if (drop.y > h + 30) Object.assign(drop, { y: random(-120, -10), speed: random(6, 14) })
    })
  }
}

/* A refusal */

const newEmber = y => ({ x: Math.random(), y, size: random(1.5, 4), speed: random(0.05, 0.16), sway: random(0, 6) })

const STRIKE_MS = 750

/** A jagged way down from the top to (x, y), with a few branches that end in the air. */
function newBolt(x, y) {
  const path = (from, to, steps, jag) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const p = i / steps
      const off = i === 0 || i === steps ? 0 : random(-jag, jag)
      return [from[0] + (to[0] - from[0]) * p + off, from[1] + (to[1] - from[1]) * p]
    })
  const trunk = path([x + random(-160, 60), 0], [x, y], 15, 34)
  const branches = [4, 7, 10].map(at => {
    const [bx, by] = trunk[at]
    const side = Math.random() < 0.5 ? -1 : 1
    return path([bx, by], [bx + side * random(70, 170), by + random(60, 150)], 5, 16)
  })
  return { trunk, branches }
}

/** One flash of light and a weaker second one, `ms` after it struck. */
const flashAt = ms => (ms < 0 || ms > STRIKE_MS ? 0 : ms < 330 ? 1 - ms / 400 : 0.6 * (1 - (ms - 330) / (STRIKE_MS - 330)))

function drawBolt(ctx, { trunk, branches }, strength) {
  const line = (points, wide, color) => {
    ctx.strokeStyle = color
    ctx.lineWidth = wide
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
  }
  ctx.save()
  ctx.globalAlpha = Math.min(1, strength * 1.3)
  ctx.lineJoin = 'miter'
  for (const [wide, color] of [[18, 'rgba(255, 40, 50, 0.28)'], [8, 'rgba(255, 70, 60, 0.75)'], [3, '#fff6d8']]) {
    line(trunk, wide, color)
    for (const branch of branches) line(branch, wide * 0.5, color)
  }
  ctx.restore()
}

/** The chat glows red and embers rise in it. Strong at the edges, and thin behind the text so that it can still be read. */
class Inferno {
  /** strikeAt = { x, y } in the canvas, or null for no lightning. */
  constructor(strikeAt = null) {
    this.strikeAt = strikeAt
    this.bolt = null
    this.embers = Array.from({ length: 70 }, () => newEmber(Math.random()))
    this.beganMs = null
    this.lastMs = 0
  }

  draw(ctx, w, h, { dark, nowMs, lane = null, isStill = false }) {
    this.beganMs ??= nowMs
    const seconds = Math.min(100, Math.max(0, nowMs - this.lastMs)) / 1000
    this.lastMs = nowMs
    const shown = isStill ? 1 : clamp01((nowMs - this.beganMs) / 900)
    const breath = isStill ? 1 : 1 + 0.12 * Math.sin(nowMs / 900)
    const red = strength => `rgba(${dark ? '235, 18, 32' : '220, 20, 35'}, ${strength * shown})`

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = red(dark ? 0.17 : 0.12)
    ctx.fillRect(0, 0, w, h)
    const across = ctx.createLinearGradient(0, 0, w, 0)
    const { left, right } = lane ?? { left: w * 0.25, right: w * 0.75 }
    const side = (dark ? 0.34 : 0.3) * breath
    for (const [x, strength] of [[0, side], [left, 0.04], [right, 0.04], [w, side]]) across.addColorStop(clamp01(x / w), red(strength))
    ctx.fillStyle = across
    ctx.fillRect(0, 0, w, h)
    const rising = ctx.createLinearGradient(0, h, 0, h * 0.55)
    rising.addColorStop(0, red(0.26 * breath))
    rising.addColorStop(1, red(0))
    ctx.fillStyle = rising
    ctx.fillRect(0, h * 0.55, w, h * 0.45)
    if (isStill) return

    this.embers.forEach(ember => {
      ember.y -= ember.speed * seconds
      if (ember.y < 0) Object.assign(ember, newEmber(1.02))
      const x = ember.x * w + Math.sin(nowMs / 700 + ember.sway) * 9
      ctx.fillStyle = `rgba(${dark ? '255, 150, 60' : '205, 45, 20'}, ${shown * ember.y * 0.9 * textDim(x, lane, 0.25)})`
      ctx.fillRect(Math.round(x), Math.round(ember.y * h), ember.size, ember.size)
    })

    const since = nowMs - this.beganMs
    const flash = this.strikeAt ? flashAt(since) : 0
    if (flash === 0) return
    ctx.fillStyle = `rgba(255, 225, 215, ${0.32 * flash})`
    ctx.fillRect(0, 0, w, h)
    const isSecond = since >= 330
    if (this.bolt?.isSecond !== isSecond) this.bolt = { isSecond, ...newBolt(this.strikeAt.x, this.strikeAt.y) }
    drawBolt(ctx, this.bolt, flash)
  }
}

/* Agents */

export function agentAvatarId(agent, config, leadId) {
  const { avatarMode, avatar } = config.subagents
  if (avatarMode === 'lead') return leadId
  if (avatarMode === 'fixed') return avatar
  return resolveAvatarId(agent, { ...config.avatars, lead: 'auto' })
}

/** Everyone to draw, the lead first. */
export function agentNodes(state, config, previewMode) {
  const leadId = resolveAvatarId({ driver: state.driver, provider: state.provider, model: state.model }, config.avatars)
  const nodes = [
    {
      id: 'lead',
      title: listAvatars().find(a => a.id === leadId)?.name || 'Lead',
      status: state.working || previewMode ? 'running' : 'idle',
      doing: ACTIONS[state.action]?.label,
      detail: state.actionDetail,
      avatar: leadId,
      outfit: config.him,
      self: state.isAgent || state.look ? selfIn(config, state.threadId, state.look) : undefined,
      action: state.action,
      face: faceOf(config, state.threadId ?? 'lead', 0, { mood: state.mood }),
    },
  ]
  const seen = new Set()
  const add = agent => {
    if (seen.has(agent.id)) return
    seen.add(agent.id)
    const { outfitMode } = config.subagents
    const place = nodes.length - 1
    const avatar = agentAvatarId(agent, config, leadId)
    const name = agent.agentKey ?? agent.childThreadId ?? agent.id
    nodes.push({
      id: agent.id,
      title: agent.title || 'Agent',
      status: agent.status || 'running',
      doing: agent.status === 'waiting' ? 'Waiting' : ACTIONS[agent.action]?.label,
      detail: agent.actionDetail || agent.progress,
      avatar,
      outfit: keepsOwnLook(avatar) ? {} : outfitMode === 'lead' ? config.him : outfitMode === 'squad' ? config.minis[place % config.minis.length] : {},
      self: selfIn(config, name, agent.look),
      action: agent.status === 'waiting' ? 'wait' : agent.action,
      face: faceOf(config, name, 0, { mood: agent.mood }),
    })
  }
  // A step's agent is also in activeSubagents, where more is known about it
  const agents = new Map((state.activeSubagents || []).map(a => [a.childThreadId || a.id, a]))
  for (const { step } of runningSteps(state)) add({ status: step.status, title: step.name, progress: step.said || step.detail, ...agents.get(step.threadId), id: step.threadId || step.name })
  const byLevel = (state.activeSubagents || []).toSorted((a, b) => (a.level ?? 1) - (b.level ?? 1))
  for (const agent of byLevel) if (!seen.has(agent.childThreadId)) add(agent)
  if (nodes.length === 1 && previewMode) SAMPLE_AGENTS.forEach(add)
  return nodes.slice(0, MAX_NODES)
}

const runningSteps = state =>
  (state.workflows || []).flatMap(run => (run.steps || []).filter(s => s.status === 'running' || s.status === 'waiting').map(step => ({ run, step })))

/** Packets in flight between the lead and an agent. One flies for each real event, and when a workflow step starts. */
export class Packets {
  constructor() {
    this.flying = []
    this.seen = new Set()
    this.lastSampleMs = 0
  }

  launch(from, to, color, nowMs) {
    this.flying.push({ from, to, color, startMs: nowMs, durMs: 1200 })
  }

  update(nodes, state, nowMs, previewMode, clock = Date.now()) {
    this.flying = this.flying.filter(p => nowMs - p.startMs < p.durMs)
    const isNew = (id, ts) => {
      if (this.seen.has(id)) return false
      this.seen.add(id)
      if (this.seen.size > 300) this.seen.delete(this.seen.values().next().value)
      return clock - new Date(ts).getTime() < EVENT_FRESH_MS
    }
    const ids = new Set(nodes.map(n => n.id))
    const nodeOf = agentId => (ids.has(agentId) ? agentId : (state.activeSubagents || []).find(a => a.id === agentId)?.childThreadId)
    for (const event of state.events || []) {
      if (!isNew(event.id, event.ts)) continue
      const agent = nodeOf(event.agentId)
      if (!ids.has(agent)) continue
      const [from, to] = event.kind === 'result' ? [agent, 'lead'] : ['lead', agent]
      this.launch(from, to, PACKET_COLORS[event.kind], nowMs)
    }
    for (const { run, step } of runningSteps(state)) {
      const to = step.threadId || step.name
      if (isNew(`${run.runId}:${step.name}`, step.startedAt) && ids.has(to)) this.launch('lead', to, PACKET_COLORS.step, nowMs)
    }
    if (previewMode && nodes.length > 1 && nowMs - this.lastSampleMs > 1100) {
      this.lastSampleMs = nowMs
      const agent = nodes[1 + (Math.floor(nowMs / 1100) % (nodes.length - 1))].id
      const isResult = Math.floor(nowMs / 3300) % 2 === 1
      this.launch(isResult ? agent : 'lead', isResult ? 'lead' : agent, PACKET_COLORS[isResult ? 'result' : 'delegate'], nowMs)
    }
  }

  /** spots: node id -> { x, y }. lift(a, b) = how high the arc between them rises. */
  draw(ctx, spots, lift, nowMs, size = 3) {
    for (const { from, to, color, startMs, durMs } of this.flying) {
      const a = spots.get(from)
      const b = spots.get(to)
      if (!a || !b) continue
      const t = clamp01((nowMs - startMs) / durMs)
      const midX = (a.x + b.x) / 2
      const midY = Math.min(a.y, b.y) - lift(a, b) * 2
      ctx.globalAlpha = Math.sin(t * Math.PI)
      ctx.strokeStyle = color
      ctx.lineWidth = size * 0.6
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.quadraticCurveTo(midX, midY, b.x, b.y)
      ctx.stroke()
      const u = 1 - t
      const x = Math.round(u * u * a.x + 2 * u * t * midX + t * t * b.x)
      const y = Math.round(u * u * a.y + 2 * u * t * midY + t * t * b.y)
      ctx.globalAlpha = 1
      ctx.fillStyle = color
      ctx.fillRect(x - size, y - size, size * 2, size * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
    }
    ctx.globalAlpha = 1
  }
}

/** An agent is off the list by the time its result arrives, so it stays a moment to send it. */
export class Farewells {
  constructor() {
    this.last = []
    this.leaving = new Map() // node id -> { node, untilMs }
  }

  add(nodes, state, nowMs) {
    const here = new Set(nodes.map(n => n.id))
    const results = new Set((state.events || []).filter(e => e.kind === 'result').map(e => e.agentId))
    for (const node of this.last) {
      if (!here.has(node.id) && results.has(node.id)) {
        this.leaving.set(node.id, { node: { ...node, status: 'done', doing: ACTIONS.done.label }, untilMs: nowMs + 2500 })
      }
    }
    for (const [id, { untilMs }] of this.leaving) if (here.has(id) || nowMs > untilMs) this.leaving.delete(id)
    this.last = nodes
    return [...nodes, ...[...this.leaving.values()].map(l => l.node)]
  }
}

/** One character standing with its feet at y, `height` tall. */
function drawAgent(ctx, node, x, y, height, { nowMs = 0, isBlinking = false } = {}) {
  const engine = globalThis.__T3BC_ENGINE__
  const [left, , width, tall] = PORTRAIT
  const args = ['idle', 0, 0, undefined, { helpers: [], room: 0, most: engine.MOST_HELPERS }, 0, undefined, isBlinking, { outfit: node.outfit }]
  const scale = height / tall
  // He is drawn twice as fine as a helper, which is what the limit is for.
  const isSmall = scale * 2 * ctx.getTransform().a < SMALL_UNIT
  const at = n => Math.round(n * scale)
  const x0 = Math.round(x - (left + width / 2) * scale)
  const y0 = Math.round(y - engine.HEIGHT * scale)
  for (const [px, py, pw, ph, color] of castFrame(engine, args, { lead: node.avatar, minis: [], action: node.status === 'done' ? 'done' : node.action === 'refused' ? 'idle' : node.action, selves: { lead: node.self }, faces: { lead: node.face && { ...node.face, t: nowMs / 100, isSmall } } })) {
    ctx.fillStyle = color
    ctx.fillRect(x0 + at(px), y0 + at(py), Math.max(1, at(px + pw) - at(px)), Math.max(1, at(py + ph) - at(py)))
  }
}

function clip(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text
  let end = text.length
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > width) end--
  return `${text.slice(0, end).trimEnd()}…`
}

/** The lead on the left, the agents in two staggered rows beside it. */
function drawStage(ctx, w, h, { nodes, packets, showInteractions, font, nowMs, top = 0, labels = true }) {
  const scale = labels ? 1 : 0.8
  const step = (w * 0.76) / Math.max(1, nodes.length - 1)
  const spots = new Map(
    nodes.map((node, i) => {
      if (i === 0) return [node.id, { x: w * 0.1, y: top + (h - top) * (labels ? 0.36 : 0.56) }]
      const row = !labels ? 0.5 : nodes.length > 4 ? (i % 2 === 1 ? 0.16 : 0.62) : i % 2 === 1 ? 0.28 : 0.46
      return [node.id, { x: w * 0.2 + step * (i - 0.5), y: top + (h - top) * row }]
    }),
  )
  if (showInteractions) {
    const lead = spots.get('lead')
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.2)'
    ctx.lineWidth = 1
    for (const node of nodes.slice(1)) {
      const spot = spots.get(node.id)
      ctx.beginPath()
      ctx.moveTo(lead.x, lead.y)
      ctx.quadraticCurveTo((lead.x + spot.x) / 2, Math.min(lead.y, spot.y) - 28, spot.x, spot.y)
      ctx.stroke()
    }
  }
  ctx.textAlign = 'center'
  nodes.forEach((node, i) => {
    const { x, y } = spots.get(node.id)
    const height = (i === 0 ? 34 : 26) * scale
    drawAgent(ctx, node, x, y + height / 2, height, { nowMs, isBlinking: Math.floor(nowMs / 100 + i * 19) % 62 === 0 })
    if (!labels) return
    const room = i === 0 ? w * 0.18 : step * (nodes.length > 4 ? 1.7 : 0.95)
    const line = (text, weight, color, bottom) => {
      ctx.font = `${weight} 11px ${font}`
      const shown = clip(ctx, text, room)
      const width = ctx.measureText(shown).width + 8
      ctx.fillStyle = 'rgba(28, 10, 56, 0.82)'
      ctx.fillRect(x - width / 2, bottom - 10, width, 13)
      ctx.fillStyle = color
      ctx.fillText(shown, x, bottom)
    }
    line(node.title, 600, '#f5f3ff', y + height / 2 + 13)
    if (node.doing) line(node.doing, 400, '#d8b4fe', y + height / 2 + 26)
  })
  if (showInteractions) packets.draw(ctx, spots, () => 14, nowMs)
}

/** Packets hop along the rim: the lead at the right, where Clawd stands, the agents to its left. */
function drawRibbonPackets(ctx, w, h, nodes, packets, nowMs) {
  const gap = Math.min(64, (w - 60) / nodes.length)
  const spots = new Map(nodes.map((node, i) => [node.id, { x: w - 36 - i * gap, y: h - 5 }]))
  packets.draw(ctx, spots, () => h * 0.38, nowMs, 2)
}

function chipFor(node) {
  const chip = document.createElement('div')
  chip.className = `t3bc-hyper-chip is-${node.status}${node.id === 'lead' ? ' is-lead' : ''}`
  chip.title = [node.title, node.doing, node.detail].filter(Boolean).join(' · ')
  const face = document.createElement('canvas')
  face.className = 't3bc-hyper-face'
  const title = document.createElement('span')
  title.className = 't3bc-hyper-name'
  title.textContent = node.title
  const doing = document.createElement('span')
  doing.className = 't3bc-hyper-doing'
  doing.textContent = node.doing || ''
  chip.append(face, title, doing)
  return chip
}

export class HyperspaceAndRainController {
  constructor() {
    this.backdrop = new Backdrop()
    this.scene = null // what the backdrop shows: Inferno, Starfield or Rain
    this.panel = null // { el, style, canvas, stars, badge, chips, key }
    this.collapsed = false
    this.packets = new Packets()
    this.farewells = new Farewells()
    this.threadId = null
    this.lastFrameMs = 0
  }

  mountPanel(anchor, style) {
    if (this.panel?.style === style && this.panel.el.parentNode === anchor) return
    this.removePanel()
    const el = document.createElement('div')
    el.className = `t3bc-hyper-panel t3bc-hyper-${style}`
    el.dataset.t3bcHyperspace = style
    const canvas = document.createElement('canvas')
    canvas.className = 't3bc-hyper-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    el.append(canvas)
    this.panel = { el, style, canvas, stars: new Starfield(), key: '' }

    if (style !== 'ribbon') {
      const head = document.createElement('div')
      head.className = 't3bc-hyper-head'
      const badge = document.createElement('span')
      badge.className = 't3bc-hyper-badge'
      const toggle = document.createElement('button')
      toggle.type = 'button'
      toggle.className = 't3bc-hyper-collapse'
      const showCollapsed = () => {
        el.dataset.collapsed = this.collapsed ? '1' : '0'
        toggle.textContent = this.collapsed ? 'Show' : 'Hide'
        toggle.setAttribute('aria-expanded', String(!this.collapsed))
        toggle.setAttribute('aria-label', this.collapsed ? 'Show agents' : 'Hide agents')
      }
      toggle.addEventListener('click', () => {
        this.collapsed = !this.collapsed
        showCollapsed()
      })
      showCollapsed()
      head.append(badge, toggle)
      el.append(head)
      this.panel.badge = badge
    }
    if (style === 'backdrop-rail') {
      this.panel.chips = document.createElement('div')
      this.panel.chips.className = 't3bc-hyper-chips'
      el.append(this.panel.chips)
    }
    anchor.prepend(el)
  }

  removePanel() {
    this.panel?.el.remove()
    this.panel = null
  }

  drawPanel(nodes, { config, state, speed, opacity, showInteractions, nowMs }) {
    const { el, style, canvas, stars, badge, chips } = this.panel
    if (badge) {
      const count = Math.max(nodes.length - 1, state.activeSubagentCount || 0)
      const text = count ? `${hyperspaceTitle(state)} · ${count} agent${count === 1 ? '' : 's'}` : hyperspaceTitle(state)
      if (badge.textContent !== text) badge.textContent = text
    }
    if (chips) this.renderChips(nodes, nowMs)
    if (this.collapsed && style !== 'ribbon') return
    const { ctx, w, h } = fitCanvas(canvas, 2)
    if (!w) return
    if (style === 'backdrop-rail') {
      ctx.clearRect(0, 0, w, h)
      if (!showInteractions || !this.packets.flying.length) return
      const from = el.getBoundingClientRect()
      const spots = new Map(
        [...chips.children].map((chip, i) => {
          const r = chip.getBoundingClientRect()
          return [nodes[i].id, { x: r.left - from.left + r.width / 2, y: r.top - from.top }]
        }),
      )
      this.packets.draw(ctx, spots, a => a.y - 4, nowMs, 2)
      return
    }
    stars.draw(ctx, w, h, { dark: true, opacity: Math.min(1, opacity + 0.15), speed, nowMs, horizon: style === 'ribbon' ? 0.85 : 0.5 })
    if (style === 'stage') {
      drawStage(ctx, w, h, { nodes, packets: this.packets, showInteractions, font: getComputedStyle(el).fontFamily, nowMs, top: 24 })
    } else if (showInteractions) {
      drawRibbonPackets(ctx, w, h, nodes, this.packets, nowMs)
    }
  }

  renderChips(nodes, nowMs) {
    const { chips } = this.panel
    const key = JSON.stringify(nodes)
    if (key !== this.panel.key) {
      this.panel.key = key
      this.panel.facesMs = -Infinity
      chips.replaceChildren(...nodes.map(chipFor))
    }
    // Once a second, because the user's own sprites load late and can change
    if (nowMs - this.panel.facesMs < 1000) return
    this.panel.facesMs = nowMs
    nodes.forEach((node, i) => {
      const { ctx, w, h } = fitCanvas(chips.children[i].firstChild, 2)
      if (!w) return
      ctx.clearRect(0, 0, w, h)
      drawAgent(ctx, node, w / 2, h, h, { nowMs })
    })
  }

  /** target = the element that lightning strikes. */
  update({ pane, composerAnchor, config, state, nowMs, reducedMotion, target = null }) {
    const { hyperspace, effects } = config
    const warps = Boolean(state.hyperspaceActive) && hyperspaceMayMove(hyperspace, reducedMotion) && Boolean(pane)
    const rages = state.action === 'refused' && Boolean(pane)
    const rains = !warps && !reducedMotion && Boolean(pane) && (effects.matrixRain === 'on' || (effects.matrixRain === 'auto' && state.isMatrixTheme))
    const Scene = rages ? Inferno : warps && hyperspace.style === 'backdrop-rail' ? Starfield : rains ? Rain : null

    if (!Scene) {
      this.backdrop.unmount()
      this.scene = null
    } else {
      if (!(this.scene instanceof Scene)) {
        this.backdrop.unmount()
        this.backdrop.mount(pane, composerAnchor, nowMs)
        this.scene = new Scene(rages && target?.isConnected && isFreshRefusal(state, Date.now()) ? this.spotOf(target) : null)
      }
      this.backdrop.mount(pane, composerAnchor, nowMs)
    }
    if (warps && composerAnchor) this.mountPanel(composerAnchor, hyperspace.style)
    else this.removePanel()

    if (nowMs - this.lastFrameMs < FRAME_MS - 2) return
    this.lastFrameMs = nowMs

    const speed = hyperspace.warpSpeed * (effects.intensityScaling ? 1 + (state.activityIntensity || 0) : 1)
    if (Scene) {
      const { ctx, w, h } = fitCanvas(this.backdrop.canvas, 1.5)
      const opacity = rains ? effects.matrixRainOpacity : hyperspace.opacity
      if (w && h) this.scene.draw(ctx, w, h, { dark: this.backdrop.dark, lane: this.backdrop.lane, opacity, speed, nowMs, isStill: reducedMotion })
    }
    if (this.panel) {
      if (state.threadId !== this.threadId) {
        this.threadId = state.threadId
        this.packets = new Packets()
        this.farewells = new Farewells()
      }
      const nodes = this.farewells.add(agentNodes(state, config, hyperspace.previewMode), state, nowMs)
      this.packets.update(nodes, state, nowMs, hyperspace.previewMode)
      this.drawPanel(nodes, { config, state, speed, opacity: hyperspace.opacity, showInteractions: hyperspace.showInteractions, nowMs })
    }
  }

  /** The top middle of the element, in the backdrop. */
  spotOf(target) {
    const box = target.getBoundingClientRect()
    const from = this.backdrop.canvas.getBoundingClientRect()
    return { x: box.left + box.width * 0.38 - from.left, y: box.top + box.height * 0.45 - from.top }
  }

  destroy() {
    this.backdrop.unmount()
    this.scene = null
    this.removePanel()
  }
}

/* Settings previews */

const previews = new WeakMap() // canvas -> { stars, rain, panelStars, packets, layer, dark, checkedMs }

function previewOf(canvas, nowMs) {
  let preview = previews.get(canvas)
  if (!preview) {
    preview = { stars: new Starfield(), rain: new Rain(), panelStars: new Starfield(), packets: new Packets(), layer: document.createElement('canvas'), checkedMs: -Infinity }
    previews.set(canvas, preview)
  }
  if (Math.abs(nowMs - preview.checkedMs) > 1000) {
    preview.checkedMs = nowMs
    preview.dark = isDarkBehind(canvas)
  }
  return preview
}

/** Draws with its own canvas under the current drawing, because the scenes clear theirs. */
function drawLayer(ctx, layer, scene, x, y, w, h, options) {
  const scale = ctx.getTransform().a
  if (layer.width !== Math.round(w * scale) || layer.height !== Math.round(h * scale)) {
    layer.width = Math.round(w * scale)
    layer.height = Math.round(h * scale)
  }
  const inner = layer.getContext('2d')
  inner.setTransform(scale, 0, 0, scale, 0, 0)
  scene.draw(inner, w, h, options)
  ctx.drawImage(layer, x, y, w, h)
}

/** A small chat: two messages and a message box. Returns the box. */
function drawMockChat(ctx, w, h, dark) {
  const ink = dark ? '255, 255, 255' : '20, 12, 40'
  const box = { x: w * 0.14, y: h * 0.76, w: w * 0.72, h: h * 0.17 }
  const bar = (x, y, width, alpha, height = 4) => {
    ctx.fillStyle = `rgba(${ink}, ${alpha})`
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, height / 2)
    ctx.fill()
  }
  bar(w * 0.52, h * 0.1, w * 0.34, 0.16, 11)
  bar(box.x, h * 0.24, w * 0.46, 0.45)
  bar(box.x, h * 0.31, w * 0.36, 0.45)
  ctx.fillStyle = dark ? '#18181b' : '#ffffff'
  ctx.strokeStyle = `rgba(${ink}, 0.22)`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(box.x, box.y, box.w, box.h, 6)
  ctx.fill()
  ctx.stroke()
  bar(box.x + 8, box.y + box.h / 2 - 2, box.w * 0.3, 0.3)
  return box
}

const PREVIEW_CONFIG = {
  him: {},
  minis: [{}],
  avatars: { lead: 'auto', providers: {}, models: {} },
  subagents: { avatarMode: 'auto', avatar: 'clawd', outfitMode: 'none' },
}
const PREVIEW_STATE = { working: true, action: 'delegate', driver: 'claudeAgent', provider: 'claudeAgent', model: 'claude-opus-5' }

export function drawHyperspacePreview(canvas, { style, opacity, warpSpeed, showInteractions }, nowMs) {
  const { ctx, w, h } = fitCanvas(canvas, 2)
  if (!w || !h) return
  const { stars, panelStars, packets, layer, dark } = previewOf(canvas, nowMs)
  if (style === 'backdrop-rail') stars.draw(ctx, w, h, { dark, opacity, speed: warpSpeed, nowMs })
  else ctx.clearRect(0, 0, w, h)
  const box = drawMockChat(ctx, w, h, dark)
  if (style === 'off') return

  const nodes = agentNodes(PREVIEW_STATE, PREVIEW_CONFIG, true)
  packets.update(nodes, PREVIEW_STATE, nowMs, true)
  const height = { 'backdrop-rail': 24, stage: h * 0.36, ribbon: 16 }[style]
  const panel = { x: box.x, y: box.y - height - (style === 'ribbon' ? 0 : 3), w: box.w, h: height }
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, style === 'ribbon' ? [6, 6, 0, 0] : 6)
  ctx.clip()
  ctx.fillStyle = '#1c0a38'
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h)
  if (style !== 'backdrop-rail') {
    drawLayer(ctx, layer, panelStars, panel.x, panel.y, panel.w, panel.h, { dark: true, opacity: Math.min(1, opacity + 0.15), speed: warpSpeed, nowMs })
  }
  ctx.translate(panel.x, panel.y)
  if (style === 'stage') {
    drawStage(ctx, panel.w, panel.h, { nodes, packets, showInteractions, nowMs, labels: false })
  } else if (style === 'ribbon') {
    if (showInteractions) drawRibbonPackets(ctx, panel.w, panel.h, nodes, packets, nowMs)
  } else {
    const gap = panel.w / nodes.length
    const spots = new Map(nodes.map((node, i) => [node.id, { x: gap * (i + 0.5), y: 7 }]))
    nodes.forEach((node, i) => drawAgent(ctx, node, gap * (i + 0.5), panel.h - 2, 17))
    if (showInteractions) packets.draw(ctx, spots, () => 3, nowMs, 1.5)
  }
  ctx.restore()
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)'
  ctx.beginPath()
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, style === 'ribbon' ? [6, 6, 0, 0] : 6)
  ctx.stroke()
}

export function drawRainPreview(canvas, { opacity }, nowMs) {
  const { ctx, w, h } = fitCanvas(canvas, 2)
  if (!w || !h) return
  const { rain, layer, dark } = previewOf(canvas, nowMs)
  ctx.clearRect(0, 0, w, h)
  drawLayer(ctx, layer, rain, 0, 0, w, h, { dark, opacity, nowMs, lane: { left: w * 0.14, right: w * 0.86 } })
  drawMockChat(ctx, w, h, dark)
}
