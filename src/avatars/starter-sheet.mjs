import { encodePng, parseHexColor } from '../png.mjs'

/** Text pictures side by side and under each other as a PNG, each character `dot` pixels wide. All of them have the same size. */
export function drawSheet(rows, colors, dot = 2) {
  const [wide, high] = [rows[0][0][0].length * dot, rows[0][0].length * dot]
  const width = Math.max(...rows.map(frames => frames.length)) * wide
  const rgba = new Uint8Array(width * high * rows.length * 4)
  rows.forEach((frames, row) =>
    frames.forEach((art, column) => {
      for (let y = 0; y < high; y++) {
        for (let x = 0; x < wide; x++) {
          const color = colors[art[Math.floor(y / dot)][Math.floor(x / dot)]]
          if (color) rgba.set(parseHexColor(color), ((row * high + y) * width + column * wide + x) * 4)
        }
      }
    }),
  )
  return encodePng(width, high * rows.length, rgba)
}

const NONE = '............'
const GHOST = ['...wwwwww...', '..wwwwwwww..', '.wwwwwwwwww.', '.wwkwwwwkww.', '.wwkwwwwkww.', '.wpwwwwwwpw.', '.wwwwkkwwww.']
const SHUT = [...GHOST.slice(0, 3), '.wwwwwwwwww.', '.wkkwwwwkkw.', ...GHOST.slice(5)]
const HEMS = [['.wwwwwwwwww.', '.ww.www.www.', '.w...w...w..'], ['.wwwwwwwwww.', '.www.www.ww.', '..w...w...w.']]
const up = (face, hem) => [NONE, ...face, ...HEMS[hem], NONE]
const down = (face, hem) => [NONE, NONE, ...face, ...HEMS[hem]]
const typing = hand => up(GHOST, hand).map((line, y) => (y === 6 + hand ? `${line.slice(0, 10)}ww` : y === 7 - hand ? `ww${line.slice(2)}` : line))

/** The little ghost that `sprite new --sheet` starts with: a row for idle and one for code. */
export const starterSheet = () => drawSheet([[up(GHOST, 0), up(GHOST, 1), down(GHOST, 0), down(SHUT, 1)], [typing(0), typing(1), typing(0), typing(1)]], { w: '#9fb6f5', k: '#1f2a4d', p: '#f29bb5' })
