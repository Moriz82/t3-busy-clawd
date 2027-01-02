/**
 * Draws Clawd (or whoever the avatar is) doing one of ACTIONS, and his helpers doing theirs. The chat stage and every preview
 * go through here. Browser-safe, no DOM but the canvas it is handed.
 */
import { ACTIONS } from '../activity.mjs'
import { castFrame, numberOf } from '../avatars/index.js'
import { ART, drawFlames, ease, HEADROOM, ICONS, LITTLE_SCREEN, Pen } from './action-art.js'

const WIPE_MS = 350
const RISE_MS = 330
const DUCK_MS = 160
const NONE = {}

export const actionOf = id => (Object.hasOwn(ACTIONS, id) ? id : 'think')

/** The engine takes 20 seconds to draw its house, longer than most plans last. */
const planTime = t => Math.floor(t * 2.5)

/** How each engine scene is asked for: which scene is drawn, and what is on the screen. */
function sceneFor({ action, t, screen }, tick, engine) {
  const { scene } = ACTIONS[action]
  if (scene === 'plan') return { scene: 'think', shown: { act: 'plan', t: planTime(t) }, between: { aloft: 0 } }
  if (scene === 'think') return { scene, shown: screen ? shownFor(screen) : { act: 'code', t: 18 }, between: { aloft: 1 } }
  if (scene === 'shielded') return { scene, shown: shownFor({ action, t, screen }) }
  if (scene === 'compact') return { scene, between: { press: { n: Math.floor(t / engine.ROUND), p: tick % engine.ROUND, up: 1, sat: 1 } } }
  if (scene === 'mouse') return { scene, shown: { act: 'mouse', t: tick, way: 0 } }
  if (scene === 'sleep') return { scene, between: { cap: 1, aloft: 1 } }
  if (scene === 'idle' || scene === 'done') return { scene }
  return { scene, shown: { act: scene, t: tick } }
}

function shownFor({ action, t, screen }) {
  const { scene } = ACTIONS[action]
  if (scene === 'plan') return { act: 'plan', t: planTime(t) }
  if (scene === 'shielded') return { act: 'shield', t: Math.floor(t), before: screen ? shownFor(screen) : { act: 'command', t: 16 } }
  return { act: scene, t: Math.floor(t), way: 0 }
}

export const isStanding = action => ['idle', 'done', 'sleep', 'compact'].includes(ACTIONS[action].scene)

/** What is on his screen: while he only thinks, that is what he did before. */
const screenOf = pose => (ACTIONS[pose.action].scene === 'think' ? pose.screen : pose)

/** The next pose after `pose`. It remembers the last screen, which he thinks over and which a shield comes down on. */
export function nextPose(pose, action) {
  const last = pose && !isStanding(pose.action) ? screenOf(pose) : null
  return { action, t: 0, screen: last && { action: last.action, t: last.t } }
}

function drawGlass(pen, engine, pose, computer, crew) {
  const art = ART[pose.action]
  if (!art) return
  const [x, y, w, h] = engine.computerAt(computer).place.glass
  art.over?.(pen, [x, y, w, h], pose.t)
  const draw = art.glass ?? (crew.helpers.length === 0 ? art.alone : undefined)
  if (!draw) return
  pen.r(x, y, w, h, art.back)
  if (art.bleed) pen.at(x, y, () => draw(pen, pose.t, w, h))
  else pen.at(x + (w - 32) / 2, y + (h - 24) / 2, () => draw(pen, pose.t))
}

/** `up` is how far the thing on the monitor has come out from behind it, from 0 to 1. */
function drawPerch(pen, engine, pose, computer, up, helper) {
  const art = ART[pose.action]
  if (up <= 0 || !(art?.perch || art?.hasHelper)) return
  const { id, place } = engine.computerAt(computer)
  const [x, y, w] = place.glass
  const foot = y - (id === 'behind' ? 4 : 2)
  pen.within(-Infinity, -Infinity, Infinity, foot, () =>
    pen.at(x + w / 2, foot + 26 * (1 - up), () => {
      if (art.perch) return art.perch(pen, pose.t)
      const p = pose.t % 50
      const rises = 18 * (1 - ease(p, 16, 26) + ease(p, 44, 50))
      const parts = helperParts(engine, { ...helper, key: 0, age: pose.t, colour: 1, action: 'think', stride: 0 }, { size: 100, actOut: false, showStatus: false })
      for (const [px, py, pw, ph, color] of parts) pen.r(px - 19, py - 48 + rises, pw, ph, color)
    }),
  )
}

/**
 * Him, his desk and the layer for the action, with his own space from x = 0 to WIDTH.
 * `pose` is { action, t, screen }, `from` the pose before it and `since` how many milliseconds ago it gave way.
 * `helpers` and `swarm` are only what his team screen shows. `helper` is { avatar, outfit } for one that is being hired.
 * `self` is from `selfIn`, to make him someone in particular, and `face` from `faceOf`.
 */
export function leadParts(engine, { pose, from = null, since = Infinity, computer = 0, outfit = NONE, avatar = 'clawd', self, face, helpers = [], swarm, helper = {}, idle, isBlinking = false, between = NONE, scene: forced }) {
  const crew = { helpers, room: 0, most: 4, ...(swarm && { swarm }) }
  const pen = new Pen()
  pen.dx = engine.LEFT
  const cast = { lead: avatar, minis: [], selves: { lead: self }, faces: { lead: face } }
  const isUp = isStanding(pose.action)
  const wasUp = from ? isStanding(from.action) : isUp
  const draw = (one, down, extra = NONE) => {
    const tick = Math.floor(one.t)
    const how = sceneFor(one, tick, engine)
    const isNow = one === pose
    return castFrame(
      engine,
      [forced && isNow ? forced : how.scene, tick, computer, how.shown, crew, down, isNow ? idle : undefined, isBlinking, { outfit, ...how.between, ...(isNow && between), ...extra }],
      { ...cast, action: one.action },
    )
  }
  const layer = (one, down, up = 1) => {
    const screen = screenOf(one)
    pen.at(0, down, () => {
      if (screen) drawGlassIn(screen)
      drawPerch(pen, engine, one, computer, up, helper)
    })
  }
  const drawGlassIn = (screen, top = 0, bottom = 1) => {
    const [x, y, w, h] = engine.computerAt(computer).place.glass
    pen.within(x, y + h * top, x + w, y + h * bottom, () => drawGlass(pen, engine, screen, computer, crew))
  }

  // His desk goes down behind the message box, and he stays on his feet.
  if (isUp && !wasUp && since < RISE_MS) {
    const frames = (since / RISE_MS) * engine.STANDS_UP
    const last = screenOf(from)
    const rising = { which: 0, t: frames, up: { down: 0, desk: { computer, beat: 0, shown: last ? shownFor(last) : undefined } } }
    const parts = castFrame(engine, ['idle', 0, computer, undefined, crew, 0, undefined, false, { outfit, arriving: rising }], cast)
    // His desk is behind him by then, so the glass goes only where he is not.
    layer(from, engine.HEIGHT * (frames / engine.STANDS_UP) ** 2, 1 - since / RISE_MS)
    return parts.concat(pen.parts)
  }
  // He ducks, and comes up again at his desk.
  if (!isUp && wasUp && from && since < DUCK_MS) return draw(from, engine.HEIGHT * ease(since, 0, DUCK_MS))
  const down = !isUp && wasUp && from ? engine.HEIGHT * (1 - ease(since, DUCK_MS, DUCK_MS + RISE_MS)) : 0
  if (pose.action === 'refused') {
    // He laughs: three quick hops, again and again.
    const beat = pose.t % 34
    const hop = beat > 12 && beat < 22 && Math.floor(beat / 1.7) % 2 ? 1.5 : 0
    drawFlames(pen, pose.t)
    return pen.parts.concat(draw(pose, 0).map(part => part.with(1, part[1] - hop)))
  }
  if (isUp) return draw(pose, 0)

  // At his desk the new screen comes down over the old one, and what stood on the monitor makes way.
  const by = from && !wasUp ? Math.min(1, since / WIPE_MS) : 1
  const isSame = by < 1 && screenOf(pose)?.action === screenOf(from)?.action
  const last = by < 1 && !isSame ? screenOf(from) : null
  const parts = draw(pose, down, last ? { cover: { from: shownFor(last), by } } : NONE)
  if (last) {
    drawGlassIn(last, by, 1)
    if (screenOf(pose)) drawGlassIn(screenOf(pose), 0, by)
    drawPerch(pen, engine, from, computer, 1 - by * 2, helper)
    drawPerch(pen, engine, pose, computer, by * 2 - 1, helper)
  } else layer(pose, down, 1)
  return parts.concat(pen.parts)
}

/** The number whose hat has that colour (of 8) and whose little screen is of that kind (of 3): how the engine tells helpers apart. */
const NUMBERS = Array.from({ length: 8 }, (_, colour) => [0, 1, 2].map(kind => [0, 8, 16].map(n => n + colour).find(n => n % 3 === kind)))
export const STATUS_COLORS = { running: '#38bdf8', waiting: '#f472b6', pending: '#fbbf24' }

/**
 * One helper with its laptop, from x = 0 to `helperWidth(size)`, its feet on the message box.
 * `helper` is { colour, age, action, status, avatar, outfit, self, face, reads, leaving, drop, stride, isBlinking, tiny }.
 * With a `self`, from `selfIn`, it is someone in particular and wears what that one does instead of the outfit.
 */
export function helperParts(engine, helper, { size, actOut, showStatus }) {
  const { colour, age, drop = 0, tiny = [] } = helper
  const action = actionOf(helper.action)
  const isActing = actOut && helper.leaving === undefined && drop === 0
  const id = NUMBERS[colour][actOut ? (LITTLE_SCREEN[ACTIONS[action].scene] ?? colour % 3) : colour % 3]
  const one = {
    id,
    // Its rhythm goes by its number, so that must not show when the number changes with its work.
    age: Math.floor(age) + 13 * (24 - id),
    place: 0,
    wears: helper.outfit ?? {},
    drop,
    stride: helper.stride ?? 0,
    isBlinking: helper.isBlinking ?? false,
    ...(helper.reads && { reads: helper.reads }),
    ...(helper.leaving !== undefined && { leaving: helper.leaving }),
  }
  const parts = castFrame(engine, ['idle', 0, 0, undefined, { helpers: [one], tiny: tiny.map(rider => ({ ...rider, of: id })), room: 1 }, engine.HEIGHT], { lead: 'clawd', minis: [helper.avatar ?? 'clawd'], miniActions: [actOut ? action : 'idle'], selves: { minis: [helper.self] }, faces: { minis: [helper.face] } })
  const pen = new Pen()
  if (isActing && ICONS[action] && !helper.reads) {
    const [x, y] = [22, (tiny.length ? 11 : 20) - (Math.floor(age / 8) % 2) / 2]
    pen.r(x - 1, y - 1, 11, 11, '#26343c')
    pen.r(x - 2, y, 13, 9, '#26343c')
    pen.r(x + 3, y + 10, 3, 1, '#26343c')
    pen.art(x, y, ICONS[action])
  }
  if (showStatus && helper.status && helper.leaving === undefined) {
    const y = 40 + drop
    const isDim = helper.status === 'running' && Math.floor(age / 6) % 3 === 0
    pen.r(34, y, 4, 4, '#1f1e1d')
    pen.r(34.5, y + 0.5, 3, 3, isDim ? '#0b6d99' : (STATUS_COLORS[helper.status] ?? STATUS_COLORS.running))
  }
  const all = pen.parts.length ? parts.concat(pen.parts) : parts
  if (size === 100) return all
  const by = size / 100
  return all.map(([x, y, w, h, color]) => [x * by, engine.HEIGHT - (engine.HEIGHT - y) * by, w * by, h * by, color])
}
export const helperWidth = (engine, size) => (engine.HELPER_WIDTH * size) / 100

/** Paints parts at `scale` device pixels to one of the engine's, from (left, top). Edges are snapped, so nothing gaps or blurs. */
export function paintParts(ctx, engine, parts, { scale, left = 0, top = 0, fx = 'none', jitter }) {
  for (const [x, y, w, h, color] of parts) {
    const shift = jitter && y >= 14 && y <= 24 ? jitter : 0
    const x1 = Math.round(left + x * scale)
    const y1 = Math.round(top + y * scale)
    ctx.fillStyle = engine.remapSpriteColor(color, fx)
    ctx.fillRect(x1 + shift, y1, Math.max(1, Math.round(left + (x + w) * scale) - x1), Math.max(1, Math.round(top + (y + h) * scale) - y1))
  }
}

/** With fewer pixels of the screen than this to one of a helper's, there is no room for eyebrows. */
export const SMALL_UNIT = 1.6
/** The face of someone by that name, `t` tenths of a second in, or none if the config has no faces. `unit` is how many pixels of the screen one of the engine's takes, and `mood` what it picked itself. */
export const faceOf = (config, name, t, { unit = 2, mood } = {}) => (config.effects?.faces === false ? undefined : { seed: numberOf(String(name)), t, isSmall: unit < SMALL_UNIT, mood })
/** Who an agent is, by its key and what it picked itself, if they are each to look like someone in particular. */
export const selfIn = (config, name, look) => (config.subagents.outfitMode === 'own' ? { name, look } : undefined)

/** The look of the helper in each place, by the config's `subagents.outfitMode`. */
export function helperOutfits(config) {
  const mode = config.subagents.outfitMode
  return [0, 1, 2, 3, 4].map(i => (mode === 'none' || mode === 'own' ? {} : mode === 'lead' ? config.him : config.minis[i]) ?? {})
}

/** A pose for a preview: it loops, and begins again where the action's own story does. */
const previewPose = (action, nowMs) => {
  const t = nowMs / 100
  const { scene } = ACTIONS[action]
  return { action, t: scene === 'done' ? t % 40 : t, screen: null }
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const stillAt = action => ART[action]?.still ?? 30

/** Fits `parts`, `wide` engine pixels across, to the canvas: feet on its lower edge, in the middle. */
function present(canvas, engine, parts, wide, fx) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const fits = Math.min(canvas.width / wide, canvas.height / (engine.HEIGHT + HEADROOM - 4))
  const scale = fits >= 1 ? Math.floor(fits * 2) / 2 : fits
  paintParts(ctx, engine, parts, { scale, fx, left: Math.round((canvas.width - wide * scale) / 2), top: canvas.height - engine.HEIGHT * scale })
}

const engineNow = () => globalThis.__T3BC_ENGINE__

const leadOf = (config, avatar) => avatar ?? (config.avatars?.lead && config.avatars.lead !== 'auto' ? config.avatars.lead : 'clawd')

/** Draws the lead doing `action`. The canvas keeps the size it has. */
export function drawActionPreview(canvas, { action, config, avatar, nowMs }) {
  drawCastPreview(canvas, { action, config, avatar, nowMs, minis: [] })
}

/**
 * Draws the lead and, to his left, one helper for each of `minis`, which are outfits, drawn as `miniAvatars` (by place).
 * What is left out comes from the config. Pass `minis: []` for nobody.
 */
export function drawCastPreview(canvas, { action = 'idle', config, avatar, outfit, miniAvatars, minis, computer, nowMs = 0 }) {
  const engine = engineNow()
  if (!engine) return
  const name = actionOf(action)
  const pose = previewPose(name, reduced() ? stillAt(name) * 100 : nowMs)
  const outfits = minis ?? (miniAvatars ? helperOutfits(config).slice(0, miniAvatars.length) : [])
  const size = config.subagents.size
  const each = helperWidth(engine, size)
  const lead = leadOf(config, avatar)
  const fallback = config.subagents.avatarMode === 'fixed' ? config.subagents.avatar : lead
  const helpers = outfits.map((wears, i) => ({
    colour: i + 1,
    age: pose.t + i * 9,
    action: ['edit', 'search', 'test', 'web', 'git'][i % 5],
    status: 'running',
    avatar: miniAvatars?.[i] ?? fallback,
    outfit: wears,
    self: selfIn(config, `preview-${i}`),
    face: faceOf(config, `preview-${i}`, pose.t),
    isBlinking: (Math.floor(pose.t) + i * 19) % 74 === 0,
  }))
  const parts = helpers.flatMap((helper, i) => {
    const x = (outfits.length - 1 - i) * each
    return helperParts(engine, helper, config.subagents).map(([px, ...rest]) => [px + x, ...rest])
  })
  const own = leadParts(engine, {
    pose,
    computer: computer ?? config.computer ?? 0,
    outfit: outfit ?? config.him ?? {},
    avatar: lead,
    face: faceOf(config, 'lead', pose.t),
    helpers: helpers.map(({ colour, age }, i) => ({ id: colour, age: 200 + age, place: i })),
    helper: { avatar: miniAvatars?.[0] ?? fallback, outfit: helperOutfits(config)[0] },
    isBlinking: Math.floor(pose.t) % 62 === 0,
    between: { cheer: 0 },
  })
  const room = outfits.length * each
  present(canvas, engine, parts.concat(own.map(([x, ...rest]) => [x + room, ...rest])), room + engine.WIDTH, config.fx ?? 'none')
}
