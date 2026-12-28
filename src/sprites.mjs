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
} from './vendor-engine.mjs'
import { encodePng, parseHexColor } from './png.mjs'

export const FRAME_COLS = 16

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
]

export const SCENE_ROW_INDEX = Object.fromEntries(SCENE_ROWS.map((s, i) => [s.id, i]))

export const MAX_MINIS = 3 // 1, 2, or 3 animated mini Clawds standing to Clawd's left

/**
 * Resolve wardrobe options (crew preset + optional per-slot overrides) into a valid Everyone object.
 */
export function resolveWardrobe({ crew, hat, clothes, accessory, minis } = {}) {
  let base = structuredClone(NOBODY)
  if (crew) {
    const preset = CREWS[crew]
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
 * Resolve an idle antic index by id or name. Default is 'coffee' (index 8) blended with standing/blinking.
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

function rasterizeParts(rgba, sheetWidth, sheetHeight, offsetX, offsetY, cellW, cellH, parts, scale) {
  for (const [x, y, w, h, color] of parts) {
    const [r, g, b, a] = parseHexColor(color)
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
      // If user explicitly chose 'none'/'stand', render calm standing + periodic blink.
      if (idleIndex === -1) {
        const blink = f === 7 || f === 15
        return frame('idle', f * 2, computer, undefined, crewNone, 0, undefined, blink, betweenBase)
      }
      // If user explicitly chose a specific idle antic from IDLES, play it smoothly across all 16 frames.
      if (idleIndex !== null && idleIndex >= 0) {
        const chosen = IDLES[idleIndex]
        const t = Math.floor(frac * chosen.lasts)
        return frame('idle', t, computer, undefined, crewNone, 0, { which: idleIndex, t, into: 1, free: 0 }, false, betweenBase)
      }
      // Default idle: stands on the message box, blinks naturally, and looks around gently.
      if (f < 6) {
        const blink = f === 3
        return frame('idle', f * 2, computer, undefined, crewNone, 0, undefined, blink, betweenBase)
      }
      const lookIdle = IDLES[0] // "Looks around" (lasts: 36)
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
      // Show team progress bars on his screen (helpers themselves are rendered in the separate minis sheet).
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
      // Hops twice (lasts 13), then smiles happily for the rest of the loop
      if (f < 13) {
        return frame('done', f, computer, undefined, crewNone, 0, undefined, false, {
          ...betweenBase,
          cheer: 0,
        })
      }
      return frame('done', f - 13, computer, undefined, crewNone, 0, undefined, false, {
        ...betweenBase,
        cheer: 99, // happy smile
      })
    }

    case 'sleep': {
      // Continuous Zzzs floating up in nightcap (period 60 in scenes.ts)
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
      rasterizeParts(rgba, sheetW, sheetH, col * frameW, row * frameH, frameW, frameH, parts, scale)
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
  }
}

/**
 * Render the Helper Minis sprite sheet (rows 0..MAX_MINIS-1 = 1..3 minis standing to Clawd's left).
 * Each cell is (MAX_MINIS * HELPER_WIDTH) x HEIGHT, right-aligned so minis pack directly against Clawd.
 */
export function renderMinisSpriteSheet(options = {}) {
  const scale = options.scale === 1 ? 1 : 2
  const everyone = options.everyone ?? resolveWardrobe(options)
  const unitW = MAX_MINIS * HELPER_WIDTH
  const frameW = unitW * scale
  const frameH = HEIGHT * scale
  const sheetW = frameW * FRAME_COLS
  const sheetH = frameH * MAX_MINIS
  const rgba = new Uint8Array(sheetW * sheetH * 4)

  for (let count = 1; count <= MAX_MINIS; count++) {
    const row = count - 1
    for (let col = 0; col < FRAME_COLS; col++) {
      const helpers = []
      for (let i = 0; i < count; i++) {
        helpers.push({
          id: i + 1,
          look: i,
          wears: everyone.minis[i] ?? {},
          age: 40 + col * 3 + i * 7,
          place: i,
          isBlinking: (col + i * 5) % 16 === 11,
        })
      }
      // Render Clawd + helpers in a MAX_MINIS-room canvas, then keep ONLY the helper region [0, unitW).
      const allParts = frame(
        'idle',
        col * 2,
        0,
        undefined,
        { helpers, room: MAX_MINIS, most: MOST_HELPERS },
        0,
        undefined,
        false,
        { outfit: {} },
      )
      const helperParts = allParts
        .filter(([x]) => x < unitW)
        .map(([x, y, w, h, color]) => [x, y, Math.min(w, unitW - x), h, color])
      rasterizeParts(rgba, sheetW, sheetH, col * frameW, row * frameH, frameW, frameH, helperParts, scale)
    }
  }

  return {
    png: encodePng(sheetW, sheetH, rgba),
    frameWidth: unitW,
    frameHeight: HEIGHT,
    pixelWidth: sheetW,
    pixelHeight: sheetH,
    cols: FRAME_COLS,
    rows: MAX_MINIS,
    scale,
  }
}
