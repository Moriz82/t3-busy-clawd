import {
  COMPUTERS,
  CREWS,
  HEIGHT,
  HELPER_WIDTH,
  IDLES,
  MOST_HELPERS,
  NOBODY,
  ROUND,
  THERE_IS,
  WARDROBE,
  WIDTH,
  everyoneFrom,
  frame,
  swarmOf,
} from './vendor-engine.mjs'
import { encodePng, parseHexColor } from './png.mjs'
import { registerCyberWardrobe } from './cyber-wardrobe.mjs'

registerCyberWardrobe()

export const FRAME_COLS = 16

/**
 * Additional security / cyber operations crews layered cleanly on top of upstream busy-clawd crews,
 * outfitted with custom Blue Team, Red Team, and Hacked wardrobe items.
 */
export const CUSTOM_CREWS = {
  blueTeam: {
    name: 'Blue Team SOC',
    also: 'blue team soc defender incident response',
    him: { hat: 'socHeadset', clothes: 'blueVest', accessory: 'blueVisor' },
    minis: [
      { hat: 'socCap', clothes: 'blueVest', accessory: 'blueShield' },
      { hat: 'socHeadset', clothes: 'socJacket', accessory: 'blueVisor' },
      { hat: 'socCap', clothes: 'socJacket', accessory: 'glasses' },
      { hat: 'socHeadset', clothes: 'blueVest', accessory: 'badge' },
      { hat: 'socCap', clothes: 'blueVest', accessory: 'blueShield' },
    ],
  },
  redTeam: {
    name: 'Red Team Ops',
    also: 'red team offensive adversary pentest',
    him: { hat: 'redHood', clothes: 'redHoodie', accessory: 'redVisor' },
    minis: [
      { hat: 'redBeret', clothes: 'redHoodie', accessory: 'shades' },
      { hat: 'redHood', clothes: 'redOpsVest', accessory: 'balaclava' },
      { hat: 'redBeret', clothes: 'redOpsVest', accessory: 'redVisor' },
      { hat: 'redHood', clothes: 'redHoodie', accessory: 'balaclava' },
      { hat: 'redBeret', clothes: 'redHoodie', accessory: 'shades' },
    ],
  },
  hacked: {
    name: 'Root Shell / Hacked',
    also: 'hacked matrix breach glitch phosphor',
    him: { hat: 'glitchHood', clothes: 'matrixCoat', accessory: 'hackedMask' },
    minis: [
      { hat: 'matrixCap', clothes: 'rootHoodie', accessory: 'matrixShades' },
      { hat: 'glitchHood', clothes: 'matrixCoat', accessory: 'matrixShades' },
      { hat: 'matrixCap', clothes: 'rootHoodie', accessory: 'hackedMask' },
      { hat: 'glitchHood', clothes: 'rootHoodie', accessory: 'matrixShades' },
      { hat: 'matrixCap', clothes: 'matrixCoat', accessory: 'matrixShades' },
    ],
  },
}

export const ALL_CREWS = { ...CREWS, ...CUSTOM_CREWS }

export const SPRITE_FX = ['none', 'blue-team', 'red-team', 'hacked']

/**
 * All scenes baked into the main Clawd sprite sheet, in fixed row order.
 * Each scene renders 16 frames directly from upstream samyin999/busy-clawd.
 */
export const SCENE_ROWS = [
  { id: 'idle', label: 'Idle', durationMs: 3200 },
  { id: 'think', label: 'Thinking', durationMs: 2400 },
  { id: 'command', label: 'Running command', durationMs: 2400 },
  { id: 'code', label: 'Editing code', durationMs: 2400 },
  { id: 'read', label: 'Reading & searching', durationMs: 2400 },
  { id: 'web', label: 'Browsing web', durationMs: 2400 },
  { id: 'reply', label: 'Writing reply', durationMs: 2400 },
  { id: 'mouse', label: 'Computer use', durationMs: 2400 },
  { id: 'team', label: 'Working with subagents', durationMs: 2400 },
  { id: 'compact', label: 'Compacting context', durationMs: 2800 },
  { id: 'shielded', label: 'Waiting for approval', durationMs: 2600 },
  { id: 'stuck', label: 'Error / retrying', durationMs: 2200 },
  { id: 'done', label: 'Celebrating done', durationMs: 1800 },
  { id: 'sleep', label: 'Sleeping / out of usage', durationMs: 3200 },
  { id: 'plan', label: 'Planning (blueprint)', durationMs: 2600 },
  { id: 'swarm', label: 'Swarm (>4 agents)', durationMs: 2200 },
]

export const SCENE_ROW_INDEX = Object.fromEntries(SCENE_ROWS.map((s, i) => [s.id, i]))

export const MAX_MINIS = 4 // Up to 4 full helper mini Clawds beside Clawd (+ swarm overflow row with tiny laptop riders)
export const MINIS_OVERFLOW_MODES = ['swarm', 'compact', 'badge']

/**
 * Resolve wardrobe options (crew preset + optional per-slot overrides) into a valid Everyone object.
 */
export function resolveWardrobe({ crew, hat, clothes, accessory, minis } = {}) {
  let base = structuredClone(NOBODY)
  if (crew) {
    const preset = ALL_CREWS[crew]
    if (!preset) {
      throw new Error(`Unknown crew "${crew}". Run "t3-busy-clawd wardrobe" to see available crews.`)
    }
    base = {
      him: { ...preset.him },
      minis: preset.minis.map(m => ({ ...m })),
    }
  }
  const him = { ...base.him }
  if (hat !== undefined) {
    if (hat === 'none' || hat === '') delete him.hat
    else if (!Object.hasOwn(WARDROBE.hat, hat)) {
      throw new Error(`Unknown hat "${hat}". Available: ${THERE_IS.hat.join(', ')}`)
    } else him.hat = hat
  }
  if (clothes !== undefined) {
    if (clothes === 'none' || clothes === '') delete him.clothes
    else if (!Object.hasOwn(WARDROBE.clothes, clothes)) {
      throw new Error(`Unknown clothes "${clothes}". Available: ${THERE_IS.clothes.join(', ')}`)
    } else him.clothes = clothes
  }
  if (accessory !== undefined) {
    if (accessory === 'none' || accessory === '') delete him.accessory
    else if (!Object.hasOwn(WARDROBE.accessory, accessory)) {
      throw new Error(`Unknown accessory "${accessory}". Available: ${THERE_IS.accessory.join(', ')}`)
    } else him.accessory = accessory
  }
  const resolvedMinis = Array.isArray(minis)
    ? [0, 1, 2, 3, 4].map(i => minis[i] ?? base.minis[i] ?? {})
    : base.minis
  return everyoneFrom({ him, minis: resolvedMinis })
}

/**
 * Resolve an idle antic index by id or name.
 */
export function resolveIdleIndex(idleSpec) {
  if (idleSpec === undefined || idleSpec === null || idleSpec === 'default') return null
  if (idleSpec === 'none' || idleSpec === 'stand') return -1
  const lower = String(idleSpec).toLowerCase()
  const idx = IDLES.findIndex(item => item.id.toLowerCase() === lower || item.name.toLowerCase() === lower)
  if (idx === -1) {
    throw new Error(`Unknown idle "${idleSpec}". Available: ${IDLES.map(i => i.id).join(', ')}`)
  }
  return idx
}

const FX_REMAPS = {
  'blue-team': {
    '#7f958a': '#284c78', // laptop casing -> SOC navy steel
    '#c9d6ce': '#7cb7f0', // laptop keyboard / pale trim -> electric sky blue
    '#9aa8a0': '#4674ab', // secondary screen lines -> steel cyan
    '#5fd38a': '#38bdf8', // terminal prompt -> SOC cyan
    '#c8323c': '#38bdf8', // headphone earcups -> SOC cyan LEDs
    '#8fd0b1': '#60a5fa', // beanie/mint accent -> blue
    '#2f8560': '#1d4ed8', // green accent -> cobalt
  },
  'red-team': {
    '#7f958a': '#6b1d30', // laptop casing -> crimson carbon
    '#c9d6ce': '#d96b85', // laptop keyboard -> rose steel
    '#9aa8a0': '#8f3048', // secondary trim -> muted crimson
    '#5fd38a': '#ff4d6d', // terminal prompt -> offensive scarlet
    '#8763c4': '#881337', // hoodie primary -> tactical crimson
    '#6a48a3': '#4c0b1e', // hoodie shadow -> deep burgundy
    '#8fd0b1': '#e11d48', // beanie -> crimson
    '#2f8560': '#9f1239', // beanie trim -> dark red
  },
  hacked: {
    '#d97757': '#22d466', // Clawd body -> matrix phosphor green
    '#bf5f3e': '#149646', // Clawd hands/shade -> deep phosphor green
    '#7f958a': '#134523', // laptop casing -> dark CRT bezel
    '#c9d6ce': '#2ee66b', // keyboard -> neon phosphor
    '#9aa8a0': '#1c6b35', // monitor accent -> matrix green
    '#0c0c0c': '#020904', // screen -> deep CRT black
    '#5fd38a': '#00ff66', // terminal prompt -> bright neon green
    '#f2bd4b': '#4ade80', // gold -> phosphor green
    '#6aabf1': '#00ff9d', // blue -> cyber mint
    '#c8323c': '#00ff66', // headphone earcups -> glowing green LEDs
    '#8763c4': '#0f3d1e', // hoodie -> dark terminal hoodie
    '#6a48a3': '#092412', // hoodie shadow -> black-green
    '#8fd0b1': '#00ff66', // beanie -> neon phosphor
    '#2f8560': '#15803d', // beanie brim -> matrix green
  },
}

function remapColor(color, fx) {
  if (!fx || fx === 'none') return color
  const table = FX_REMAPS[fx]
  if (!table) {
    throw new Error(`Unknown sprite FX "${fx}". Available: ${SPRITE_FX.join(', ')}`)
  }
  return table[color.toLowerCase()] ?? color
}

/**
 * Apply subtle 2-frame horizontal pixel-glitch slice displacement + chromatic fringe for the `hacked` theme.
 */
function applyHackedGlitch(rgba, sheetWidth, offsetX, offsetY, cellW, cellH, frameCol, scale) {
  if (frameCol !== 5 && frameCol !== 13) return
  const bands =
    frameCol === 5
      ? [
          { y0: 12 * scale, y1: 18 * scale, shift: 3 * scale, tint: [0, 255, 220] },
          { y0: 29 * scale, y1: 34 * scale, shift: -2 * scale, tint: [255, 48, 168] },
        ]
      : [
          { y0: 18 * scale, y1: 24 * scale, shift: -3 * scale, tint: [0, 255, 220] },
          { y0: 36 * scale, y1: 41 * scale, shift: 2 * scale, tint: [0, 255, 102] },
        ]

  for (const { y0, y1, shift, tint } of bands) {
    for (let py = Math.max(0, y0); py < Math.min(cellH, y1); py++) {
      const sy = offsetY + py
      const rowCopy = new Uint8Array(cellW * 4)
      const base = (sy * sheetWidth + offsetX) * 4
      rowCopy.set(rgba.subarray(base, base + cellW * 4))
      // Clear target row
      rgba.fill(0, base, base + cellW * 4)
      for (let px = 0; px < cellW; px++) {
        const srcX = px - shift
        if (srcX >= 0 && srcX < cellW) {
          const s = srcX * 4
          if (rowCopy[s + 3] > 0) {
            const d = base + px * 4
            rgba[d] = rowCopy[s]
            rgba[d + 1] = rowCopy[s + 1]
            rgba[d + 2] = rowCopy[s + 2]
            rgba[d + 3] = rowCopy[s + 3]
            // Add a crisp 1px chromatic ghost pixel on leading edge
            const edgeX = px + (shift > 0 ? 1 : -1)
            if (edgeX >= 0 && edgeX < cellW) {
              const eSrc = (edgeX - shift) * 4
              if (eSrc < 0 || eSrc >= cellW * 4 || rowCopy[eSrc + 3] === 0) {
                const ed = base + edgeX * 4
                rgba[ed] = tint[0]
                rgba[ed + 1] = tint[1]
                rgba[ed + 2] = tint[2]
                rgba[ed + 3] = 220
              }
            }
          }
        }
      }
    }
  }
}

function rasterizeParts(rgba, sheetWidth, sheetHeight, offsetX, offsetY, cellW, cellH, parts, scale, fx) {
  for (const [x, y, w, h, rawColor] of parts) {
    const [r, g, b, a] = parseHexColor(remapColor(rawColor, fx))
    const x0 = Math.max(0, Math.round(x * scale))
    const y0 = Math.max(0, Math.round(y * scale))
    const x1 = Math.min(cellW, Math.round((x + w) * scale))
    const y1 = Math.min(cellH, Math.round((y + h) * scale))
    for (let py = y0; py < y1; py++) {
      const sy = offsetY + py
      if (sy < 0 || sy >= sheetHeight) continue
      for (let px = x0; px < x1; px++) {
        const sx = offsetX + px
        if (sx < 0 || sx >= sheetWidth) continue
        const idx = (sy * sheetWidth + sx) * 4
        if (a === 255) {
          rgba[idx] = r
          rgba[idx + 1] = g
          rgba[idx + 2] = b
          rgba[idx + 3] = 255
        } else if (a > 0) {
          const sa = a / 255
          const da = rgba[idx + 3] / 255
          const outA = sa + da * (1 - sa)
          rgba[idx] = Math.round((r * sa + rgba[idx] * da * (1 - sa)) / outA)
          rgba[idx + 1] = Math.round((g * sa + rgba[idx + 1] * da * (1 - sa)) / outA)
          rgba[idx + 2] = Math.round((b * sa + rgba[idx + 2] * da * (1 - sa)) / outA)
          rgba[idx + 3] = Math.round(outA * 255)
        }
      }
    }
  }
}

/**
 * Sample one frame of a given scene id at frame index f in [0, cols - 1].
 */
function sampleSceneParts(sceneId, f, cols, { computer, outfit, idleIndex }) {
  const frac = f / cols
  const betweenBase = { outfit }
  const crewNone = { helpers: [], room: 0, most: MOST_HELPERS }

  switch (sceneId) {
    case 'idle': {
      if (idleIndex === -1) {
        const blink = f === 7 || f === 15
        return frame('idle', f * 2, computer, undefined, crewNone, 0, undefined, blink, betweenBase)
      }
      if (idleIndex !== null && idleIndex >= 0) {
        const chosen = IDLES[idleIndex]
        const t = Math.floor(frac * chosen.lasts)
        return frame('idle', t, computer, undefined, crewNone, 0, { which: idleIndex, t, into: 1, free: 0 }, false, betweenBase)
      }
      if (f < 6) {
        const blink = f === 3
        return frame('idle', f * 2, computer, undefined, crewNone, 0, undefined, blink, betweenBase)
      }
      const lookIdle = IDLES[0]
      const localT = Math.floor(((f - 6) / (cols - 6)) * lookIdle.lasts)
      return frame('idle', localT, computer, undefined, crewNone, 0, { which: 0, t: localT, into: 1, free: 0 }, false, betweenBase)
    }

    case 'think': {
      const t = f * 3
      const blink = f === 11
      return frame('think', t, computer, { act: 'code', t: 18 }, crewNone, 0, undefined, blink, {
        ...betweenBase,
        aloft: 1,
      })
    }

    case 'command': {
      const t = 4 + f * 3
      return frame('command', t, computer, { act: 'command', t }, crewNone, 0, undefined, f === 13, betweenBase)
    }

    case 'code': {
      const t = 4 + f * 3
      return frame('code', t, computer, { act: 'code', t }, crewNone, 0, undefined, f === 12, betweenBase)
    }

    case 'read': {
      const t = 4 + f * 3
      return frame('read', t, computer, { act: 'read', t }, crewNone, 0, undefined, f === 10, betweenBase)
    }

    case 'web': {
      const t = 4 + f * 3
      return frame('web', t, computer, { act: 'web', t }, crewNone, 0, undefined, f === 14, betweenBase)
    }

    case 'reply': {
      const t = 4 + f * 3
      return frame('reply', t, computer, { act: 'reply', t }, crewNone, 0, undefined, f === 9, betweenBase)
    }

    case 'mouse': {
      const t = 4 + f * 3
      return frame('mouse', t, computer, { act: 'mouse', t, way: 0 }, crewNone, 0, undefined, f === 12, {
        ...betweenBase,
        mouse: 0,
      })
    }

    case 'team': {
      const t = 4 + f * 3
      const mockHelpers = [
        { id: 1, age: 40 + f * 2, place: 0, isHidden: true },
        { id: 2, age: 25 + f * 2, place: 1, isHidden: true },
      ]
      return frame(
        'team',
        t,
        computer,
        { act: 'team', t },
        { helpers: mockHelpers, room: 0, most: MOST_HELPERS },
        0,
        undefined,
        f === 11,
        betweenBase,
      )
    }

    case 'compact': {
      const p = Math.floor(frac * ROUND)
      return frame('compact', p, computer, undefined, crewNone, 0, undefined, false, {
        ...betweenBase,
        press: { n: 1, p, up: 1, sat: 1 },
      })
    }

    case 'shielded': {
      const t = 12 + f * 2
      return frame(
        'shielded',
        t,
        computer,
        { act: 'shield', t, before: { act: 'command', t: 16 } },
        crewNone,
        0,
        undefined,
        f === 14,
        betweenBase,
      )
    }

    case 'stuck': {
      const t = f * 3
      return frame('stuck', t, computer, { act: 'stuck', t }, crewNone, 0, undefined, false, betweenBase)
    }

    case 'done': {
      if (f < 13) {
        return frame('done', f, computer, undefined, crewNone, 0, undefined, false, {
          ...betweenBase,
          cheer: 0,
        })
      }
      return frame('done', f - 13, computer, undefined, crewNone, 0, undefined, false, {
        ...betweenBase,
        cheer: 99,
      })
    }

    case 'sleep': {
      const t = 60 + Math.floor(frac * 60)
      return frame('sleep', t, computer, undefined, crewNone, 0, undefined, false, {
        ...betweenBase,
        cap: 1,
        aloft: 1,
      })
    }

    case 'plan': {
      const t = 4 + f * 3
      return frame('think', t, computer, { act: 'plan', t }, crewNone, 0, undefined, f === 12, {
        ...betweenBase,
        aloft: 0,
      })
    }

    case 'swarm': {
      const t = 4 + f * 3
      const shownCount = 5 + Math.floor((f / cols) * 5) // 5..9 rolling counter with orbiting Sentinel dots
      const swarm = swarmOf(0, shownCount, 30 + f * 3)
      return frame(
        'team',
        t,
        computer,
        { act: 'team', t },
        { helpers: [{ id: 1, age: 40 + f * 2, place: 0, isHidden: true }], room: 0, most: MOST_HELPERS, swarm },
        0,
        undefined,
        f === 11,
        betweenBase,
      )
    }

    default:
      throw new Error(`Unknown scene id: ${sceneId}`)
  }
}

/**
 * Render the main Clawd sprite sheet (all 15 scenes x 16 frames) as a compact PNG Buffer.
 */
export function renderMainSpriteSheet(options = {}) {
  const computer = Number.isInteger(options.computer) ? Math.max(0, Math.min(COMPUTERS - 1, options.computer)) : 0
  const scale = options.scale === 1 ? 1 : 2
  const fx = options.fx ?? 'none'
  const everyone = options.everyone ?? resolveWardrobe(options)
  const idleIndex = resolveIdleIndex(options.idle)

  const frameW = WIDTH * scale
  const frameH = HEIGHT * scale
  const sheetW = frameW * FRAME_COLS
  const sheetH = frameH * SCENE_ROWS.length
  const rgba = new Uint8Array(sheetW * sheetH * 4)

  for (let row = 0; row < SCENE_ROWS.length; row++) {
    const scene = SCENE_ROWS[row]
    for (let col = 0; col < FRAME_COLS; col++) {
      const parts = sampleSceneParts(scene.id, col, FRAME_COLS, {
        computer,
        outfit: everyone.him,
        idleIndex,
      })
      rasterizeParts(rgba, sheetW, sheetH, col * frameW, row * frameH, frameW, frameH, parts, scale, fx)
      if (fx === 'hacked') {
        applyHackedGlitch(rgba, sheetW, col * frameW, row * frameH, frameW, frameH, col, scale)
      }
    }
  }

  return {
    png: encodePng(sheetW, sheetH, rgba),
    frameWidth: WIDTH,
    frameHeight: HEIGHT,
    pixelWidth: sheetW,
    pixelHeight: sheetH,
    cols: FRAME_COLS,
    rows: SCENE_ROWS.length,
    scale,
    fx,
  }
}

/**
 * Render the Helper Minis sprite sheet:
 * - Rows 0..maxMinis-1: 1..maxMinis animated mini Clawds standing beside Clawd
 * - Row maxMinis (swarm overflow row): maxMinis minis + tiny quarter-size sub-helpers perched on their laptops
 */
export function renderMinisSpriteSheet(options = {}) {
  const scale = options.scale === 1 ? 1 : 2
  const fx = options.fx ?? 'none'
  const everyone = options.everyone ?? resolveWardrobe(options)
  const maxMinis = Math.max(1, Math.min(MAX_MINIS, Number(options.maxMinis) || MAX_MINIS))
  const totalRows = maxMinis + 1 // 1..maxMinis + final swarm overflow row with tiny laptop riders
  const unitW = maxMinis * HELPER_WIDTH
  const frameW = unitW * scale
  const frameH = HEIGHT * scale
  const sheetW = frameW * FRAME_COLS
  const sheetH = frameH * totalRows
  const rgba = new Uint8Array(sheetW * sheetH * 4)

  for (let row = 0; row < totalRows; row++) {
    const isSwarmRow = row === maxMinis
    const count = isSwarmRow ? maxMinis : row + 1
    for (let col = 0; col < FRAME_COLS; col++) {
      const helpers = []
      const tiny = []
      let tinyId = 10
      for (let i = 0; i < count; i++) {
        helpers.push({
          id: i + 1,
          look: i,
          wears: everyone.minis[i] ?? {},
          age: 40 + col * 3 + i * 7,
          place: i,
          isBlinking: (col + i * 5) % 16 === 11,
        })
        if (isSwarmRow) {
          // Seat 1-2 tiny sub-helpers on each mini's laptop to visually represent >maxMinis overflow without growing width
          const seats = i < 2 ? [0, 1] : [i % 2]
          for (const seat of seats) {
            tiny.push({
              id: tinyId++,
              of: i + 1,
              age: 20 + col * 3 + tinyId * 5,
              seat,
              isBlinking: (col + tinyId * 3) % 16 === 9,
            })
          }
        }
      }
      const allParts = frame(
        'idle',
        col * 2,
        0,
        undefined,
        { helpers, tiny, room: maxMinis, most: MOST_HELPERS },
        0,
        undefined,
        false,
        { outfit: {} },
      )
      const helperParts = allParts
        .filter(([x]) => x < unitW)
        .map(([x, y, w, h, color]) => [x, y, Math.min(w, unitW - x), h, color])
      rasterizeParts(rgba, sheetW, sheetH, col * frameW, row * frameH, frameW, frameH, helperParts, scale, fx)
    }
  }

  return {
    png: encodePng(sheetW, sheetH, rgba),
    frameWidth: unitW,
    frameHeight: HEIGHT,
    pixelWidth: sheetW,
    pixelHeight: sheetH,
    cols: FRAME_COLS,
    rows: totalRows,
    maxMinis,
    swarmRow: maxMinis,
    scale,
    fx,
  }
}
