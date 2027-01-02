/** Turns text pictures and sprite sheets into the flat rectangles the engine draws. Browser-safe. */

export const BODY_WIDTH = 24
/** How far a plain body reaches below the drawing, so that it always ends where the scene ends it. */
const LONG = 48

/** Merges a grid of colors (null = nothing) into rectangles: along each row first, then down. */
function rectsOf(cols, rows, at) {
  const rects = []
  let above = new Map()
  for (let y = 0; y < rows; y++) {
    const here = new Map()
    for (let x = 0; x < cols; ) {
      const color = at(x, y)
      let end = x + 1
      while (end < cols && at(end, y) === color) end++
      if (color !== null) {
        const key = `${x},${end},${color}`
        const rect = above.get(key) ?? [x, y, end - x, 0, color]
        if (rect[3] === 0) rects.push(rect)
        rect[3]++
        here.set(key, rect)
      }
      x = end
    }
    above = here
  }
  return rects
}

/** Where the body begins in a picture: its first row and column with a body dot. */
export function bodyIn(art, dot) {
  const wide = BODY_WIDTH / dot
  const row = art.findIndex(line => /[#@_]/.test(line))
  return { left: (art[0].length - wide) / 2, top: row === -1 ? art.length : row, wide }
}

/** What is above the head hangs together in pieces, and the ones mostly over its middle would stick out of a hat. */
function crownOf(rows, isMiddle) {
  const wide = rows[0]?.length ?? 0
  const crown = new Set()
  const seen = new Set()
  const isDrawn = (x, y) => x >= 0 && x < wide && y >= 0 && y < rows.length && rows[y][x] !== '.' && rows[y][x] !== '_'
  for (let start = 0; start < wide * rows.length; start++) {
    if (seen.has(start) || !isDrawn(start % wide, Math.floor(start / wide))) continue
    const piece = [start]
    seen.add(start)
    for (const at of piece) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const [x, y] = [(at % wide) + dx, Math.floor(at / wide) + dy]
          if (!isDrawn(x, y) || seen.has(y * wide + x)) continue
          seen.add(y * wide + x)
          piece.push(y * wide + x)
        }
      }
    }
    if (piece.filter(at => isMiddle(at % wide)).length * 2 > piece.length) piece.forEach(at => crown.add(at))
  }
  return crown
}

/**
 * A drawn character over the engine's own body. In `art`: `.` nothing, `#` body, `@` where the eyes go, `_` a piece cut out of
 * the body, `-` the hand color, and any letter or digit a color from `colors`.
 * Everything is measured from the top left of the body. `front` is on it and turns with it, `crown` is what a hat
 * takes the place of, and `around` is the rest.
 * To look less like Clawd: with `feet: true` whatever is drawn under the body's 16 pixels is his feet, in place of the four legs.
 * `arms` is a color for the arms, or false for hands that float. `eye` is { wide, tall, inward, smile }, each in pixels: Clawd's
 * are 2 by 4, and `inward` moves both toward the middle, where 6 makes them one. `smile` is `inward` for smiling eyes.
 * `hasMouth` says that there is one in the drawing, so that it is not given another.
 */
export function compileSkin({ colors, art = [], dot = 2, feet = false, arms = colors.body, eye, hasMouth = false }) {
  const skin = { body: colors.body, hands: colors.hands, eyes: colors.eyes ?? (eye ? '#1f1e1d' : null), eye: { wide: 2, tall: 4, inward: 0, smile: eye?.inward ?? 0, ...eye }, arms: arms || null, hasMouth, feet: null, cut: null, front: [], crown: [], around: [] }
  if (art.length === 0) return skin
  const { left, top, wide } = bodyIn(art, dot)
  const sole = feet ? top + 16 / dot : art.length
  const isBody = (x, y) => y >= top && x >= left && x < left + wide
  const colorAt = (x, y) => {
    const ch = art[y][x]
    if (ch === '.' || ch === '_') return null
    if (ch === '#' || ch === '@') return isBody(x, y) ? null : colors.body
    return ch === '-' ? colors.hands : colors[ch]
  }
  const pieces = test =>
    rectsOf(art[0].length, art.length, (x, y) => (test(x, y) ? colorAt(x, y) : null)).map(([x, y, w, h, color]) => [(x - left) * dot, (y - top) * dot, w * dot, h * dot, color])
  const crown = crownOf(art.slice(0, top), x => (x - left) * dot >= 4 && (x - left) * dot < 20)
  const isCrown = (x, y) => crown.has(y * art[0].length + x)

  const isFoot = y => y >= sole
  if (feet) skin.feet = rectsOf(art[0].length, art.length, (x, y) => (isFoot(y) && !'._'.includes(art[y][x]) ? ('#@'.includes(art[y][x]) ? colors.body : colorAt(x, y)) : null)).map(([x, y, w, h, color]) => [(x - left) * dot, (y - sole) * dot, w * dot, h * dot, color])
  skin.front = pieces((x, y) => isBody(x, y) && !isFoot(y))
  skin.crown = pieces(isCrown)
  skin.around = pieces((x, y) => !isFoot(y) && !isBody(x, y) && !isCrown(x, y))
  if (art.some(line => line.includes('_'))) {
    const rows = art.slice(top, sole)
    skin.cut = rectsOf(wide, rows.length, (x, y) => (rows[y][left + x] === '_' ? null : colors.body)).map(([x, y, w, h, color]) => [x * dot, y * dot, w * dot, h * dot, color])
    if (!feet) skin.cut.push([0, rows.length * dot, BODY_WIDTH, LONG, colors.body])
  }
  // A body that is drawn longer goes on as it ended, so that nothing else shows between it and its feet.
  if (feet) {
    const last = art[sole - 1]
    const hem = rectsOf(wide, 1, x => (last[left + x] === '_' ? null : (colorAt(left + x, sole - 1) ?? colors.body)))
    skin.front.push(...hem.map(([x, , w, , color]) => [x * dot, 16, w * dot, LONG, color]))
  }
  return skin
}

/** How big a dot of a sheet is, in the engine's own pixels: small sprites grow, big ones shrink, to about Clawd's height. */
export const dotFor = (width, height) => (width <= 20 && height <= 22 ? 2 : width <= 48 && height <= 44 ? 1 : 0.5)

/**
 * One row of a sheet is one action. Frames are cut up when they are first shown.
 * `image` = { width, height, data } in RGBA. A frame is measured from the middle of its bottom edge, where the feet are.
 */
export function compileSheet({ frameWidth: wide, frameHeight: high, rows, fps, dot, hat }, image) {
  const scale = dot ?? dotFor(wide, high)
  const order = Object.keys(rows)
  const cache = new Map()
  const frame = (row, index, step) => {
    const key = `${row}/${index}/${step}`
    let rects = cache.get(key)
    if (rects) return rects
    const [left, top] = [index * wide, order.indexOf(row) * high]
    const at = (x, y) => {
      const o = ((top + y * step) * image.width + left + x * step) * 4
      if (image.data[o + 3] < 128) return null
      return `#${((image.data[o] << 16) | (image.data[o + 1] << 8) | image.data[o + 2]).toString(16).padStart(6, '0')}`
    }
    const by = scale * step
    rects = rectsOf(Math.floor(wide / step), Math.floor(high / step), at).map(([x, y, w, h, color]) => [(x * step - wide / 2) * scale, (y * step - high) * scale, w * by, h * by, color])
    cache.set(key, rects)
    return rects
  }
  return {
    rows,
    /** The first of `names` that has a row. */
    row: names => names.find(name => Object.hasOwn(rows, name)),
    /** Where a hat goes in that row, if it may wear one. */
    hat(row) {
      const spot = Array.isArray(hat) ? hat : (hat?.[row] ?? hat?.idle)
      return spot ? [(spot[0] - wide / 2) * scale, (spot[1] - high) * scale] : null
    },
    /** What to draw of a row, `t` tenths of a second in. A mini is half as big, so it skips dots too fine to see. */
    at(row, t, isMini) {
      return frame(row, Math.floor((Math.max(0, t) * fps) / 10) % rows[row], isMini && scale < 1 ? 2 : 1)
    },
  }
}
