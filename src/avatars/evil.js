import { compileSkin } from './shapes.js'

/** What a refusal does to whoever is on the stage: red all over, with horns, a pointed tail and a glare. */

const RED = [196, 18, 32]
const HOW_RED = 0.62
const GLARE = '#ffd84a'
const BROW = '#2a0508'
const INKS = { b: '#7d0f1c', m: '#d42a33', t: '#ffc27a' }
/** The horn and the tail on his right-hand side, in the engine's own pixels from the top left of his body. */
const HORN = {
  x: 17,
  y: -10,
  rows: ['........t.', '........tt', '.......mtt', '.......mmt', '......mmmm', '.....mmmmm', '....mmmmm.', '.bbmmmmmm.', '.bbbmmmm..', '.bbbbmm...'],
}
const TAIL = {
  x: 24,
  y: 1,
  rows: ['.......m..', '......mmm.', '......mmm.', '.....mmmmm', '.....mmmmm', '....mm.b.m', '.......b..', '.......bb.', '........b.', '........b.', '.......bb.', '...bbbbb..', 'bbbbb.....'],
}

/** Every part of the drawing in rectangles, as a skin has them. */
const rects = ({ x, y, rows }) => rows.flatMap((row, j) => [...row.matchAll(/([^.])\1*/g)].map(run => [x + run.index, y + j, run[0].length, 1, INKS[run[1]]]))
const RIGHT_HORN = rects(HORN)
const HORNS = [...RIGHT_HORN, ...RIGHT_HORN.map(([x, y, w, h, color]) => [24 - x - w, y, w, h, color])]
const TAIL_RECTS = rects(TAIL)

/** The horns `grown` from 0 to 1: they push up out of his head, which is `down` lower at his sides if it is round. */
export const hornsAt = (grown, down = 0) =>
  HORNS.map(([x, y, ...rest]) => [x, y + Math.round((1 - grown) * HORN.rows.length), ...rest])
    .filter(([, y]) => y < 0)
    .map(([x, y, ...rest]) => [x, y + down, ...rest])
/** How far under the top of the drawing the head begins where a horn stands. */
const headAt = cut => (cut === null ? 0 : Math.min(...cut.filter(([x, , w]) => x <= 19 && x + w > 19).map(([, y]) => y)))

export function redden(color, grown = 1) {
  const rgb = parseInt(color.slice(1), 16)
  const by = HOW_RED * grown
  return `#${RED.map((red, i) => Math.round(((rgb >> (16 - i * 8)) & 255) * (1 - by) + red * by).toString(16).padStart(2, '0')).join('')}`
}

const CLAWD = compileSkin({ colors: { body: '#d97757', hands: '#bf5f3e' } })
const STEPS = 8
const cache = new WeakMap()

/** An evil copy of a look from compileSkin, or of Clawd himself for null. A sheet stays as it is, and is reddened as it is drawn. */
export function evilLook(look, grown, isMini) {
  if (look !== null && 'rows' in look) return look
  const skin = look ?? CLAWD
  const step = Math.round(grown * STEPS) * 2 + (isMini ? 1 : 0)
  const known = cache.get(skin) ?? cache.set(skin, new Map()).get(skin)
  if (!known.has(step)) {
    const by = Math.round(grown * STEPS) / STEPS
    const horns = hornsAt(by, headAt(skin.cut))
    const red = parts => parts && parts.map(part => part.with(4, redden(part[4], by)))
    known.set(step, {
      ...skin,
      body: redden(skin.body, by),
      hands: redden(skin.hands, by),
      arms: skin.arms && redden(skin.arms, by),
      feet: red(skin.feet),
      cut: red(skin.cut),
      front: red(skin.front),
      crown: red(skin.crown),
      around: red(skin.around),
      eyes: GLARE,
      glares: true,
      // A helper has its laptop where the tail would be.
      extra: by === 1 && !isMini ? [...TAIL_RECTS, ...horns] : horns,
    })
  }
  return known.get(step)
}

/** An open eye that glares: cut off at a slant, under a brow that comes down toward the middle. */
export function glare([x, y, w, h], middle, scale) {
  if (h < 3 * scale) return [[x, y, w, h, GLARE]]
  const isLeft = x + w / 2 < middle
  const inner = isLeft ? x + w / 2 : x
  const outer = isLeft ? x : x + w / 2
  const brow = [-1, 0.5, 2].map((at, i) => [isLeft ? x + at * scale : x + w - (at + 1.5) * scale, y + (i - 0.5) * scale, 1.5 * scale, scale, BROW])
  return [[outer, y + scale, w / 2, h - scale, GLARE], [inner, y + 2 * scale, w / 2, h - 2 * scale, GLARE], ...brow]
}
