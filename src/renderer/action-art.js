/**
 * The pixel art that turns an engine scene into one action. Everything is in the engine's own small pixels, with x = 0 at the
 * left of Clawd's space and y = 48 at the message box; `t` is in tenths of a second since the action began.
 *
 * `glass` replaces what his screen shows, drawn in a 32 by 24 box in the middle of it. `over` goes on top of the engine's own
 * screen. `perch` stands on top of the monitor, its middle at x = 0 and its foot at y = 0.
 */
const CLAY = '#d97757'
const HAND = '#bf5f3e'
const INK = '#1f1e1d'
const PAPER = '#f4f1ea'
const LINE = '#9aa8a0'
const GREEN = '#2f8560'
const MINT = '#8fd0b1'
const GOLD = '#f2bd4b'
const RED = '#c8323c'
const BLUE = '#6aabf1'
const PALE = '#c9d6ce'
const GRAY = '#7f958a'
const SLATE = '#26343c'
const PURPLE = '#a89af0'
const BLACK = '#0c0c0c'

const INKS = { c: CLAY, h: HAND, k: INK, w: PAPER, l: LINE, g: GREEN, m: MINT, o: GOLD, r: RED, b: BLUE, p: PALE, y: GRAY, v: PURPLE, e: '#e0676f', s: '#f0d9b5', d: SLATE }

const FLOOR = 48
/** Room over the engine's own 48 pixels, for what stands on the monitor. */
export const HEADROOM = 26
const half = n => Math.round(n * 2) / 2
const clamp01 = n => Math.max(0, Math.min(1, n))
const along = (t, from, to) => clamp01((t - from) / (to - from))
export const ease = (t, from, to) => (1 - Math.cos(along(t, from, to) * Math.PI)) / 2
const mix = (a, b, p) => a + (b - a) * p

/** Collects flat rectangles like the engine's parts, moved by an offset and cut to a window. */
export class Pen {
  constructor() {
    this.parts = []
    this.dx = 0
    this.dy = 0
    this.window = [-Infinity, -HEADROOM, Infinity, FLOOR]
  }

  r(x, y, w, h, color) {
    const [left, top, right, bottom] = this.window
    const x1 = Math.max(left, half(x + this.dx))
    const y1 = Math.max(top, half(y + this.dy))
    const x2 = Math.min(right, half(x + w + this.dx))
    const y2 = Math.min(bottom, half(y + h + this.dy))
    if (x2 > x1 && y2 > y1) this.parts.push([x1, y1, x2 - x1, y2 - y1, color])
  }

  /** A picture spelled out in rows, one letter of INKS per pixel. */
  art(x, y, rows, flip = false) {
    rows.forEach((row, j) => {
      const line = flip ? [...row].reverse().join('') : row
      for (const run of line.matchAll(/([^.])\1*/g)) this.r(x + run.index, y + j, run[0].length, 1, INKS[run[1]])
    })
  }

  at(dx, dy, draw) {
    this.dx += dx
    this.dy += dy
    draw()
    this.dx -= dx
    this.dy -= dy
  }

  within(x1, y1, x2, y2, draw) {
    const outer = this.window
    this.window = [
      Math.max(outer[0], x1 + this.dx),
      Math.max(outer[1], y1 + this.dy),
      Math.min(outer[2], x2 + this.dx),
      Math.min(outer[3], y2 + this.dy),
    ]
    draw()
    this.window = outer
  }

  /** A line in steps, as pixel art has it. */
  line(x1, y1, x2, y2, thick, color) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
    if (x1 === x2 || y1 === y2) return this.r(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) + thick, Math.abs(y2 - y1) + thick, color)
    for (let i = 0; i <= n; i++) this.r(Math.round(mix(x1, x2, i / n)), Math.round(mix(y1, y2, i / n)), thick, thick, color)
  }
}

const TICK = ['......g', '.....gg', 'g...gg.', 'gg.gg..', '.ggg...', '..g....']
const TICK_BRIGHT = TICK.map(row => row.replaceAll('g', 'm'))
const PENCIL = ['......ee.', '.....yeee', '....ooye.', '...ooooo.', '..ooooo..', '.soooo...', '.ssoo....', 'kks......', 'k........']
const CURSOR = ['w........', 'ww.......', 'wkw......', 'wkkw.....', 'wkkkw....', 'wkkkkw...', 'wkkkkkw..', 'wkkkkkkw.', 'wkkkkwwww', 'wkwkkw...', 'ww.wkkw..', '....www..']
const GLASS_RING = ['...kkkkk...', '..kbbbbbk..', '.kbbbbbbbk.', 'kbbbbbbbbbk', 'kbbbbbbbbbk', 'kbbbbbbbbbk', 'kbbbbbbbbbk', 'kbbbbbbbbbk', '.kbbbbbbbk.', '..kbbbbbk..', '...kkkkk...']
const FLASK = ['....wwwwww...', '.....pwwp....', '.....pwwp....', '.....pwwp....', '....pwwwwp...', '...pwwwwwwp..', '..pggggggggp.', '.pggggggggggp', '.pggggggggggp', '.pppppppppppp']
const QUESTION = ['.cccccc.', 'cccccccc', 'cc....cc', '......cc', '....cccc', '...ccc..', '...cc...', '........', '...cc...', '...cc...']
const BRUSH = ['........hh', '.......hh.', '......hh..', '.....hh...', '...yyh....', '..yyy.....', '.ooy......', 'ooo.......', 'oo........']
const PADLOCK = ['....pppp....', '...pppppp...', '..pp....pp..', '..pp....pp..', '..pp....pp..', 'oooooooooooo', 'oooooooooooo', 'oooookkooooo', 'oooookkooooo', 'oooookkooooo', 'oooooooooooo', 'oooooooooooo']
const KEY = ['.........www.', '........wwwww', 'wwwwwwwwww.ww', 'wwwwwwwwww.ww', 'w.w.....wwwww', 'w.w......www.']
const RING = ['..ggggg..', '.ggggggg.', 'gg.....gg', 'gg.....gg', 'gg..g..gg', 'gg.....gg', 'gg.....gg', '.ggggggg.', '..ggggg..']

/** Where the engine's editor is typing just then, so the pencil can follow it. Mirrors `code` in the engine's scenes.ts. */
function editPoint([x, y, w, h], t) {
  const edits = Math.floor((h - 1) / 4) - 2
  const round = Math.floor(t / 56)
  const p = t % 56
  const i = round + 1
  const indent = [0, 3, 3, 6, 6, 3, 0, 3][i % 8]
  const length = (w - 5 - indent) * [0.6, 0.8, 0.5, 0.75, 0.9, 0.6, 0.4, 0.8][i % 8]
  const reach = p < 23 ? length * (1 - along(p, 16, 23)) : Math.min(length * 1.1, (p - 23) * 1.2)
  return [x + 2 + indent + reach, y + 3 + (1 + (round % edits)) * 4]
}

function chip(pen, x, y, color, isPlus) {
  pen.r(x + 1, y, 7, 9, color)
  pen.r(x, y + 1, 9, 7, color)
  pen.r(x + 2, y + 4, 5, 1, PAPER)
  if (isPlus) pen.r(x + 4, y + 2, 1, 5, PAPER)
}

const node = (pen, x, y, color, back) => {
  pen.r(x + 1, y, 5, 7, color)
  pen.r(x, y + 1, 7, 5, color)
  pen.r(x + 2, y + 2, 3, 3, back)
}

/** The cards in `thread` trade places two at a time; six trades bring them back. */
function cardOrder(trades) {
  const order = [0, 1, 2]
  for (let i = 0; i < trades % 6; i++) {
    const at = i % 2
    ;[order[at], order[at + 1]] = [order[at + 1], order[at]]
  }
  return order
}

/** `still` is the moment that says it all, for when nothing may move. */
export const ART = {
  plan: { still: 90 },
  done: { still: 6 },
  edit: {
    still: 38,
    over(pen, glass, t) {
      const [x, y] = editPoint(glass, t)
      pen.art(x + 1, y - 8 + (t % 4 < 2 ? 0 : 1), PENCIL)
    },
  },
  write: {
    still: 44,
    back: SLATE,
    glass(pen, t) {
      const p = t % 80
      const gone = 26 * ease(p, 72, 80)
      const comes = -26 * (1 - ease(p, 0, 7))
      pen.at(0, gone + comes, () => {
        pen.r(3, 1, 15, 22, PAPER)
        pen.r(18, 6, 5, 17, PAPER)
        pen.r(18, 1, 1, 5, LINE)
        pen.r(18, 5, 5, 1, LINE)
        for (let k = 1; k < 5; k++) pen.r(18, 1 + k, k, 1, PALE)
        const lines = [10, 15, 12, 16, 9]
        lines.forEach((long, i) => pen.r(5, 4 + i * 4, long * along(p, 8 + i * 11, 17 + i * 11), 2, i === 0 ? CLAY : GRAY))
        const row = Math.min(4, Math.floor(Math.max(0, p - 8) / 11))
        const reach = lines[row] * along(p, 8 + row * 11, 17 + row * 11)
        if (p < 64) pen.art(5 + reach, -3 + row * 4, PENCIL)
      })
      chip(pen, 23, 14, GREEN, true)
    },
  },
  test: {
    still: 46,
    back: BLACK,
    glass(pen, t) {
      const p = t % 64
      for (let i = 0; i < 3; i++) {
        const isDone = p >= 12 + i * 13
        const y = 1 + i * 8
        if (isDone) pen.art(2, y, TICK_BRIGHT)
        else pen.r(4, y + 2, p >= i * 13 && p % 4 < 2 ? 4 : 2, 2, GOLD)
        pen.r(12, y + 2, [17, 12, 15][i], 2, isDone ? GREEN : '#4a5450')
      }
    },
    perch(pen, t) {
      pen.art(-7, -10, FLASK)
      for (const [x, from] of [[-2, 0], [1, 6], [-1, 12]]) {
        const u = (t + from) % 18
        pen.r(x, -11 - u * 0.5, u > 9 ? 1 : 2, u > 9 ? 1 : 2, GREEN)
      }
      pen.r(-4 + (Math.floor(t / 4) % 3) * 3, -3, 1, 1, MINT)
    },
  },
  build: {
    still: 56,
    back: SLATE,
    glass(pen, t) {
      const p = t % 84
      const colors = [CLAY, GOLD, BLUE, MINT]
      for (let i = 0; i < 9; i++) {
        const [col, row] = [i % 3, Math.floor(i / 3)]
        const falls = along(p, i * 8, i * 8 + 6) ** 2
        if (p < i * 8) break
        const [x, y] = [1 + col * 10, mix(-8, 13 - row * 6, falls)]
        pen.r(x, y, 9, 5, colors[(i + row) % 4])
        pen.r(x + 1, y, 2, 1, PAPER)
        pen.r(x + 6, y, 2, 1, PAPER)
      }
      pen.r(1, 20, 30, 3, INK)
      pen.r(1, 20, 30 * along(p, 0, 74), 3, p > 74 ? MINT : GREEN)
    },
  },
  install: {
    still: 30,
    back: BLACK,
    glass(pen, t) {
      const p = t % 60
      const y = 2 * Math.abs(Math.sin(t * 0.35))
      pen.r(13, y, 6, 7, MINT)
      for (let k = 0; k < 6; k++) pen.r(10 + k, 7 + y + k, 12 - k * 2, 1, MINT)
      pen.r(4, 19, 24, 4, '#3a4742')
      pen.r(4, 19, 24 * along(p, 4, 50), 4, GOLD)
    },
    perch(pen, t) {
      const p = t % 60
      const drop = p < 8 ? -30 * (1 - (p / 8) ** 2) : -3 * Math.sin(Math.PI * along(p, 8, 13))
      pen.at(0, drop + 16 * ease(p, 50, 58), () => {
        pen.r(-9, -14, 18, 14, '#c49a66')
        pen.r(-9, -14, 18, 3, '#a5784a')
        pen.r(-2, -14, 4, 7, PAPER)
        pen.r(-7, -4, 5, 1, '#8f6a41')
        pen.r(-7, -2, 3, 1, '#8f6a41')
      })
    },
  },
  git: {
    still: 58,
    back: INK,
    glass(pen, t) {
      const step = 9
      const far = t * 0.55
      const first = Math.floor(far / step) - 1
      pen.r(-4, 17, 40, 2, MINT)
      for (let i = first; i < first + 8; i++) {
        const x = i * step - far + 4
        const place = ((i % 4) + 4) % 4
        if (place === 0) pen.line(x + 3, 17, x + step, 5, 2, GOLD)
        if (place === 1) pen.r(x, 5, step + 4, 2, GOLD)
        if (place === 2) pen.line(x + 3, 5, x + step, 17, 2, GOLD)
      }
      for (let i = first; i < first + 8; i++) {
        const x = i * step - far + 4
        const place = ((i % 4) + 4) % 4
        if (place === 1 || place === 2) node(pen, x, 2.5, GOLD, INK)
        else node(pen, x, 14.5, MINT, INK)
      }
    },
  },
  search: {
    still: 12,
    over(pen, [x, y, w, h], t) {
      const cx = x + w / 2 - 7 + Math.sin(t * 0.13) * (w / 2 - 8)
      const cy = y + h / 2 - 7 + Math.sin(t * 0.21) * (h / 2 - 7)
      pen.at(Math.round(cx), Math.round(cy), () => {
        for (let k = 0; k < 5; k++) pen.r(8 + k, 8 + k, 3, 3, HAND)
        pen.art(0, 0, GLASS_RING)
        pen.r(2, 3, 5, 2, PAPER)
        pen.r(2, 6, 7, 2, INK)
      })
    },
  },
  skill: {
    still: 10,
    back: '#4b3b63',
    glass(pen, t) {
      const p = t % 40
      pen.r(1, 4, 30, 18, CLAY)
      pen.r(2, 3, 13.5, 17, PAPER)
      pen.r(16.5, 3, 13.5, 17, PAPER)
      pen.r(15.5, 3, 1, 18, HAND)
      for (let i = 0; i < 4; i++) {
        pen.r(4, 6 + i * 3.5, [9, 8, 9, 5][i], 1, GRAY)
        pen.r(19, 6 + i * 3.5, [9, 6, 8, 9][i], 1, i === 0 ? CLAY : GRAY)
      }
      if (p > 26) {
        const turn = Math.cos(ease(p, 26, 40) * Math.PI) * 14
        pen.r(turn > 0 ? 16 : 16 + turn, 1, Math.abs(turn), 18, PALE)
        pen.r(turn > 0 ? 15 + turn : 16 + turn, 1, 1, 18, GOLD)
      }
    },
    perch(pen, t) {
      for (const [x, y, from] of [[-9, -9, 0], [0, -13, 8], [9, -8, 16]]) {
        const u = (t + from) % 24
        if (u > 14) continue
        const big = u > 3 && u < 11
        pen.r(x, y - (big ? 2 : 1), 1, big ? 5 : 3, GOLD)
        pen.r(x - (big ? 2 : 1), y, big ? 5 : 3, 1, GOLD)
      }
    },
  },
  todo: {
    still: 40,
    back: '#4a6b86',
    glass(pen, t) {
      const p = t % 66
      pen.r(4, 1, 24, 23, HAND)
      pen.r(5, 3, 22, 21, PAPER)
      pen.r(11, 0, 10, 4, GRAY)
      for (let i = 0; i < 3; i++) {
        const y = 6 + i * 6
        const isDone = p > 10 + i * 15
        pen.r(7, y, 5, 5, INK)
        pen.r(8, y + 1, 3, 3, PAPER)
        pen.r(15, y + 1.5, [10, 7, 9][i], 2, isDone ? PALE : GRAY)
        if (isDone) pen.art(7, y - 2, TICK)
      }
    },
  },
  browser: {
    still: 34,
    back: PAPER,
    bleed: true,
    glass(pen, t, w, h) {
      const p = t % 70
      const isIn = p > 34
      pen.r(0, 0, w, 6, GRAY)
      pen.r(2, 2, 2, 2, RED)
      pen.r(5, 2, 2, 2, GOLD)
      pen.r(8, 2, 2, 2, GREEN)
      pen.r(12, 1.5, w - 14, 3, PAPER)
      pen.r(2, 8, 9, 13, isIn ? GOLD : BLUE)
      pen.r(13, 8, w - 16, 2, LINE)
      pen.r(13, 12, 14, 6, isIn && p < 40 ? HAND : CLAY)
      pen.r(15, 14.5, 10, 1, PAPER)
      pen.r(13, 20, w - 19, 2, LINE)
      const stops = [[0, w - 10, h - 9], [16, 19, 14], [40, 19, 14], [54, 6, 12], [70, w - 10, h - 9]]
      const n = Math.max(1, stops.findIndex(([at]) => p < at))
      const [a, b] = [stops[n - 1], stops[n]]
      const go = ease(p, a[0], b[0])
      const press = p > 30 && p < 36 ? 1 : 0
      if (p > 33 && p < 40) {
        const far = (p - 33) * 1.2 + 3
        for (const [dx, dy] of [[-1, 0], [0, -1], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8]]) pen.r(19 + dx * far, 14 + dy * far, 1.5, 1.5, INK)
      }
      pen.art(mix(a[1], b[1], go) + press, mix(a[2], b[2], go) + press, CURSOR)
    },
  },
  image: {
    still: 52,
    back: '#5d4634',
    glass(pen, t) {
      const p = t % 90
      const painted = 20 * along(p, 4, 64)
      pen.r(0, 0, 32, 24, GOLD)
      pen.r(2, 2, 28, 20, PAPER)
      const strip = (from, row) => pen.within(2, 2 + from, 30, 2 + from + row, () => {
        pen.r(2, 2, 28, 20, BLUE)
        pen.r(21, 4, 6, 4, GOLD)
        pen.r(22, 3, 4, 6, GOLD)
        for (let k = 0; k < 13; k++) pen.r(11 - k, 7 + k, 1 + k * 2, 1, k < 3 ? PAPER : GREEN)
        for (let k = 0; k < 9; k++) pen.r(23 - k, 12 + k, 1 + k * 2, 1, MINT)
        pen.r(2, 19, 28, 3, '#3f70b8')
      })
      strip(0, Math.floor(painted / 4) * 4)
      const row = Math.floor(painted / 4)
      const swipe = (painted / 4) % 1
      const x = row % 2 ? 28 - swipe * 28 : swipe * 28
      if (painted < 20) {
        pen.within(row % 2 ? 2 + x : 2, 0, row % 2 ? 30 : 2 + x, 24, () => strip(row * 4, 4))
        pen.art(1 + x, row * 4 - 5, BRUSH)
      }
    },
  },
  message: {
    still: 40,
    back: '#2c4a6e',
    glass(pen, t) {
      const p = t % 70
      const shut = along(p, 24, 32)
      pen.at(0, -28 * ease(p, 58, 70) + 26 * (1 - ease(p, 0, 7)), () => {
        if (shut < 1) for (let k = 0; k < 9 * (1 - shut); k++) pen.r(4 + k * 1.4, 8 - k, 24 - k * 2.8, 1, LINE)
        pen.at(0, -9 * (1 - ease(p, 12, 23)), () => {
          pen.r(7, 6, 18, 12, PAPER)
          for (let i = 0; i < 3; i++) pen.r(9, 8 + i * 3, [12, 14, 9][i], 1, i ? LINE : CLAY)
        })
        pen.r(4, 8, 24, 15, PAPER)
        pen.r(4, 22, 24, 1, LINE)
        for (let k = 0; k < 8; k++) {
          pen.r(4 + k, 22 - k, 1.5, 1, LINE)
          pen.r(26.5 - k, 22 - k, 1.5, 1, LINE)
        }
        if (shut > 0) {
          for (let k = 0; k < 10 * shut; k++) pen.r(4 + k * 1.2, 8 + k, 24 - k * 2.4, 1, k > 8 * shut ? LINE : PALE)
          if (shut === 1) pen.art(13, 14, ['.cccc.', 'cccccc', 'cccccc', '.cccc.'])
        }
      })
    },
  },
  delegate: {
    still: 26,
    back: SLATE,
    /** A new helper comes up on the monitor with its laptop; it is drawn by actions.js, as its avatar. */
    hasHelper: true,
    glass(pen, t) {
      const p = t % 50
      pen.at(0, 26 * (1 - ease(p, 0, 7)) - 30 * ease(p, 14, 24), () => {
        pen.r(3, 5, 26, 14, GOLD)
        pen.r(1, 8, 30, 8, GOLD)
        pen.r(6, 8, 13, 2, HAND)
        pen.r(6, 12, 9, 2, HAND)
        chip(pen, 19, 8, GREEN, true)
      })
      if (p > 24) for (let i = 0; i < 3; i++) {
        const u = (p - 24 + i * 5) % 15
        for (let k = 0; k < 4; k++) pen.r(15 - k * 2, 18 - u * 1.5 + k, 2 + k * 4, 1, MINT)
      }
    },
  },
  wait: {
    still: 26,
    /** With nobody to show on his screen there are only the dots. */
    alone(pen, t) {
      for (let i = 0; i < 3; i++) pen.r(7 + i * 7, 11 - (Math.floor(t / 4) % 4 === i ? 2 : 0), 4, 4, Math.floor(t / 4) % 4 === i ? GOLD : GRAY)
    },
    back: INK,
    perch(pen, t) {
      const p = t % 64
      if (p > 59) {
        pen.r(-9, -14, 3, 13, HAND)
        pen.r(6, -14, 3, 13, HAND)
        pen.r(-6, -13, 5, 11, PALE)
        pen.r(1, -13, 5, 11, PALE)
        pen.r(-1, -9, 2, 3, PALE)
        pen.r(-6, -7, 5, 5, GOLD)
        return
      }
      const gone = p / 59
      pen.r(-7, -19, 14, 3, HAND)
      pen.r(-7, -3, 14, 3, HAND)
      const wide = [10, 10, 8, 6, 3]
      wide.forEach((w, i) => {
        pen.r(-w / 2, -16 + i, w, 1.5, PALE)
        pen.r(-w / 2, -4 - i, w, 1.5, PALE)
        if (i >= gone * 5) pen.r(-w / 2 + 1, -16 + i, w - 2, 1, GOLD)
        if (i < gone * 5) pen.r(-w / 2 + 1, -4 - i, w - 2, 1, GOLD)
      })
      pen.r(-1, -11.5, 2, 4, PALE)
      pen.r(-0.5, -12 + (t % 2), 1, 8 - (t % 2), GOLD)
    },
  },
  thread: {
    still: 7,
    back: SLATE,
    glass(pen, t) {
      const trade = Math.floor(t / 16)
      const go = ease(t % 16, 3, 13)
      const [before, after] = [cardOrder(trade), cardOrder(trade + 1)]
      const moving = trade % 6 % 2
      const drawn = [0, 1, 2].sort((a, b) => (after.indexOf(b) < before.indexOf(b)) - (after.indexOf(a) < before.indexOf(a))).reverse()
      for (const card of drawn) {
        const isLifted = card === before[moving + 1]
        const y = 1 + mix(before.indexOf(card), after.indexOf(card), go) * 8
        const x = 1 + (isLifted ? 5 * Math.sin(go * Math.PI) : 0)
        pen.r(x, y, 27, 7, isLifted ? PAPER : PALE)
        pen.r(x, y, 4, 7, [CLAY, BLUE, GOLD][card])
        pen.r(x + 6, y + 1.5, [15, 11, 17][card], 1.5, INK)
        pen.r(x + 6, y + 4.5, [9, 14, 7][card], 1, GRAY)
      }
    },
  },
  handoff: {
    still: 17,
    back: '#33443c',
    glass(pen, t) {
      const p = t % 46
      const meet = ease(p, 0, 12)
      const left = mix(-10, 0, meet) - 14 * ease(p, 24, 36)
      const right = mix(42, 32, meet)
      const away = 34 * ease(p, 30, 44)
      const baton = x => {
        pen.r(x, 9, 16, 5, RED)
        pen.r(x + 3, 9, 3, 5, PAPER)
        pen.r(x + 10, 9, 3, 5, PAPER)
        pen.r(x, 9, 16, 1, '#e0676f')
      }
      const taken = p > 20
      baton(taken ? right - 24 + away : left + 6)
      pen.r(left - 4, 8, 9, 8, CLAY)
      pen.r(left + 4, 7, 5, 4, CLAY)
      pen.r(left + 4, 12, 5, 4, HAND)
      pen.r(right - 5 + away, 8, 14, 8, BLUE)
      pen.r(right - 10 + away, 7, 5, 4, BLUE)
      pen.r(right - 10 + away, 12, 5, 4, '#3f70b8')
      if (p > 14 && p < 26) for (const [x, y] of [[11, 3], [16, 1], [21, 3]]) pen.r(x, y, 1.5, 3, GOLD)
    },
  },
  schedule: {
    still: 36,
    back: '#4a6b86',
    glass(pen, t) {
      pen.r(1, 2, 24, 21, PAPER)
      pen.r(1, 2, 24, 6, RED)
      pen.r(6, 0, 2, 4, PALE)
      pen.r(18, 0, 2, 4, PALE)
      const day = Math.floor(t / 12) % 10
      for (let i = 0; i < 12; i++) {
        const [x, y] = [3 + (i % 4) * 5.5, 10 + Math.floor(i / 4) * 4.5]
        if (i === day) pen.r(x - 1, y - 1, 5, 5, GOLD)
        pen.r(x, y, 3, 3, i < day ? PALE : i === day ? CLAY : LINE)
      }
      pen.at(18, 10, () => {
        pen.r(3, 0, 8, 14, INK)
        pen.r(0, 3, 14, 8, INK)
        pen.r(1, 1, 12, 12, INK)
        pen.r(3, 1, 8, 12, PAPER)
        pen.r(1, 3, 12, 8, PAPER)
        pen.r(2, 2, 10, 10, PAPER)
        const turn = (t / 12) * Math.PI * 2
        pen.line(6, 6, 6 + Math.sin(turn) * 5, 6 - Math.cos(turn) * 5, 2, INK)
        pen.line(6, 6, 6 + Math.sin(turn / 12) * 3, 6 - Math.cos(turn / 12) * 3, 2, RED)
      })
    },
  },
  preview: {
    still: 40,
    back: PAPER,
    bleed: true,
    glass(pen, t, w, h) {
      const p = t % 80
      pen.r(0, 0, w, 4, GRAY)
      pen.r(w - 4, 1, 2, 2, CLAY)
      pen.r(3, 6, 1, h - 9, LINE)
      pen.r(3, h - 3, w - 6, 1, LINE)
      const shut = 1 - ease(p, 72, 80)
      ;[7, 12, 9, 15].forEach((high, i) => {
        const tall = high * ease(p, 3 + i * 5, 14 + i * 5) * shut
        pen.r(6 + i * 6.5, h - 3 - tall, 5, tall, [BLUE, CLAY, GOLD, GREEN][i])
      })
    },
  },
  pr: {
    still: 38,
    back: INK,
    glass(pen, t) {
      const p = t % 64
      const isMerged = p > 40
      const [main, mine] = [MINT, isMerged ? PURPLE : GOLD]
      pen.r(5.5, 4, 2, 16, main)
      pen.r(24, 7, 2, 12, mine)
      pen.r(14, 3, 9, 2, mine)
      pen.r(22, 4, 3, 2, mine)
      pen.r(24, 5, 2, 3, mine)
      for (let k = 0; k < 5; k++) pen.r(11 + k, 3.5 - k, 1, 1 + k * 2, mine)
      node(pen, 3, 0.5, isMerged ? PURPLE : main, isMerged ? PAPER : INK)
      node(pen, 3, 16.5, main, INK)
      node(pen, 21.5, 16.5, mine, INK)
      if (!isMerged) {
        const u = along(p, 8, 38)
        const [x, y] = u < 0.55 ? [23.5, mix(17, 3, u / 0.55)] : [mix(23, 6, (u - 0.55) / 0.45), 2.5]
        pen.r(x, y, 3, 3, PAPER)
      } else if (p < 48) {
        const far = 5 + (p - 40) * 0.6
        for (const [dx, dy] of [[1, 0.6], [0.2, 1.1], [1, -0.3]]) pen.r(6 + dx * far, 4 + dy * far, 1.5, 1.5, GOLD)
      }
    },
  },
  issue: {
    still: 40,
    back: '#4b3b63',
    glass(pen, t) {
      const p = t % 70
      pen.r(1, 3, 30, 18, PAPER)
      pen.r(12.5, 1.5, 3, 3, '#4b3b63')
      pen.r(12.5, 19.5, 3, 3, '#4b3b63')
      for (let i = 0; i < 4; i++) pen.r(13.5, 6 + i * 3.5, 1, 2, LINE)
      const pulse = Math.floor(t / 6) % 3 === 0
      pen.art(2.5, 7.5, RING)
      pen.r(pulse ? 5.5 : 6, pulse ? 10.5 : 11, pulse ? 3 : 2, pulse ? 3 : 2, GREEN)
      ;[11, 13, 8].forEach((long, i) => pen.r(17, 7 + i * 4, long * along(p, 4 + i * 14, 16 + i * 14), 2, i ? GRAY : CLAY))
    },
  },
  checkpoint: {
    still: 40,
    back: SLATE,
    glass(pen, t) {
      const p = t % 60
      pen.r(5, 1, 20, 22, BLUE)
      pen.r(25, 3, 2, 20, BLUE)
      pen.r(10, 1, 12, 8, PALE)
      pen.r(17, 2, 3, 6, '#3f70b8')
      pen.r(8, 12, 16, 11, PAPER)
      if (p < 34) {
        pen.r(10, 16, 12, 3, LINE)
        pen.r(10, 16, 12 * along(p, 4, 32), 3, GREEN)
      } else pen.art(12.5, 14.5 - 2 * Math.sin(Math.PI * along(p, 34, 40)), TICK)
    },
    perch(pen, t) {
      const up = ease(t % 60, 26, 36) * (1 - ease(t % 60, 54, 60))
      pen.r(-7, -19, 2, 19, PALE)
      pen.r(-8, -20, 4, 2, GOLD)
      for (let i = 0; i < 12; i++) pen.r(-5 + i, mix(-9, -18, up) + Math.round(Math.sin(t * 0.5 - i * 0.6)) * (i > 2 ? 1 : 0), 1, 8, i > 9 ? '#b85f43' : CLAY)
    },
  },
  error: {
    still: 12,
    perch(pen, t) {
      const hop = t % 20 < 6 ? -2 * Math.abs(Math.sin((t % 20) * 0.52)) : 0
      pen.at(0, hop, () => {
        for (let k = 0; k < 8; k++) pen.r(-1.5 - k, -17 + k * 2, 3 + k * 2, 2, GOLD)
        pen.r(-1.5, -12, 3, 6, INK)
        pen.r(-1.5, -4.5, 3, 2.5, INK)
      })
    },
  },
  question: {
    still: 20,
    back: '#33443c',
    glass(pen, t) {
      const now = Math.floor(t / 14) % 3
      for (let i = 0; i < 3; i++) {
        const y = 1 + i * 8
        pen.r(1, y, 30, 6, i === now ? GOLD : '#4d5f57')
        pen.r(3, y + 1.5, 3, 3, i === now ? CLAY : LINE)
        pen.r(8, y + 2, [18, 13, 16][i], 2, i === now ? INK : LINE)
      }
    },
    perch(pen, t) {
      pen.at(0, -1 + Math.round(Math.sin(t * 0.25)), () => {
        pen.r(-10, -21, 20, 16, LINE)
        pen.r(-11, -20, 22, 14, LINE)
        pen.r(-9, -20, 18, 14, PAPER)
        pen.r(-10, -19, 20, 12, PAPER)
        for (let k = 0; k < 4; k++) pen.r(-8, -6 + k, 5 - k, 1, k === 3 ? LINE : PAPER)
        pen.art(-4, -18, QUESTION)
      })
    },
  },
  secret: {
    still: 18,
    back: INK,
    glass(pen, t) {
      const p = t % 50
      const reach = ease(p, 2, 12) * (1 - ease(p, 28, 40))
      const rattle = p > 14 && p < 26 ? [0, 0.5, 0, -0.5][Math.floor(t) % 4] : 0
      pen.art(2 + rattle, 2, PADLOCK)
      pen.art(mix(24, 17, reach), 8 + rattle, KEY)
      for (let i = 0; i < 5; i++) pen.r(5 + i * 5, 19, 3, 3, p > 8 + i * 6 ? GOLD : '#3a4742')
    },
  },
}

const FLAME = ['#8f1020', '#d42a33', '#f2782e', '#ffd84a']
/** Fire around his feet. It rises as the action begins. */
export function drawFlames(pen, t) {
  const up = ease(t, 2, 12)
  for (let i = 0; i < 11; i++) {
    const x = 4 + i * 5 + (i % 3)
    const tall = (6 + 3 * Math.sin(i * 2.4 + t * 0.55) + 2 * Math.sin(i * 5.1 - t * 0.9)) * up
    FLAME.forEach((color, k) => {
      const high = tall * (1 - k * 0.26)
      if (high > 0.5) pen.r(x + k * 0.5, FLOOR - high, 3 - k * 0.5, high, color)
    })
  }
}

/** What a helper is doing, 9 by 9, over its little laptop. */
export const ICONS = {
  refused: ['r.......r', 'rr.....rr', 'rrrrrrrrr', '.rrrrrrr.', '.rorrror.', '.roorroo.', '.rrrrrrr.', '..rkkkr..', '...rrr...'],
  think: ['.........', '..wwwww..', '.wwwwwww.', 'wwkwkwkww', 'wwwwwwwww', '.wwwwwww.', '..www....', '.........', 'ww.......'],
  plan: ['bbbbbbbbb', 'bbbbwbbbb', 'bbbwbwbbb', 'bbwbbbwbb', 'bwwwwwwwb', 'bbwbbbwbb', 'bbwbwbwbb', 'bbwwwwwbb', 'bbbbbbbbb'],
  todo: ['wwwwwwwww', 'wwwwwwwgw', 'wwwwwwggw', 'wgwwwggww', 'wggwggwww', 'wwgggwwww', 'wwwgwwwww', 'wwwwwwwww', 'lllllllll'],
  compact: ['rrrrrrrrr', '.........', '...www...', '..wwwww..', '.wwwwwww.', '..wwwww..', '...www...', '.........', 'rrrrrrrrr'],
  skill: ['.........', 'ccccccccc', 'cwwwcwwwc', 'cllwcwllc', 'cwwwcwwwc', 'cllwcwllc', 'cwwwcwwwc', 'ccccccccc', '....c....'],
  read: ['.wwwwww..', '.wwwwwww.', '.wllllww.', '.wwwwwww.', '.woooooo.', '.wwwwwww.', '.wlllllw.', '.wwwwwww.', '.wwwwwww.'],
  search: ['..kkkk...', '.kbbbbk..', 'kbwbbbbk.', 'kbbbbbbk.', 'kbbbbbbk.', '.kbbbbk..', '..kkkkhh.', '......hhh', '.......hh'],
  edit: ['......ee.', '.....yeee', '....ooye.', '...ooooo.', '..ooooo..', '.soooo...', '.ssoo....', 'kks......', 'k........'],
  write: ['wwwwww...', 'wllllww..', 'wwwwwww..', 'wlllllw..', 'wwwwggggg', 'wlllggwgg', 'wwwwgwwwg', 'wwwwggwgg', '....ggggg'],
  command: ['kkkkkkkkk', 'kmkkkkkkk', 'kkmkkkkkk', 'kkkmkkkkk', 'kkkkmkkkk', 'kkkmkkkkk', 'kkmkkkkkk', 'kmkkmmmmk', 'kkkkkkkkk'],
  test: ['..wwwww..', '...pwp...', '...pwp...', '...pwp...', '..pwwwp..', '..pgggp..', '.pgggggp.', '.pgggggp.', '.ppppppp.'],
  build: ['.........', '...cccc..', '...cccc..', '.........', 'oooo.bbbb', 'oooo.bbbb', '.........', 'mmmm.cccc', 'mmmm.cccc'],
  install: ['.........', 'hhhhhhhhh', 'sssswssss', 'sssswssss', 'sssssssss', 'sssssssss', 'shhhsssss', 'sssssssss', '.........'],
  git: ['.......oo', '.......oo', '.mm...oo.', '.mm..oo..', '.mm.oo...', '.mmmo....', '.mm......', '.mm......', '.mm......'],
  web: ['..bbbbb..', '.bbbmbbb.', 'bbmmmmbbb', 'bmmmmbbmb', 'bbmmbbmmb', 'bbbbbmmmb', 'bbmbbmmbb', '.bmmbbbb.', '..bbbbb..'],
  browser: ['w........', 'ww.......', 'wkw......', 'wkkw.....', 'wkkkw....', 'wkkkkw...', 'wkkwwww..', 'wwkkw....', '..wkkw...'],
  desktop: ['yyyyyyyyy', 'ybbbbbbby', 'yboobbbby', 'yboobbbby', 'ybbbbbbby', 'yyyyyyyyy', '....y....', '..yyyyy..', '.........'],
  image: ['ooooooooo', 'obbbbbbbo', 'obbbbobbo', 'obbbbbbbo', 'obgbbbbbo', 'ogggbmbbo', 'oggggmmbo', 'oggggmmmo', 'ooooooooo'],
  reply: ['.wwwwwww.', 'wwwwwwwww', 'wllllllww', 'wwwwwwwww', 'wllllwwww', 'wwwwwwwww', '.wwwwwww.', '.ww......', '.w.......'],
  message: ['.........', 'lllllllll', 'llwwwwwll', 'wllwwwllw', 'wwllwllww', 'wwwlclwww', 'wwwwwwwww', 'wwwwwwwww', '.........'],
  delegate: ['.........', '..ccccc..', '..ckckc..', '..ccccc..', '..c...c..', '.........', 'ppppppppp', '.........', '.........'],
  wait: ['.hhhhhhh.', '..ooooo..', '..pooop..', '...pop...', '....o....', '...pop...', '..ppopp..', '..ooooo..', '.hhhhhhh.'],
  thread: ['.........', 'cwwwwwwww', 'cwwwwwwww', '.........', 'bwwwwwwww', 'bwwwwwwww', '.........', 'owwwwwwww', 'owwwwwwww'],
  handoff: ['......rr.', '.....rrrr', '....rrrrr', '...wwrr..', '..wwww...', '.rrww....', 'rrrr.....', 'rrr......', '.r.......'],
  schedule: ['..kkkkk..', '.kwwkwwk.', 'kwwwkwwwk', 'kwwwkwwwk', 'kwwwkkkwk', 'kwwwwwwwk', 'kwwwwwwwk', '.kwwwwwk.', '..kkkkk..'],
  preview: ['.......gg', '.......gg', '..cc...gg', '..cc...gg', '..cc.oogg', 'bbcc.oogg', 'bbcc.oogg', 'bbcc.oogg', 'wwwwwwwww'],
  pr: ['mm..o....', 'mm.oooo..', '.m..o..o.', '.m.....o.', '.m.....o.', '.m.....o.', '.m.....o.', 'mm....ooo', 'mm....ooo'],
  issue: ['..ggggg..', '.gg...gg.', 'gg.....gg', 'g.......g', 'g...g...g', 'g.......g', 'gg.....gg', '.gg...gg.', '..ggggg..'],
  checkpoint: ['.pcccc...', '.pccccccc', '.pccccccc', '.pccccccc', '.pccccccc', '.p...cccc', '.p.......', '.p.......', '.p.......'],
  approval: ['.ppppppp.', 'pyyyyyyyp', 'pyyyyyyyp', 'pyyyyyyyp', 'pyyyyyyyp', '.pyyyyyp.', '..pyyyp..', '...pyp...', '....p....'],
  question: ['..oooo...', '.oooooo..', '.oo..oo..', '.....oo..', '....oo...', '...oo....', '.........', '...oo....', '...oo....'],
  secret: ['...ppp...', '..p...p..', '..p...p..', '.ooooooo.', '.ooooooo.', '.oookooo.', '.oookooo.', '.ooooooo.', '.........'],
  error: ['....r....', '...rrr...', '...rrr...', '..rrwrr..', '..rrwrr..', '.rrrwrrr.', '.rrrrrrr.', 'rrrrwrrrr', 'rrrrrrrrr'],
}

/** Which of the engine's three little screens a helper's laptop shows: 0 a terminal, 1 a page, 2 code. */
export const LITTLE_SCREEN = { command: 0, code: 2, read: 1, web: 1, reply: 1, plan: 1, think: 1, team: 0, mouse: 1, shielded: 0, stuck: 0 }

const PLANE = {
  level: ['........ww', '.....wwww.', '..wwwwwww.', 'wwwwwwww..', '..lllllll.', '.....llll.', '........ll'],
  climb: ['ww........', '.wwww.....', '.lwwwwww..', '..lwwwwwww', '..llwwww..', '..llll....', '...ll.....', '...ll.....', '....l.....'],
  dive: ['....w.....', '...ww.....', '...ww.....', '..wwww....', '..wwwwll..', '..wwllllll', '.wwwllll..', '.wwww.....', 'ww........'],
}

/** A paper plane on its way from one spot to another, `p` of the way there. Its nose points where it goes. */
export function drawPlane(pen, { from, to, lift }, p) {
  const spot = q => [mix(from[0], to[0], q), mix(from[1], to[1], q) - lift * Math.sin(q * Math.PI)]
  const [x, y] = spot(p)
  const [x2, y2] = spot(p + 0.05)
  const slope = (y2 - y) / Math.max(0.01, Math.abs(x2 - x))
  const rows = PLANE[slope < -0.6 ? 'climb' : slope > 0.6 ? 'dive' : 'level']
  const flip = to[0] > from[0]
  rows.forEach((row, j) => {
    const line = flip ? [...row].reverse().join('') : row
    const start = line.search(/[^.]/)
    pen.r(x + start - 0.5, y + j - 0.5, line.replace(/^\.+|\.+$/g, '').length + 1, 2, GRAY)
  })
  pen.art(x, y, rows, flip)
}
