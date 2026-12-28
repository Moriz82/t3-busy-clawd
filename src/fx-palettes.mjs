/**
 * Shared pixel color remap tables for Blue Team, Red Team, and Hacked sprite FX.
 * Imported by both Node PNG sprite sheet generation and the browser live Canvas renderer.
 */
export const SPRITE_FX = ['none', 'blue-team', 'red-team', 'hacked']

export const FX_REMAPS = {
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

export function remapSpriteColor(color, fx) {
  if (!fx || fx === 'none') return color
  const table = FX_REMAPS[fx]
  if (!table) {
    throw new Error(`Unknown sprite FX "${fx}". Available: ${SPRITE_FX.join(', ')}`)
  }
  return table[color.toLowerCase()] ?? color
}

/**
 * Custom cyber / Matrix crew presets shared between Node sprite sheets and live Browser Canvas.
 */
export const CUSTOM_CREWS = {
  matrix: {
    name: 'Matrix',
    also: 'matrix neo digital rain shades trenchcoat',
    him: { clothes: 'matrixCoat', accessory: 'matrixShades' },
    minis: [
      { clothes: 'matrixCoat', accessory: 'matrixShades' },
      { clothes: 'matrixCoat', accessory: 'matrixShades' },
      { clothes: 'matrixCoat', accessory: 'matrixShades' },
      { clothes: 'matrixCoat', accessory: 'matrixShades' },
      { clothes: 'matrixCoat', accessory: 'matrixShades' },
    ],
  },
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
