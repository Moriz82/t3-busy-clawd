import { ACTIONS } from '../activity.mjs'
import { evilLook, glare, hornsAt, redden } from './evil.js'
import { eyeParts, faceAt, mouthParts } from './faces.js'
import { DYED, hasMouth, isOnEyes, ownLook } from './selves.js'
import { BODY_WIDTH, compileSkin } from './shapes.js'

/**
 * Draws a frame with each performer as their own character, without a change to the engine.
 *
 * The engine keeps all it is drawing in one object, `paint`: the pieces so far, whose turn it is (`origin`) and where the head
 * just went (`head`, set right after the body and before his clothes). Those three are watched while a cast is on. So a body is
 * recolored as it is drawn, and its ears, fins and halo go exactly between it and whatever is worn over it.
 */

const CLAY = '#d97757'
const HAND = '#bf5f3e'
const INK = '#1f1e1d'
const GRAY = '#7f958a'
/** How far his feet are under his body. */
const FEET = 4
const HELPER_WIDTH = 38
const HELPER_INSET = 2
const HIS_LEFT = 12
/** Where a helper's own laptop begins, and the top of that. */
const LAPTOP = 17
const LAPTOP_TOP = 33.4

const half = n => Math.round(n * 2) / 2
const stages = new WeakMap()
/** Clawd as a skin, for when more than his outfit is to be drawn on him. */
const CLAWD = compileSkin({ colors: { body: CLAY, hands: HAND } })

/**
 * `look` = a compiled skin or sheet, or null for Clawd himself. `face` is from faceAt, or null for the plain eyes of the engine,
 * and `seen` is where his eyes were so far in this frame.
 */
const performer = (look, { evil = 0, isMini, isBare, hasHat, hat, t, names, face = null, accessory }) => ({ look, evil, isMini, isBare, hasHat, hat, t, names, face, hasMouth: hasMouth(accessory) && !look?.hasMouth, isFixed: isOnEyes(accessory), isPatched: accessory === 'patch', ahead: 0, seen: [], dots: 0, dye: null, isSheet: look !== null && 'rows' in look, at: null, laptop: null, hasLegs: false })

function stageFor(engine) {
  const known = stages.get(engine.paint)
  if (known) return known
  const { paint } = engine
  let { parts, origin, head } = paint
  /** `now` is there while a cast is on. */
  const stage = { now: null, props: 0, garment: null }

  Object.defineProperties(paint, {
    parts: {
      get: () => parts,
      set(value) {
        parts = value
        if (stage.now !== null && stage.now.parts === null) {
          stage.now.parts = value
          value.push = part => take(engine, stage, part)
        }
      },
    },
    origin: {
      get: () => origin,
      set(value) {
        origin = value
        const { now } = stage
        if (now !== null && now.who !== now.lead) now.who = value === now.leadAt ? now.lead : (now.minis.get(value) ?? now.who)
      },
    },
    head: {
      get: () => head,
      set(value) {
        head = value
        if (stage.now !== null && stage.props === 0) bodyDrawn(engine, stage.now, value)
      },
    },
  })

  // Whatever is on his desk is a prop, even in his color.
  for (const { desk } of engine.COMPUTER.turns) {
    for (const piece of ['behind', 'keys']) {
      const draw = desk[piece]
      desk[piece] = (...args) => {
        stage.props++
        draw(...args)
        stage.props--
      }
    }
  }
  // This is in pieces that look just like an eye that blinks.
  const { patch } = engine.WARDROBE.accessory
  for (const piece of ['body', 'face']) {
    const draw = patch[piece]
    patch[piece] = (...args) => {
      stage.props++
      draw(...args)
      stage.props--
    }
  }
  // While something that comes in other colors is drawn, it is known which one it is.
  for (const id of Object.keys(DYED)) {
    const garment = engine.WARDROBE.clothes[id]
    for (const piece of ['icon', 'body', 'arm']) {
      const draw = garment?.[piece]
      if (!draw) continue
      garment[piece] = (...args) => {
        stage.garment = id
        draw(...args)
        stage.garment = null
      }
    }
  }
  stages.set(paint, stage)
  return stage
}

const lay = (parts, part) => {
  parts[parts.length] = part
}

/** Every piece the engine draws comes by here. */
function take(engine, stage, part) {
  const { now } = stage
  const { parts, who } = now
  const color = part[4]
  if (now.isRaw || stage.props > 0) return lay(parts, part)
  const dyed = stage.garment !== null && who?.dye ? who.dye[DYED[stage.garment].indexOf(color)] : undefined
  if (dyed !== undefined) return lay(parts, [...part.slice(0, 4), dyed])
  if (who !== null && who.isMini) return takeMini(engine, now, who, part)

  const from = now.scene === 'bar' ? guestAt(now, part[0]) : who
  if (from === null || from.look === null) return lay(parts, part)
  if (from !== who && color === CLAY && part[2] === 12) return drawMiniBody(engine, now, from, part)
  const [, , w, h] = part
  if (color === CLAY) {
    if (isSeal(w, h) || isPressed(engine, now)) return lay(parts, part)
    if (!from.isSheet && w === 2 && h <= 5) {
      from.hasLegs = true
      if (from.look.feet !== null) return
    }
    if (!from.isSheet && w === 5 && h === 4) {
      if (from.look.arms !== null) lay(parts, [part[0], part[1], w, h, from.look.arms])
      return
    }
    now.body = part
    if (!from.isSheet) lay(parts, [part[0], part[1], w, h, from.look.body])
    return
  }
  now.body = null
  if (color === HAND && w > 1) {
    if (!from.isSheet) lay(parts, [part[0], part[1], w, h, from.look.hands])
    return
  }
  takeEye(parts, from, part, 24, 12, 4)
}

/** The wax on a letter, which is the color he is. */
const isSeal = (w, h) => (w === 3 && h === 3) || (h === 1 && (w === 3 || w === 6))
/** The line of a batch he has just pressed, on the laptop under him: he himself is drawn further down or up than that. */
const isPressed = (engine, now) => now.scene === 'compact' && now.press >= 10 && engine.paint.drop === now.down
/** The two at the bar with him are drawn as part of him. */
const guestAt = (now, x) => (x < now.leadAt + 5 ? now.guests[0] : x >= now.leadAt + 43 ? now.guests[1] : now.lead)

/** His eyes, in a color that shows on his face, or gone if the sheet has its own. */
function takeEye(parts, who, part, wide, high, most) {
  const [x, y, w, h, color] = part
  const { at, look, isSheet } = who
  if (who.face !== null && color === INK && at !== null && !isSheet && drawFace(parts, who, part, wide / 24)) return
  const isEye = color === INK && at !== null && (isSheet || look.eyes) && w <= most && h <= most && w >= 1 && h >= 1 && x >= at[0] && x + w <= at[0] + wide + at[2] && y >= at[1] && y + h <= at[1] + high
  if (!isEye) lay(parts, part)
  else if (!isSheet) {
    const middle = at[0] + (wide + at[2]) / 2
    const eye = shapedEye(look.eye, part, middle, wide / 24)
    if (look.glares) glare(eye, middle, wide / 24).forEach(one => lay(parts, one))
    else lay(parts, [...eye, look.eyes])
  }
}

const SMILING = { mouth: 'laugh' }
/**
 * Puts a face where the engine draws an eye, and answers whether it did. An eye is known by its size: one that is open, one that
 * blinks, or the three dots of one that smiles, which stays as it is and gets a mouth to go with it.
 */
function drawFace(parts, who, [x, y, w, h], scale) {
  const { at, look, face, seen } = who
  if (seen.length === 2 || y < at[1] || y > at[1] + 9 * scale) return false
  const isOpen = w === 2 * scale && h === 4 * scale
  const isShut = w === 4 * scale && h === (scale === 1 ? 1 : 2 * scale)
  const isDot = w === 2 * scale && h === 2 * scale
  if (!isOpen && !isShut && !isDot) return false
  const isMiddleDot = isDot && who.dots++ % 3 === 1
  const [left, top] = isShut ? [x + scale, y - 2 * scale] : [x, y]
  const middle = at[0] + (BODY_WIDTH * scale + at[2]) / 2
  const inward = (isDot ? look.eye.smile : look.eye.inward) * scale
  const eyes = look.eyes
  // The engine has the eyes of someone at a screen close to the edge of the face, where there is only room for plain ones. Those of
  // a helper go back there when it looks to its right. Until then it faces whoever watches.
  if (seen.length === 0) who.ahead = isDot || who.isFixed ? 0 : who.isMini ? 2 * scale : Math.max(0, Math.min(2, left - at[0] - 7))
  const { ahead } = who
  if (who.isPatched && seen.length === 0) {
    // What he does with the eye under his patch is not to be seen.
  } else if (isDot) lay(parts, [x + (left < middle ? inward : -inward), y, w, h, eyes ?? INK])
  else {
    const side = seen.length
    const shown = { x: left + (side === 0 ? inward : -inward) - ahead, y: top, side, scale, eyes, size: look.eye, isBlinking: isShut, turns: who.isFixed ? 0 : who.isMini ? 1 : 0.5 }
    eyeParts(face, shown).forEach(one => lay(parts, one))
  }
  if (isDot && !isMiddleDot) return true
  seen.push(left)
  if (seen.length === 2 && who.hasMouth) mouthParts(isDot ? SMILING : face, { middle: (seen[0] + left) / 2 + scale - ahead, y: top, scale, eyes }).forEach(one => lay(parts, one))
  return true
}

/** An open eye in its own size, and either of them nearer to the middle. A smile is drawn in dots and is wider than an eye. */
function shapedEye({ wide, tall, inward, smile }, [x, y, w, h], middle, scale) {
  const near = w === 2 * scale && h === 2 * scale ? smile : inward
  const across = x + (x + w / 2 < middle ? near : -near) * scale
  if (w !== 2 * scale || h !== 4 * scale) return [across, y, w, h]
  return [across + ((2 - wide) * scale) / 2, y + ((4 - tall) * scale) / 2, wide * scale, tall * scale]
}

function takeMini(engine, now, who, part) {
  const { parts } = now
  const [x, y, w, h, color] = part
  if (who.look === null) return lay(parts, part)
  const left = x - half(engine.paint.origin)
  const isLaptop = left >= LAPTOP && y - half(engine.paint.drop) >= LAPTOP_TOP
  if (color === CLAY) {
    // On its own little screen it is his face, or else only a line of text.
    const other = isLaptop ? (h > 1 ? now.lead.look : null) : who.look
    if (isLaptop || isSeal(w, h) || left >= LAPTOP) return lay(parts, other?.body && !isSeal(w, h) ? [x, y, w, h, other.body] : part)
    if (w === 12) return drawMiniBody(engine, now, who, part)
    if (!who.isSheet && w === 1 && h <= 3) {
      who.hasLegs = true
      if (who.look.feet !== null) return
    }
    if (!who.isSheet && w === 2 && h === 2) {
      if (who.look.arms !== null) lay(parts, [x, y, w, h, who.look.arms])
      return
    }
    if (!who.isSheet) lay(parts, [x, y, w, h, who.look.body])
    return
  }
  if (color === HAND) {
    if (!who.isSheet) lay(parts, [x, y, w, h, who.look.hands])
    return
  }
  if (color === GRAY && w === 16 && left === LAPTOP) who.laptop = parts.length
  if (who.isBare && who.at !== null && isOwnHat(who.at, part)) {
    // The little hat in the color of its bar would hide what it has on its head. Its laptop gets that color, as when it is dressed.
    if (who.laptop !== null) parts[who.laptop] = [...parts[who.laptop].slice(0, 4), color]
    who.laptop = null
    return
  }
  takeEye(parts, who, part, 12, 9, 2)
}
const isOwnHat = ([left, top], [x, y, w]) => y < top && ((w === 4 && x === left + 4) || (w === 8 && x === left + 2))

/** Draws in the engine's own way, behind the message box and inside whatever window there is, but without looking at it again. */
function raw(now, draw) {
  now.isRaw = true
  draw()
  now.isRaw = false
}

function drawMiniBody(engine, now, who, part) {
  const { paint } = engine
  const [x, y, , h] = part
  who.at = [x, y, 0]
  if (!who.isSheet && who.look.cut === null) lay(now.parts, [x, y, 12, h, who.look.body])
  raw(now, () => {
    const { fit } = paint
    paint.fit = [x - half(paint.origin), y - half(paint.drop)]
    if (who.isSheet) drawSheet(engine, who, 0, 0, 22)
    else {
      if (who.look.cut !== null) drawRects(engine, who.look.cut, 0, 0, h * 2)
      drawFeatures(engine, who, 0, 0, h * 2)
    }
    paint.fit = fit
  })
}

/** His head has been put somewhere, which comes right after his body, and once more on its own while he sleeps. */
function bodyDrawn(engine, now, [headX, headY]) {
  const who = now.who
  const { body } = now
  if (body === null || who === null || who.isMini || who.look === null) return
  now.body = null
  const { paint } = engine
  const [x, y] = [Math.round(headX), Math.round(headY)]
  const [left, top, , h] = body
  who.at = [half(paint.origin) + x, half(paint.drop) + y, paint.wider]
  raw(now, () => {
    if (who.isSheet) return drawSheet(engine, who, x + Math.round(paint.wider / 2), y, Math.min(48 - y, 20))
    const long = top + h - half(paint.drop) - y
    if (who.look.cut !== null && top === who.at[1] && left <= who.at[0]) {
      now.parts.length--
      drawRects(engine, who.look.cut, x, y, long)
    }
    drawFeatures(engine, who, x, y, long)
  })
}

/** As he lies there he is wider: his sides stay as they are, and his middle gives. */
const widened = (q, wider) => (q < 8 ? q : q > 16 ? q + wider : q + Math.round(wider / 2))

function drawRects(engine, rects, x, y, long, shift = 0) {
  const { wider } = engine.paint
  for (const [q, top, w, h, color] of rects) {
    const tall = Math.min(h, long - top)
    if (tall <= 0) continue
    const [from, to] = [widened(q, wider) + shift, widened(q + w, wider) + shift]
    engine.put(x + from, y + top, to - from, tall, color)
  }
}

function drawFeatures(engine, { look, hasHat, hasLegs }, x, y, long) {
  if (look.feet !== null && hasLegs) drawRects(engine, look.feet, x, y + long, FEET)
  drawRects(engine, look.around, x, y, long)
  if (!hasHat) drawRects(engine, look.crown, x, y, long)
  if (look.extra) drawRects(engine, look.extra, x, y, long)
  if (look.front.length === 0 || engine.isBack()) return
  const { turned, wider } = engine.paint
  if (turned === 0) drawRects(engine, look.front, x, y, long)
  else engine.within(x, y, x + BODY_WIDTH + wider, y + long, () => drawRects(engine, look.front, x, y, long, turned))
}

/** `x` and `y` are where Clawd's own head would be, and `down` how far under that his feet are. */
function drawSheet(engine, who, x, y, down) {
  const [middle, feet] = [x + BODY_WIDTH / 2, y + down]
  const row = who.look.row(who.names)
  for (const [q, top, w, h, color] of who.look.at(row, who.t, who.isMini)) engine.put(middle + q, feet + top, w, h, who.evil > 0 ? redden(color, who.evil) : color)
  const spot = who.look.hat(row)
  if (spot && who.evil > 0) drawRects(engine, hornsAt(who.evil), Math.round(middle + spot[0] - BODY_WIDTH / 2), Math.round(feet + spot[1]), 0)
  if (spot && who.hat) engine.WARDROBE.hat[who.hat].draw(Math.round(middle + spot[0] - BODY_WIDTH / 2), Math.round(feet + spot[1]))
}

/** Which rows of a sheet will do, the best first. */
const rowsFor = (action, scene) => [...(action && action !== 'idle' ? [action, ACTIONS[action]?.scene] : []), scene, 'idle']

/**
 * engine.frame, with `looks` = { lead, minis } compiled, or null for Clawd himself. `selves` and `faces` are { lead, minis } too:
 * who of their kind each is, from selfOf, and { seed, t, isSmall } for one whose face is to go with what it does.
 */
export function drawCast(engine, args, { lead, minis, action, miniActions = [], selves = {}, faces = {} }) {
  const [scene, t, computer, shown, crew = { helpers: [], room: 0 }, down = 0, idle, isBlinking, between = {}] = args
  const isEvil = [action, ...miniActions].includes('refused')
  const isPlain = !selves.lead && !faces.lead && !selves.minis && !faces.minis
  if (!isEvil && isPlain && lead === null && minis.every(look => look === null)) return engine.frame(...args)

  const stage = stageFor(engine)
  const { WARDROBE } = engine
  const known = (slot, id) => (id !== undefined && Object.hasOwn(WARDROBE[slot], id) ? id : undefined)
  const isSheet = place => Boolean(minis[place] && 'rows' in minis[place])
  /** The look of one of them, with a face and a self if it has those. */
  const asOwn = (look, self, face) => (self ? ownLook(look, self) : face && look === null ? CLAWD : look)
  const mini = (place, wears = {}, age, isGuest = false) => {
    const hat = known('hat', wears.hat)
    const isBare = isSheet(place) || (!hat && !known('clothes', wears.clothes) && !known('accessory', wears.accessory))
    const evil = miniActions[place] === 'refused' ? 1 : 0
    const [self, mood] = isGuest ? [] : [selves.minis?.[place], faces.minis?.[place]]
    const face = mood ? faceAt(miniActions[place] ?? 'idle', mood) : null
    const look = asOwn(minis[place] ?? null, self, face)
    return Object.assign(performer(evil ? evilLook(look, evil, true) : look, { evil, isMini: true, isBare, hasHat: hat !== undefined, hat, t: age, names: rowsFor(miniActions[place], miniActions[place] ? undefined : 'idle'), face, accessory: wears.accessory }), { dye: self?.dye ?? null })
  }
  const outfit = between.outfit ?? {}
  const hat = known('hat', outfit.hat)
  const hasCap = scene === 'spent' || (scene === 'sleep' && (between.cap ?? 0) > 0)
  // The horns take most of a second to grow.
  const evil = action === 'refused' ? Math.max(0, Math.min(1, (t - 1) / 8)) : 0
  const face = faces.lead && evil === 0 ? faceAt(action ?? 'idle', faces.lead) : null
  const own = asOwn(lead, selves.lead, face)
  const him = performer(evil > 0 ? evilLook(own, evil, false) : own, { evil, isMini: false, isBare: false, hasHat: hat !== undefined || hasCap, hat, t, names: rowsFor(action, scene), face, accessory: outfit.accessory })
  him.dye = selves.lead?.dye ?? null
  const [first, second] = between.guests ?? []

  // A sheet has its own clothes and its own way to stand about, so only a hat is put on it, and he keeps to his feet.
  let { helpers } = crew
  if (helpers.some(helper => isSheet(helper.place))) helpers = helpers.map(helper => (isSheet(helper.place) ? { ...helper, wears: undefined } : helper))
  const his = crew.room * HELPER_WIDTH
  const now = {
    parts: null,
    isRaw: false,
    who: null,
    body: null,
    lead: him,
    leadAt: his + HIS_LEFT,
    minis: new Map(crew.helpers.map(helper => [his - (helper.place + 1) * HELPER_WIDTH + HELPER_INSET, mini(helper.place, helper.wears, helper.age)])),
    guests: scene === 'bar' ? [mini(0, first, t, true), mini(1, second, t, true)] : null,
    scene,
    down,
    press: between.press?.p ?? t % engine.ROUND,
  }
  // The planes come last, over everyone, and the seal on one is not him.
  const { planes = [] } = between
  const flying = Object.assign([...planes], { forEach: draw => raw(now, () => planes.forEach(draw)) })
  const staged = { ...between, planes: flying, ...(him.isSheet && { outfit: {}, silly: undefined }) }

  stage.now = now
  try {
    engine.frame(scene, t, computer, shown, helpers === crew.helpers ? crew : { ...crew, helpers }, down, him.isSheet ? undefined : idle, isBlinking, staged)
  } finally {
    stage.now = null
    stage.props = 0
    stage.garment = null
  }
  delete now.parts.push
  return now.parts
}
