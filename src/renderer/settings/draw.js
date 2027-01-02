/** Pictures of single performers and items, drawn with the engine. Whole scenes are drawn by actions.js. */
import { castFrame, listAvatars, resolveAvatarId } from '../../avatars/index.js'
import { drawPlane, Pen } from '../action-art.js'
import { drawActionPreview, faceOf, helperParts, leadParts, paintParts, stillAt } from '../actions.js'

const engine = () => window.__T3BC_ENGINE__
const NOBODY = { helpers: [], room: 0 }
/** The lead alone, standing: x, y, width, height in engine units. */
const PORTRAIT = [15, 10, 42, 38]
/** Room for what he does while he waits. */
const WIDE = [4, 10, 70, 38]

/** Gives the canvas one pixel per screen pixel. False while it has no size on screen. */
export function sharpen(canvas) {
  const w = Math.round(canvas.clientWidth * devicePixelRatio)
  const h = Math.round(canvas.clientHeight * devicePixelRatio)
  if (!w || !h) return false
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  return true
}

function paint(canvas, parts, [x, y, w, h], fx) {
  if (!sharpen(canvas)) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const fit = Math.min(canvas.width / w, canvas.height / h)
  const scale = fit > 1 ? Math.floor(fit * 2) / 2 : fit
  paintParts(ctx, engine(), parts, { scale, fx, left: Math.round((canvas.width - w * scale) / 2) - x * scale, top: canvas.height - (y + h) * scale })
}

/** The lead doing `action`. Still, it shows the moment that explains the action best. */
export function drawScene(canvas, { ms, playing, ...options }) {
  if (sharpen(canvas)) drawActionPreview(canvas, { ...options, nowMs: playing ? ms : stillAt(options.action) * 100 })
}

export const avatarName = id => listAvatars().find(a => a.id === id)?.name || id

/** The avatar the lead gets for a thread run by `who`. */
export const leadAvatar = (cfg, who) => resolveAvatarId(who, cfg.avatars)
/** The avatar an agent run by `who` gets when nothing fixes it. */
export const agentAvatar = (cfg, who) => resolveAvatarId(who, { ...cfg.avatars, lead: 'auto' })

/** Portrait. Still, he stands; playing, he hops so hats, clothes and the back of them show. */
export function drawPortrait(canvas, { avatar, outfit = {}, fx, ms, playing }) {
  const t = Math.floor(ms / 100)
  const args = playing
    ? ['done', t % 16, 0, undefined, { ...NOBODY, most: engine().MOST_HELPERS }, 0, undefined, false, { outfit, cheer: 0 }]
    : ['idle', 0, 0, undefined, { ...NOBODY, most: engine().MOST_HELPERS }, 0, undefined, false, { outfit }]
  paint(canvas, castFrame(engine(), args, { lead: avatar, minis: [] }), PORTRAIT, fx)
}

const HELPER_STEP = 20

/** Helpers up close from x = 0, one every HELPER_STEP: without their laptops the outfits can be seen. */
const helperBodies = (outfits, avatars, ms, selves = []) =>
  avatars.flatMap((avatar, i) =>
    helperParts(engine(), { colour: i + 1, age: 40 + ms / 100 + i * 9, avatar, outfit: outfits[i], self: selves[i] }, { size: 100, actOut: false, showStatus: false })
      .filter(([x, , w]) => x + w <= HELPER_STEP)
      .map(([x, ...rest]) => [x + i * HELPER_STEP, ...rest]),
  )

/** A squad in order of its places. With `selves`, each { name }, they are someone in particular in clothes of their own. */
export function drawSquad(canvas, { outfits, avatars, selves, config, ms }) {
  paint(canvas, helperBodies(outfits, avatars, ms, selves), [0, engine().HEIGHT - 26, avatars.length * HELPER_STEP, 26], config.fx)
}

/** The lead in front, his squad behind him. */
export function drawLook(canvas, { avatar, look, avatars, fx, ms }) {
  const lead = castFrame(engine(), ['idle', 0, 0, undefined, { ...NOBODY, most: engine().MOST_HELPERS }, 0, undefined, false, { outfit: look.him }], { lead: avatar, minis: [] })
  const [x, y, w, h] = PORTRAIT
  const squad = helperBodies(look.minis, avatars, ms).map(([px, ...rest]) => [px + x + w, ...rest])
  paint(canvas, lead.concat(squad), [x, y, w + avatars.length * HELPER_STEP, h], fx)
}

export function drawIdle(canvas, { which, avatar, outfit, fx, ms, playing, room = WIDE }) {
  const { IDLES, MOST_HELPERS } = engine()
  const { lasts } = IDLES[which]
  const t = playing ? (ms / 100) % lasts : lasts * 0.45
  const parts = castFrame(engine(), ['idle', Math.floor(t), 0, undefined, { ...NOBODY, most: MOST_HELPERS }, 0, { which, t, into: 1, free: 0 }, false, { outfit }], { lead: avatar, minis: [] })
  paint(canvas, parts, room, fx)
}

export function drawArrival(canvas, { which, avatar, outfit, fx, ms, playing }) {
  const { ARRIVALS, MOST_HELPERS } = engine()
  const { lasts } = ARRIVALS[which]
  const t = playing ? (ms / 33) % (lasts + 20) : lasts * 0.5
  const between = t < lasts ? { outfit, arriving: { which, t } } : { outfit }
  const parts = castFrame(engine(), ['idle', Math.floor(t / 3), 0, undefined, { ...NOBODY, most: MOST_HELPERS }, 0, undefined, false, between], { lead: avatar, minis: [] })
  paint(canvas, parts, WIDE, fx)
}

/** `count` bits flying up from (x, y) and falling again. draw(x, y, i) puts one down. */
function burst(ms, { count, x, y, up, spread, fall }, draw) {
  for (let i = 0; i < count; i++) {
    const p = (ms / 1500 + (i * 0.618) % 1) % 1
    draw(x + Math.sin(i * 2.4) * spread * p, y - up * p + fall * p * p, i)
  }
}

const CONFETTI = ['#d97757', '#a855f7', '#38bdf8', '#fbbf24', '#f472b6']
const HEART = [[0, 0, 2, 2], [3, 0, 2, 2], [0, 1, 5, 2], [1, 3, 3, 1], [2, 4, 1, 1]]
const EFFECT_ART = {
  paperPlanes: (pen, ms) => drawPlane(pen, { from: [44, 34], to: [68, 10], lift: 8 }, (ms % 1800) / 1800),
  interactive: (pen, ms) =>
    burst(ms, { count: 3, x: 34, y: 25, up: 14, spread: 14, fall: 0 }, (x, y) => HEART.forEach(([hx, hy, w, h]) => pen.r(x + hx, y + hy, w, h, '#fb7185'))),
  celebrations: (pen, ms) => burst(ms, { count: 16, x: 36, y: 24, up: 34, spread: 30, fall: 42 }, (x, y, i) => pen.r(x, y, 1.5, 1.5, CONFETTI[i % CONFETTI.length])),
  intensityScaling: (pen, ms) => burst(ms * 2, { count: 7, x: 52, y: 40, up: 16, spread: 10, fall: 10 }, (x, y, i) => pen.r(x, y, 1, 1, CONFETTI[i % CONFETTI.length])),
}

const EFFECT_ROOM = [18, 10, 54, 38]
/** A small example of one of the effects that can be turned off. */
export function drawEffect(canvas, effect, { avatar, outfit, fx, ms, playing }) {
  if (effect === 'idleLife') {
    const antics = ['wave', 'hum', 'butterfly', 'coffee'].map(id => engine().IDLES.findIndex(idle => idle.id === id))
    return drawIdle(canvas, { which: antics[Math.floor(ms / 6000) % antics.length], avatar, outfit, fx, ms: ms % 6000, playing, room: EFFECT_ROOM })
  }
  const at = playing ? ms : 900
  const t = at / 100
  if (effect === 'faces') {
    const work = ['done', 'think', 'error', 'image', 'build', 'message', 'web']
    const args = ['idle', 0, 0, undefined, { ...NOBODY, most: engine().MOST_HELPERS }, 0, undefined, false, { outfit }]
    return paint(canvas, castFrame(engine(), args, { lead: avatar, minis: [], action: work[Math.floor(at / 1800) % work.length], faces: { lead: { seed: 1, t } } }), EFFECT_ROOM, fx)
  }
  const action = { paperPlanes: 'idle', intensityScaling: 'command', evilMode: 'refused' }[effect] || 'done'
  const parts = leadParts(engine(), { pose: { action, t: action === 'command' ? t * 1.6 : action === 'refused' ? (playing ? t % 60 : 30) : t % 40, screen: null }, avatar, outfit, between: { cheer: 0 } })
  const pen = new Pen()
  EFFECT_ART[effect]?.(pen, at)
  paint(canvas, parts.concat(pen.parts), EFFECT_ROOM, fx)
}
