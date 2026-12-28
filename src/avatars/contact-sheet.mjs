import { encodePng, parseHexColor } from '../png.mjs'
import * as engine from '../vendor-engine.mjs'
import { castFrame } from './index.js'

/** Labelled pictures of avatars at work, for `sprite preview` and the docs. */

/** Letters three dots wide and five high, a row in every three bits. */
const FONT = {
  a: 0b010101111101101, b: 0b110101110101110, c: 0b011100100100011, d: 0b110101101101110, e: 0b111100110100111, f: 0b111100110100100,
  g: 0b011100101101011, h: 0b101101111101101, i: 0b111010010010111, j: 0b001001001101010, k: 0b101101110101101, l: 0b100100100100111,
  m: 0b101111111101101, n: 0b110101101101101, o: 0b010101101101010, p: 0b110101110100100, q: 0b010101101111011, r: 0b110101110101101,
  s: 0b011100010001110, t: 0b111010010010010, u: 0b101101101101111, v: 0b101101101101010, w: 0b101101111111101, x: 0b101101010101101,
  y: 0b101101010010010, z: 0b111001010100111, 0: 0b111101101101111, 1: 0b010110010010111, 2: 0b110001010100111, 3: 0b110001010001110,
  4: 0b101101111001001, 5: 0b111100110001110, 6: 0b011100111101111, 7: 0b111001010010010, 8: 0b111101111101111, 9: 0b111101111001110,
  '-': 0b000000111000000,
}

export function canvas(width, height, background) {
  const rgba = new Uint8Array(width * height * 4)
  const fill = (x, y, w, h, color) => {
    const pixel = parseHexColor(color)
    for (let row = Math.max(0, y); row < Math.min(height, y + h); row++) for (let col = Math.max(0, x); col < Math.min(width, x + w); col++) rgba.set(pixel, (row * width + col) * 4)
  }
  fill(0, 0, width, height, background)
  return {
    fill,
    parts(parts, left, top, scale) {
      for (const [x, y, w, h, color] of parts) {
        const [from, high] = [Math.round(x * scale), Math.round(y * scale)]
        fill(left + from, top + high, Math.max(1, Math.round((x + w) * scale) - from), Math.max(1, Math.round((y + h) * scale) - high), color)
      }
    },
    text(words, x, y, color, dot = 2) {
      ;[...words.toLowerCase()].forEach((ch, i) => {
        for (let bit = 0; bit < 15; bit++) if (((FONT[ch] ?? 0) >> (14 - bit)) & 1) fill(x + (i * 4 + (bit % 3)) * dot, y + Math.floor(bit / 3) * dot, dot, dot, color)
      })
    },
    png: () => encodePng(width, height, rgba),
  }
}

const NOBODY = { helpers: [], room: 0, most: engine.MOST_HELPERS }
/** Everything there is to see of one avatar, as arguments for the engine. */
export const POSES = [
  { name: 'idle', action: 'idle', args: ['idle', 0, 0] },
  { name: 'typing', action: 'edit', args: ['code', 31, 0, { act: 'code', t: 31 }] },
  { name: 'reading', action: 'read', args: ['read', 20, 2, { act: 'read', t: 20 }] },
  { name: 'terminal', action: 'command', args: ['command', 21, 4, { act: 'command', t: 21 }] },
  { name: 'done', action: 'done', args: ['done', 4, 0] },
  { name: 'asleep', action: 'sleep', args: ['sleep', 40, 0] },
]

/** The avatar in one pose, with a mini of its own to the left of it. Its stage is WIDTH + HELPER_WIDTH wide. */
export function poseParts(id, { args, action }, outfit = {}) {
  const helper = { id: 2, look: 0, wears: outfit, age: 41 + args[1], place: 0, isBlinking: false }
  const [scene, t, computer, shown] = args
  return castFrame(engine, [scene, t, computer, shown, { ...NOBODY, helpers: [helper], room: 1 }, 0, undefined, false, { outfit }], { lead: id, minis: [id], action, miniActions: [action] })
}

const THEMES = [
  { page: '#16181d', ink: '#e7e9ee', dim: '#8b92a0' },
  { page: '#ffffff', ink: '#23262d', dim: '#6d7482' },
]
const STAGE = engine.WIDTH + engine.HELPER_WIDTH

/** Each avatar in each pose, on dark and on light. */
export function contactSheet(avatars, { poses = POSES, scale = 2, columns = 1, outfit } = {}) {
  const gap = 8
  const label = 16
  const cellWide = Math.ceil(STAGE * scale) * poses.length + gap * 2
  const cellHigh = label + Math.ceil(engine.HEIGHT * scale) + gap * 2
  const lines = Math.ceil(avatars.length / columns)
  const [wide, high] = [cellWide * columns, cellHigh * lines]
  const sheet = canvas(wide * THEMES.length, high, THEMES[0].page)
  THEMES.forEach(({ page, ink, dim }, side) => {
    sheet.fill(side * wide, 0, wide, high, page)
    avatars.forEach(({ id }, i) => {
      const [x, y] = [side * wide + (i % columns) * cellWide + gap, Math.floor(i / columns) * cellHigh + gap]
      sheet.text(id, x, y, ink)
      poses.forEach((pose, j) => {
        const left = x + j * Math.ceil(STAGE * scale)
        if (j > 0) sheet.text(pose.name, left + 8, y, dim)
        sheet.parts(poseParts(id, pose, outfit), left, y + label, scale)
      })
    })
  })
  return sheet.png()
}
