import {
  ACCESSORIES,
  CLOTHES,
  HATS,
  INK,
  NECK,
  PAPER,
  THERE_IS,
  WARDROBE,
  isBack,
  onFront,
  paint,
  pictureIn,
  r,
  within,
} from './vendor-engine.mjs'

/**
 * Custom Blue Team, Red Team, and Hacked pixel-art wardrobe items drawn in samyin999/busy-clawd's
 * exact pixel grid (head 24px wide x 16px tall, collar at y + 10, eyes around y + 4..7).
 * Registered directly into HATS/CLOTHES/ACCESSORIES + WARDROBE so they render on BOTH Clawd
 * and all 5 helper minis across all 15 animated scenes on any T3 Code theme.
 */

const CYBER_INKS = {
  // Blue Team SOC palette
  B: '#0f274a', // deep navy
  b: '#1d4ed8', // cobalt blue
  c: '#38bdf8', // electric cyan
  C: '#bae6fd', // bright sky highlight
  s: '#334155', // tactical slate
  S: '#64748b', // light slate
  // Red Team Ops palette
  D: '#1a0c11', // stealth obsidian
  d: '#33141d', // dark crimson-slate
  r: '#e11d48', // crimson red
  R: '#881337', // deep scarlet
  p: '#fb7185', // bright scarlet highlight
  // Hacked / Matrix palette
  K: '#090e0a', // pitch black
  k: '#18241b', // dark charcoal
  g: '#00ff66', // neon phosphor green
  G: '#15803d', // matrix mid-green
  m: '#064e24', // dark matrix green
  x: '#00ffff', // cyan glitch accent
  z: '#ff2e97', // magenta glitch accent
  // Shared
  i: INK,
  w: PAPER,
  o: '#f5b83d', // gold pin
}

const cyberInk = ch => CYBER_INKS[ch] ?? INK

function makeHat(name, category, left, low, rows, backMap) {
  const front = pictureIn(rows, cyberInk)
  const behind = backMap
    ? pictureIn(
        rows.map(row => [...row].map(ch => backMap[ch] ?? ch).join('')),
        cyberInk,
      )
    : front

  const draw = (x, y, away = 0) =>
    within(x - 20, -100, x + 44, y + 1 + Math.round((low - 1) * Math.max(0, 1 - away * 3)), () =>
      (isBack() ? behind : front)(x + left, y + low - rows.length + Math.round(rows.length * away)),
    )

  return { name, category, draw }
}

function makeSleeve(mainColor, cuffColor) {
  return (x, y, isRight) => {
    r(isRight ? x + 1 : x + 2, y, 2, 4, mainColor)
    if (cuffColor) r(isRight ? x + 2 : x + 2, y + 3, 1, 1, cuffColor)
  }
}

function makeClothes(name, category, baseColor, drawFront, armColor, cuffColor) {
  return {
    name,
    category,
    arm: makeSleeve(armColor ?? baseColor, cuffColor),
    body: (x, y, h) =>
      within(x, y + 10, x + 24, y + h, () => {
        const top = y + 10
        r(x, top, 24, 20, baseColor)
        if (!isBack()) drawFront(x + paint.turned, top)
      }),
  }
}

// ---- Hats (6 custom: 2 Blue Team, 2 Red Team, 2 Hacked) ----

const CYBER_HATS = {
  socCap: makeHat(
    'Blue Team Cap',
    'blue-team',
    2,
    2,
    [
      '......BBBBBBBB......',
      '....BBBBBBBBBBBB....',
      '...BBBBBcCCcBBBBB...',
      '..BBBBBBcbbcBBBBBB..',
      '..BBBBBBBcBBBBBBBB..',
      '..BBBBBBBBBBBBBBBB..',
      '..ccccccccccccccccccc',
      '....bbbbbbbbbbbbbbbbb',
    ],
    { c: 'B', C: 'B', b: 'B' },
  ),
  socHeadset: makeHat(
    'SOC Comms Headset',
    'blue-team',
    -3,
    8,
    [
      '......ssssssssssssssssss......',
      '....ssBBBBBBBBBBBBBBBBBBss....',
      '...ssB..................Bss...',
      '..ss......................ss..',
      '..ss......................ss..',
      '.Bcc......................ccB.',
      '.Bcc......................ccB.',
      '.Bcc......................ccB.',
      '.Bcb......................bcB.',
      '..ss..................sssss...',
      '......................cc......',
    ],
  ),
  redHood: makeHat(
    'Red Team Hood',
    'red-team',
    -2,
    5,
    [
      '.......DDDDDDDDDDDDDD.......',
      '.....DDDDDRRRRRRRRDDDDD.....',
      '....DDDRRRddddddddRRRDDD....',
      '...DDDRddddddddddddddRDDD...',
      '..DDDRd..............dRDDD..',
      '..DDDd................dDDD..',
      '..DDDr................rDDD..',
      '..DDDr................rDDD..',
      '..DDD..................DDD..',
    ],
  ),
  redBeret: makeHat(
    'Red Team Beret',
    'red-team',
    0,
    2,
    [
      '......RRRRRRRRRRRR..........',
      '...RRRrrrrrrrrrrrrRRR.......',
      '..RrrrrrrrppprrrrrrrrR......',
      '.RrrrrrrroooorrrrrrrrrR.....',
      '.RrrrrrrrroorrrrrrrrrrR.....',
      '..RRRRRRRRRRRRRRRRRRRR......',
      '...DDDDDDDDDDDDDDDDDD.......',
    ],
    { o: 'r', p: 'r' },
  ),
  glitchHood: makeHat(
    'Hacked Matrix Hood',
    'hacked',
    -2,
    5,
    [
      '.......KKKKKKKKKKKKKK.......',
      '.....KKgKKKKKKKKKKKKzKK.....',
      '....KKgKKggggggggggKKxKK....',
      '...KKKggKKKKKKKKKKKKggKKK...',
      '..KKKgK..............KgKKK..',
      '..KKKg................gKKK..',
      '..KKKm................mKKK..',
      '..KKKg................gKKK..',
      '..KKK..................KKK..',
    ],
  ),
  matrixCap: makeHat(
    'Root 0x00 Cap',
    'hacked',
    2,
    2,
    [
      '......KKKKKKKK......',
      '....KKKKKKKKKKKK....',
      '...KKKgKKKKKKgKKK...',
      '..KKKKKgKKKKKKxKKK..',
      '..KKKgKKKKgggKKKKK..',
      '..KKKKKKKKKKKKKKKK..',
      '..ggggggggggggggggggg',
      '....mmmmmmmmmmmmmmmmm',
    ],
    { g: 'm', x: 'K' },
  ),
}

// ---- Clothes (6 custom: 2 Blue Team, 2 Red Team, 2 Hacked) ----

const BLUE_SHIELD_CHEST = pictureIn(['.cccc.', 'cbbbbc', 'cbCCbc', '.cbbc.', '..cc..'], cyberInk)
const RED_BOLT_CHEST = pictureIn(['..rr.', '.rpr.', 'rrpr.', '.rr..', 'r....'], cyberInk)
const ROOT_PROMPT_CHEST = pictureIn(['g....', '.g...', '..g..', '.g...', 'g.ggg'], cyberInk)

const CYBER_CLOTHES = {
  blueVest: makeClothes(
    'Blue Team Vest',
    'blue-team',
    '#0f274a',
    (at, top) => {
      // Tactical steel chest plate + side pouches + cyan shield patch
      r(at + 2, top, 20, 10, '#173766')
      r(at + 3, top + 1, 5, 4, '#1e4a8a')
      r(at + 16, top + 1, 5, 4, '#1e4a8a')
      r(at + 3, top + 2, 5, 1, '#38bdf8')
      r(at + 16, top + 2, 5, 1, '#38bdf8')
      BLUE_SHIELD_CHEST(at + 9, top + 1)
      r(at, top + 6, 24, 2, '#0a1b36')
      r(at + 10, top + 6, 4, 2, '#38bdf8')
    },
    '#173766',
    '#38bdf8',
  ),
  socJacket: makeClothes(
    'SOC Ops Jacket',
    'blue-team',
    '#132c54',
    (at, top) => {
      r(at + 11, top, 2, 14, '#38bdf8')
      r(at + 1, top, 4, 2, '#38bdf8')
      r(at + 19, top, 4, 2, '#38bdf8')
      r(at + 4, top + 3, 4, 2, '#bae6fd')
      r(at + 16, top + 3, 4, 1, '#64748b')
    },
    '#132c54',
    '#bae6fd',
  ),
  redHoodie: makeClothes(
    'Red Team Hoodie',
    'red-team',
    '#1a0c11',
    (at, top) => {
      // Crimson inner collar + drawstrings + chest emblem + pocket
      r(at + 5, top, 14, 2, '#881337')
      r(at + 9, top + 1, 1, 5, '#fb7185')
      r(at + 14, top + 1, 1, 5, '#fb7185')
      RED_BOLT_CHEST(at + 10, top + 2)
      r(at + 6, top + 6, 12, 4, '#2b1019')
      r(at + 6, top + 6, 12, 1, '#e11d48')
    },
    '#1a0c11',
    '#e11d48',
  ),
  redOpsVest: makeClothes(
    'Red Ops Tactical',
    'red-team',
    '#240d15',
    (at, top) => {
      r(at + 2, top, 20, 10, '#36121e')
      r(at + 4, top + 1, 4, 4, '#881337')
      r(at + 16, top + 1, 4, 4, '#881337')
      r(at + 10, top + 2, 4, 1, '#f43f5e')
      r(at + 11, top + 3, 2, 2, '#fb7185')
      r(at, top + 6, 24, 2, '#14070b')
      r(at + 10, top + 6, 4, 2, '#e11d48')
    },
    '#240d15',
    '#f43f5e',
  ),
  matrixCoat: makeClothes(
    'Hacked Matrix Coat',
    'hacked',
    '#070c08',
    (at, top) => {
      // Cascading neon phosphor binary rain columns
      r(at + 3, top, 1, 3, '#00ff66')
      r(at + 3, top + 4, 1, 2, '#15803d')
      r(at + 7, top + 1, 1, 4, '#15803d')
      r(at + 7, top + 5, 1, 1, '#00ff66')
      r(at + 11, top, 2, 8, '#0c1f11')
      r(at + 11, top + 1, 1, 2, '#00ff66')
      r(at + 12, top + 4, 1, 2, '#00ffff')
      r(at + 16, top, 1, 2, '#15803d')
      r(at + 16, top + 3, 1, 3, '#00ff66')
      r(at + 20, top + 1, 1, 3, '#00ff66')
      r(at + 20, top + 5, 1, 2, '#15803d')
    },
    '#070c08',
    '#00ff66',
  ),
  rootHoodie: makeClothes(
    'Root Shell Hoodie',
    'hacked',
    '#0a110c',
    (at, top) => {
      r(at + 5, top, 14, 1, '#15803d')
      r(at + 7, top + 1, 1, 4, '#00ff66')
      r(at + 16, top + 1, 1, 4, '#00ff66')
      ROOT_PROMPT_CHEST(at + 10, top + 2)
    },
    '#0a110c',
    '#00ff66',
  ),
}

// ---- Accessories (6 custom: 2 Blue Team, 2 Red Team, 2 Hacked) ----

const SHIELD_EMBLEM = pictureIn(
  ['..cccccc..', '.cbbbbbbc.', 'cbbCbbCbbc', 'cbbbCCbbbc', '.cbbbbbbc.', '..cbbbbc..', '...cccc...'],
  cyberInk,
)

const HACKER_MASK_ART = pictureIn(
  [
    '..wwwwwwwwwwwwwwww..',
    '.wwiiiwwwwwwwwiiiww.',
    'ww..iiwwwwwwwwii..ww',
    'wwwwwwwwwwwwwwwwwwww',
    'wwwggggwwwwwwggggwww',
    '.wwwwwwwiiiiwwwwwww.',
    '..wwwiwwwwwwwwiwww..',
    '...wwwiiiiiiiiwww...',
    '.....wwwwwwwwww.....',
  ],
  cyberInk,
)

const CYBER_ACCESSORIES = {
  blueVisor: {
    name: 'SOC HUD Visor',
    category: 'blue-team',
    face: (left, y, gap) => {
      const w = gap + 10
      r(left - 4, y - 1, w, 1, '#0f274a')
      r(left - 4, y, w, 4, '#1d4ed8')
      r(left - 3, y, w - 2, 3, '#38bdf8')
      r(left - 2, y, 4, 1, '#bae6fd')
      r(left + gap - 1, y + 1, 3, 1, '#ffffff')
      r(left - 4, y + 4, w, 1, '#0f274a')
    },
  },
  blueShield: {
    name: 'Defender Shield',
    category: 'blue-team',
    ...NECK,
    body: (x, y) => onFront(x, at => SHIELD_EMBLEM(at + 7, y + 10)),
  },
  redVisor: {
    name: 'Red Team Visor',
    category: 'red-team',
    face: (left, y, gap) => {
      const w = gap + 10
      r(left - 4, y - 1, w, 1, '#1a0c11')
      r(left - 4, y, w, 4, '#881337')
      r(left - 3, y + 1, w - 2, 2, '#f43f5e')
      r(left - 2, y + 1, 4, 1, '#fda4af')
      r(left + gap, y + 1, 3, 1, '#ffffff')
      r(left - 4, y + 4, w, 1, '#1a0c11')
    },
  },
  balaclava: {
    name: 'Red Team Balaclava',
    category: 'red-team',
    face: (left, y, gap) => {
      const w = gap + 10
      r(left - 4, y - 3, w, 2, '#1a0c11')
      r(left - 4, y - 1, 2, 6, '#1a0c11')
      r(left + gap + 4, y - 1, 2, 6, '#1a0c11')
      r(left - 4, y + 5, w, 5, '#1a0c11')
      r(left - 2, y + 6, w - 4, 1, '#881337')
      r(left, y + 8, w - 8, 1, '#e11d48')
    },
  },
  hackedMask: {
    name: 'Hacker Mask',
    category: 'hacked',
    face: (left, y, gap) => {
      const mid = Math.round(left) + Math.floor(gap / 2) + 1
      HACKER_MASK_ART(mid - 10, y - 2)
    },
  },
  matrixShades: {
    name: 'Matrix Shades',
    category: 'hacked',
    face: (left, y, gap) => {
      r(left - 4, y, gap + 10, 1, '#090e0a')
      for (const ex of [left, left + gap]) {
        r(ex - 3, y, 8, 5, '#090e0a')
        r(ex - 2, y + 1, 6, 3, '#102415')
        r(ex - 2, y + 1, 2, 1, '#00ff66')
        r(ex + 2, y + 3, 2, 1, '#00ff66')
      }
    },
  },
}

export const CYBER_ITEM_META = {
  hat: Object.fromEntries(Object.entries(CYBER_HATS).map(([id, v]) => [id, { name: v.name, category: v.category }])),
  clothes: Object.fromEntries(Object.entries(CYBER_CLOTHES).map(([id, v]) => [id, { name: v.name, category: v.category }])),
  accessory: Object.fromEntries(Object.entries(CYBER_ACCESSORIES).map(([id, v]) => [id, { name: v.name, category: v.category }])),
}

let registered = false

/**
 * Register all 18 custom cyber wardrobe items into busy-clawd's runtime registries (idempotent).
 */
export function registerCyberWardrobe() {
  if (registered) return
  registered = true

  for (const [id, item] of Object.entries(CYBER_HATS)) {
    HATS[id] = item
    WARDROBE.hat[id] = { name: item.name, draw: (x, y) => item.draw(x, y, 0) }
    if (!THERE_IS.hat.includes(id)) THERE_IS.hat.push(id)
  }
  for (const [id, item] of Object.entries(CYBER_CLOTHES)) {
    CLOTHES[id] = item
    WARDROBE.clothes[id] = item
    if (!THERE_IS.clothes.includes(id)) THERE_IS.clothes.push(id)
  }
  for (const [id, item] of Object.entries(CYBER_ACCESSORIES)) {
    ACCESSORIES[id] = item
    WARDROBE.accessory[id] = item
    if (!THERE_IS.accessory.includes(id)) THERE_IS.accessory.push(id)
  }
}
