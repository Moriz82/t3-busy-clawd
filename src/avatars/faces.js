import { ACTIONS } from '../activity.mjs'

/**
 * What a face does while its owner is at something. The engine only knows eyes that are open, shut or smiling, so those are
 * taken as they are drawn and a whole face is put where they were.
 *
 * Everything is measured in the engine's own pixels from the top left of an open eye, which is 2 by 4. What belongs to an eye
 * is spelled out for the left one and mirrored for the other. A mouth is measured from the middle between them. Clothes begin
 * 6 under the top of the eyes, so that is how far down it may reach.
 */
const INKS = { w: '#ffffff', y: '#ffc933', p: '#f4788a', s: '#6cc8ff', t: '#e2566c' }
const INK = '#1f1e1d'

const EYES = {
  open: [], // in the size that the eyes of this one have
  big: [[-1, -1, 4, 6], [-1, -1, 2, 2, 'w']],
  tiny: [[0, 1, 2, 2]],
  half: [[-1, 1, 4, 1], [0, 2, 2, 2]],
  shut: [[-2, 2, 5, 1]],
  narrow: [[-1, 1, 4, 2]],
  happy: [[-2, 2, 2, 2], [0, 0, 2, 2], [2, 2, 2, 2]],
  calm: [[-2, 0, 2, 2], [0, 2, 2, 2], [2, 0, 2, 2]],
  squeezed: [[-2, -1, 2, 2], [0, 1, 2, 2], [-2, 3, 2, 2]],
  dizzy: [[-2, -1, 2, 2], [2, -1, 2, 2], [0, 1, 2, 2], [-2, 3, 2, 2], [2, 3, 2, 2]],
  star: [[0, -1, 2, 6, 'y'], [-2, 1, 6, 2, 'y']],
  heart: [[-2, -1, 2, 3, 'p'], [2, -1, 2, 3, 'p'], [-1, 0, 4, 3, 'p'], [0, 3, 2, 1, 'p']],
}
/** Eyes that can turn to something. */
const TURNS = new Set(['open', 'big', 'tiny', 'half'])
/** Eyes that are shut already, so that a blink changes nothing. */
const IS_SHUT = new Set(['shut', 'happy', 'calm', 'squeezed', 'dizzy'])

const BROWS = {
  flat: [[-1, -2, 4, 1]],
  raised: [[-1, -4, 4, 1]],
  angry: [[-2, -3, 2, 1], [0, -2, 3, 1]],
  worried: [[-2, -2, 2, 1], [0, -3, 3, 1]],
}

const MOUTHS = {
  smile: [[-3, 3, 1, 1], [2, 3, 1, 1], [-2, 4, 4, 1]],
  grin: [[-3, 3, 6, 1], [-2, 4, 4, 1], [-1, 4, 2, 1, 't']],
  laugh: [[-3, 3, 6, 2], [-2, 5, 4, 1, 't']],
  flat: [[-2, 4, 4, 1]],
  dot: [[-1, 4, 2, 1]],
  frown: [[-2, 3, 4, 1], [-3, 4, 1, 1], [2, 4, 1, 1]],
  smirk: [[-2, 4, 4, 1], [2, 3, 1, 1]],
  wavy: [[-4, 4, 2, 1], [-2, 3, 2, 1], [0, 4, 2, 1], [2, 3, 2, 1]],
  tongue: [[-2, 3, 4, 1], [0, 4, 2, 2, 't']],
  teeth: [[-3, 2, 6, 3], [-2, 3, 4, 1, 'w']],
  o: [[-1, 3, 2, 2]],
  gasp: [[-2, 2, 4, 3]],
  whistle: [[1, 3, 2, 2]],
}

/** Mouths that move, by what they look like one after another. */
const MOVING = {
  talk: ['o', 'flat', 'laugh', 'dot', 'grin', 'flat'],
  mutter: ['dot', 'flat', 'dot', 'dot', 'o', 'flat'],
  chew: ['flat', 'dot', 'flat', 'smirk'],
  yawn: ['flat', 'o', 'gasp', 'gasp', 'o', 'flat', 'flat', 'flat'],
}
/** Where eyes go that do not keep still. */
const GAZES = {
  scan: [[-1, 0], [0, 0], [1, 0], [2, 0]],
  lines: [[-1, 1], [0, 1], [1, 1], [1, 1]],
  about: [[-2, 0], [-2, 0], [0, 0], [2, 0], [2, 0], [0, -1]],
  shifty: [[-2, 0], [2, 0], [-2, 0], [2, 0], [2, 0], [0, 0]],
}

const face = (eye, mouth, brow, more) => ({ eye, mouth, brow, ...more })
const [UP, UP_LEFT, UP_RIGHT, DOWN, LEFT, RIGHT] = [[0, -1], [-2, -1], [2, -1], [0, 1], [-2, 0], [2, 0]]

/** The faces for a mood. Whoever is in it goes through them, in an order of their own. */
const MOODS = {
  rest: [face('open', 'smile'), face('open', 'whistle', 'raised', { look: UP_RIGHT }), face('calm', 'smile'), face('open', 'dot', null, { look: 'about' }), face(['open', 'happy'], 'smirk')],
  asleep: [face('shut', 'dot'), face('shut', 'o'), face('calm', 'flat')],
  proud: [face('happy', 'laugh', null, { extra: 'blush' }), face('star', 'grin'), face('happy', 'smile', 'raised'), face(['open', 'happy'], 'grin')],
  ponder: [face('open', 'flat', ['flat', 'raised'], { look: UP_RIGHT }), face('open', 'dot', 'raised', { look: UP_LEFT }), face('shut', 'flat', 'flat'), face('half', 'mutter', ['raised', 'flat'], { look: UP }), face('open', 'smirk', ['raised', 'flat'], { look: RIGHT })],
  idea: [face('big', 'o', 'raised'), face('open', 'smile', 'raised', { look: UP }), face('open', 'tongue', 'flat', { look: DOWN }), face('star', 'grin')],
  strain: [face('squeezed', 'teeth'), face('squeezed', 'wavy', null, { extra: 'sweat' }), face('shut', 'teeth', 'angry'), face('narrow', 'teeth', 'angry', { extra: 'sweat' })],
  study: [face('open', 'dot', null, { look: 'lines' }), face('half', 'flat', null, { look: 'scan' }), face('open', 'mutter', 'raised', { look: 'lines' }), face('open', 'smile', null, { look: 'scan' }), face('big', 'o')],
  hunt: [face('narrow', 'flat', 'angry'), face(['narrow', 'open'], 'smirk', ['flat', 'raised']), face('open', 'dot', 'flat', { look: 'about' }), face('big', 'o', 'raised'), face('open', 'flat', ['raised', 'flat'], { look: 'scan' })],
  focus: [face('open', 'flat', 'angry', { look: RIGHT }), face('open', 'tongue', 'flat', { look: RIGHT }), face('half', 'chew', null, { look: RIGHT }), face('open', 'smile', null, { look: RIGHT }), face('narrow', 'smirk', 'angry')],
  tense: [face('open', 'wavy', 'worried', { extra: 'sweat' }), face('big', 'flat', 'worried'), face(['squeezed', 'open'], 'teeth', 'worried'), face('open', 'dot', 'raised', { look: 'shifty' })],
  toil: [face('narrow', 'teeth', 'angry'), face('open', 'flat', 'angry', { extra: 'sweat' }), face('half', 'wavy', 'flat'), face('open', 'smirk', 'angry', { look: RIGHT })],
  bored: [face('half', 'flat'), face('half', 'yawn', 'raised'), face('open', 'whistle', null, { look: UP_LEFT }), face('shut', 'mutter'), face('half', 'dot', null, { look: LEFT })],
  wonder: [face('big', 'smile'), face('big', 'o', 'raised'), face('open', 'grin', 'raised', { look: 'scan' }), face('half', 'dot', 'flat', { look: 'lines' })],
  delight: [face('star', 'laugh'), face('heart', 'smile'), face('big', 'tongue'), face(['open', 'shut'], 'dot', 'flat'), face('happy', 'smile', null, { extra: 'blush' })],
  chat: [face('open', 'talk'), face('happy', 'talk'), face('open', 'talk', 'raised', { look: 'about' }), face('calm', 'talk', null, { extra: 'blush' })],
  boss: [face('open', 'talk', 'angry', { look: LEFT }), face(['open', 'happy'], 'grin'), face('open', 'laugh', 'raised', { look: LEFT })],
  sort: [face('open', 'dot', 'flat', { look: 'about' }), face('half', 'mutter', null, { look: 'scan' }), face('calm', 'smile')],
  worry: [face('open', 'frown', 'worried'), face('open', 'wavy', 'worried', { look: DOWN }), face('half', 'frown', 'worried')],
  plead: [face('big', 'smile', 'worried'), face('open', 'o', 'raised', { look: UP }), face('big', 'dot', 'raised', { extra: 'blush' }), face('open', 'flat', ['raised', 'flat'], { look: LEFT })],
  ask: [face('open', 'o', ['raised', 'flat'], { look: UP }), face('big', 'talk', 'raised'), face('open', 'smirk', ['flat', 'raised']), face('open', 'dot', 'worried', { look: LEFT })],
  secret: [face('open', 'dot', 'flat', { look: 'shifty' }), face('narrow', 'smirk', 'flat'), face('open', 'whistle', 'raised', { look: UP_LEFT })],
  // These are only for who picks them.
  happy: [face('happy', 'smile'), face('open', 'grin', 'raised'), face('happy', 'laugh', null, { extra: 'blush' })],
  excited: [face('star', 'laugh'), face('big', 'laugh', 'raised'), face('star', 'grin', 'raised')],
  loving: [face('heart', 'smile'), face('heart', 'grin', null, { extra: 'blush' })],
  amused: [face('happy', 'laugh'), face('squeezed', 'laugh'), face(['happy', 'open'], 'laugh')],
  content: [face('calm', 'smile'), face('calm', 'smile', null, { extra: 'blush' })],
  sad: [face('open', 'frown', 'worried', { look: DOWN }), face('half', 'frown', 'worried'), face('open', 'frown', 'worried', { extra: 'tear' })],
  angry: [face('narrow', 'frown', 'angry'), face('open', 'teeth', 'angry')],
  tired: [face('half', 'yawn'), face('shut', 'dot'), face('half', 'flat', 'worried')],
  confused: [face(['open', 'big'], 'wavy', ['flat', 'raised']), face('open', 'dot', ['raised', 'flat'], { look: 'about' })],
  surprised: [face('big', 'gasp', 'raised'), face('big', 'o', 'raised')],
  scared: [face('tiny', 'wavy', 'worried', { extra: 'sweat' }), face('big', 'teeth', 'worried')],
  smug: [face('half', 'smirk', ['flat', 'raised']), face(['open', 'happy'], 'smirk')],
  shy: [face('open', 'dot', 'worried', { look: DOWN, extra: 'blush' }), face('calm', 'wavy', null, { extra: 'blush' })],
  silly: [face(['open', 'squeezed'], 'tongue'), face('big', 'tongue', 'raised')],
  plain: [face('open', 'flat'), face('open', 'dot')],
  upset: [face('dizzy', 'wavy'), face('big', 'gasp', 'worried', { extra: 'sweat' }), face('squeezed', 'frown', null, { extra: 'sweat' }), face('open', 'frown', 'worried', { extra: 'tear' }), face('open', 'teeth', 'angry')],
}

const MOOD_OF = {
  idle: 'rest', sleep: 'asleep', done: 'proud', think: 'ponder', plan: 'idea', todo: 'sort', compact: 'strain', skill: 'study',
  read: 'study', search: 'hunt', edit: 'focus', write: 'focus', command: 'toil', test: 'tense', build: 'toil', install: 'bored', git: 'sort',
  web: 'wonder', browser: 'wonder', desktop: 'focus', image: 'delight', reply: 'chat', message: 'chat', delegate: 'boss', wait: 'bored',
  thread: 'sort', handoff: 'chat', schedule: 'sort', preview: 'delight', pr: 'proud', issue: 'worry', checkpoint: 'proud',
  approval: 'plead', question: 'ask', secret: 'secret', error: 'upset',
}
export const MOOD_IDS = Object.keys(MOODS)
/** The faces that go with an action, or none for one that has a face already: a refusal glares. */
export const facesFor = action => (action === 'refused' ? [] : MOODS[MOOD_OF[action] ?? 'ponder'])
export const hasFaces = action => Object.hasOwn(ACTIONS, action) && facesFor(action).length > 0

/** A number that looks like chance, and is the same every time for the same two. */
export const chance = (a, b) => {
  let n = Math.imul((a ^ 0x9e3779b9) + Math.imul(b + 1, 0x85ebca6b), 0xc2b2ae35)
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  return (n ^ (n >>> 13)) >>> 0
}

/** How long a face is kept, in tenths of a second. Not for the same time by everyone, so that no two change together. */
const keeps = seed => 38 + (seed % 23)

/**
 * The face of `seed` while doing `action`, `t` tenths of a second in: { eye, brow, mouth, look, extra }, with all that moves put
 * where it is then. One that is drawn `isSmall` has no brows: they would only run into the eyes. A `mood` that was picked comes
 * before the one that goes with the action.
 */
export function faceAt(action, { seed, t, isSmall = false, mood }) {
  const faces = action !== 'refused' && Object.hasOwn(MOODS, mood ?? '') ? MOODS[mood] : facesFor(action)
  if (faces.length === 0) return null
  const time = Math.max(0, t) + (seed % 400)
  const turn = Math.floor(time / keeps(seed))
  // Each goes through all of them before one comes again.
  const round = Math.floor(turn / faces.length)
  const { eye, mouth, brow, look, extra } = faces[(turn + (chance(seed, round) % faces.length)) % faces.length]
  const moving = MOVING[mouth]
  const gaze = GAZES[look]
  return {
    eye: Array.isArray(eye) ? eye : [eye, eye],
    brow: isSmall ? [] : Array.isArray(brow) ? brow : [brow, brow],
    mouth: moving ? moving[Math.floor(time / 3) % moving.length] : mouth,
    look: gaze ? gaze[Math.floor(time / (look === 'scan' || look === 'lines' ? 4 : 8)) % gaze.length] : (look ?? [0, 0]),
    extra,
  }
}

/** A dark line does not show on a dark face, so one with eyes that glow has a mouth and brows that do. */
const lineOf = eyes => eyes ?? INK

/** One eye with its brow, in place of an open one at (x, y) or one that blinks there. `side` is 0 for the left one. */
export function eyeParts({ eye, brow, look, extra }, { x, y, side, scale, eyes, size: { wide, tall }, isBlinking, turns }) {
  // Eyes that are as wide as that already would meet in the middle.
  const shape = eye[side] === 'big' && wide > 2 ? 'open' : eye[side]
  const [dx, dy] = TURNS.has(shape) && !isBlinking ? [look[0] * turns, look[1]] : [0, 0]
  const parts = []
  const add = (rects, color, [right, down] = [0, 0], isMirrored = side === 1) => {
    for (const [q, top, w, h, ink] of rects) parts.push([x + ((isMirrored ? 2 - q - w : q) + right) * scale, y + (top + down) * scale, w * scale, h * scale, INKS[ink] ?? color])
  }
  if (isBlinking && !IS_SHUT.has(shape)) add([[-1, 2, 4, 1]], lineOf(eyes))
  // The light comes from one side, so an eye with a gleam in it is not mirrored.
  else if (shape === 'open') add([[(2 - wide) / 2, (4 - tall) / 2, wide, tall]], lineOf(eyes), [dx, dy])
  else add(EYES[shape], lineOf(eyes), [dx, dy], side === 1 && shape !== 'big')
  if (brow[side]) add(BROWS[brow[side]], lineOf(eyes))
  if (extra === 'blush') add([[-3, 5, 3, 1, 'p']])
  if (extra === 'tear' && side === 0) add([[0, 4, 2, 2, 's']])
  if (extra === 'sweat' && side === 0) add([[-5, -2, 1, 1, 's'], [-6, -1, 3, 2, 's']])
  return parts
}

/** The mouth, by the middle between the eyes and the top of them. */
export const mouthParts = ({ mouth }, { middle, y, scale, eyes }) =>
  (MOUTHS[mouth] ?? []).map(([q, top, w, h, ink]) => [middle + q * scale, y + top * scale, w * scale, h * scale, INKS[ink] ?? lineOf(eyes)])
