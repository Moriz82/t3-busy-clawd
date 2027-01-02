import { chance } from './faces.js'
import { GROWN, HAIR, HAIR_COLORS } from './hair.js'
import { compileSkin } from './shapes.js'

/**
 * Makes a character into someone in particular. Everything about them follows from a seed, such as the id of an agent: their hair
 * and the color of it, what they wear, and a shade of their own. So two of a kind differ, and the same one always comes back the same.
 */

const CLAWD = { body: '#d97757', hands: '#bf5f3e' }

const TIES = ['#e5484d', '#ffc933', '#3b9eff', '#f58fc0', '#46b96a', '#ffffff', '#9d6bea']

/** Every hat that leaves the hair under it to be seen. The others take its place. */
const OVER_HAIR = ['sprout', 'duck', 'headphones', 'bow', 'flower', 'headband', 'halo', 'crown', 'bunny', 'cat', 'antennae']
const HATS = ['beanie', 'cap', 'beret', 'straw', 'bowler', 'cowboy', 'party', 'propeller', 'top', 'graduate', 'sailor', 'headscarf', 'viking', 'pirate', 'chef', 'hard', 'wizard', 'frog', 'elf', 'nurse', 'jester']
const CLOTHES = [
  'hoodie', 'varsity', 'suit', 'navySuit', 'greySuit', 'brownSuit', 'greenSuit', 'burgundySuit', 'business', 'waistcoat', 'tuxedo', 'hawaii', 'raincoat', 'breton',
  'christmas', 'glitter', 'heart', 'strawberry', 'lab', 'scrubs', 'dungarees', 'apron', 'football', 'hero', 'pyjamas', 'night', 'toolBelt', 'painter',
  'foreman', 'hivis', 'sheriff', 'wizard', 'robe', 'gown', 'karate', 'bathrobe', 'chef', 'welder',
]
/** What comes in every color that hair does, by the colors the engine draws it in: that of the cloth, and a second shade of it if it has one. */
export const DYED = {
  hoodie: ['#8763c4', '#6a48a3'], varsity: ['#c8323c'], raincoat: ['#f9d74c', '#d9982b'], bathrobe: ['#6aabf1'], breton: ['#3f4c6b'], christmas: ['#c8323c'], waistcoat: ['#8f5d3b', '#6b4430'], scrubs: ['#8fd0b1'],
  dungarees: ['#6aabf1', '#3f70b8'], apron: ['#3f70b8'], football: ['#3f70b8'], pyjamas: ['#6aabf1', '#3f70b8'], toolBelt: ['#c8323c', '#9c2430'], glitter: ['#d9982b'], wizard: ['#8763c4'], hawaii: ['#2f9c9c'],
}
/** Ginger is for who asks for it: most of them are close to that color themselves. */
const CLOTH = Object.keys(HAIR_COLORS).filter(name => name !== 'ginger')
/** What goes on or around a face, and what goes around a neck or sits on a shoulder. */
const ON_FACE = ['glasses', 'glasses', 'monocleChain', 'monoclePlain', 'shades', 'hearts', 'cinema', 'patch', 'cheeks', 'moustache', 'beard']
const ON_BODY = ['scarf', 'bowTie', 'tie', 'bandana', 'medal', 'badge', 'stethoscope', 'pencil', 'bird', 'teddy']
/** There is no room for a mouth under these. */
const ON_MOUTH = new Set(['moustache', 'beard', 'redNose', 'whiskers', 'snout', 'beak', 'surgical', 'snorkel'])
export const hasMouth = accessory => !ON_MOUTH.has(accessory)
/** What is worn over the eyes stays where the engine has them, so they cannot wander off behind it. */
const ON_EYES = new Set(['glasses', 'monocleChain', 'monoclePlain', 'monocleGlass', 'shades', 'hearts', 'cinema', 'patch', 'mask', 'snorkel'])
export const isOnEyes = accessory => ON_EYES.has(accessory)

const SHORT = ['crop', 'parted', 'swoop', 'quiff', 'mohawk', 'flattop', 'ahoge', 'tuft', 'bedhead', 'topknot', 'spikes', 'bun']
const ALL = Object.keys(HAIR)

/**
 * How far someone with this avatar can be made into their own. `grows` is what only their kind has on its head without being
 * asked, and comes up `own` of the time. `hair` is what else they may have there, and `keeps` the parts of their drawing that
 * stay anyway: what is on the crown of the head, and what is around it. `likes` is a color that comes up more often.
 */
const KINDS = {
  clawd: { hair: ALL, bald: 0.06 },
  opus: { hair: ALL, likes: 'silver' },
  sonnet: { hair: ALL, own: 0.5, grows: GROWN.crests },
  haiku: { hair: ALL, own: 0.72, grows: GROWN.plants },
  fable: { hair: SHORT, keeps: { around: true }, bald: 0.1 },
  mythos: { hair: ALL, own: 0.5, grows: GROWN.skies },
  grok: { hair: SHORT, keeps: { around: true }, bald: 0.25 },
  deepseek: { keeps: { around: true, crown: true } },
  gx10: { hair: SHORT, keeps: { around: true }, bald: 0.3 },
  opencode: { hair: ALL, keeps: { around: true }, bald: 0.1 },
  generic: { hair: ALL, bald: 0 },
}
/** Someone with a body of their own shape has more of a color of their own, a hat, and something on the face if that is where Clawd's is. Clothes are cut for Clawd. */
const SHAPED = { keeps: { around: true, crown: true }, isShaped: true, faces: ['shades', 'glasses', 'hearts', 'monocleChain', 'cheeks'] }
const DRONE = { ...SHAPED, faces: [] }
for (const id of ['codex', 'astra', 'sol', 'terra', 'luna']) KINDS[id] = KINDS[`${id}-self-made`] = DRONE

/** A number for a name, for everything about it that is left to chance. */
export const numberOf = text => {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619)
  return chance(n, text.length)
}

const channels = color => [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16))
/** How different two colors look, roughly. */
const apart = (one, other) => {
  const [a, b] = [channels(one), channels(other)]
  return Math.hypot(0.55 * (a[0] - b[0]), 0.77 * (a[1] - b[1]), 0.33 * (a[2] - b[2]))
}
const hex = rgb => `#${rgb.map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`

/** A color a little further around the color wheel, and a little lighter or darker. */
function shifted(color, turn, light) {
  const [r, g, b] = channels(color)
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
  const [even, tilt] = [(1 - cos) / 3, sin / Math.sqrt(3)]
  const by = 1 + light
  return hex([r * (cos + even) + g * (even - tilt) + b * (even + tilt), r * (even + tilt) + g * (cos + even) + b * (even - tilt), r * (even - tilt) + g * (even + tilt) + b * (cos + even)].map(n => n * by))
}

const known = new Map()
/** A chat rarely has more agents than this, and what is forgotten is only made again. */
const MOST = 600

/** Something that grows on a head by its name, in one of its sets of colors if it has those. */
function growth(style, nth = 0) {
  if (Object.hasOwn(HAIR, style)) return { art: HAIR[style] }
  const family = Object.values(GROWN).find(({ art }) => Object.hasOwn(art, style))
  return family && { art: family.art[style], colors: family.inks[nth % family.inks.length] }
}

/**
 * Who `seed` is as the avatar `id`: `number` for all that is left to chance as they are drawn, what they `wear`, and `hair` and
 * `tint` for `ownLook`. What they picked themselves is in `choice`, { hair, hairColor, clothes, clothesColor, hat, accessory } by name or null
 * for none, and only what is missing there is left to chance.
 */
export function selfOf(seed, id, choice = {}) {
  const key = `${id}/${seed}/${JSON.stringify(choice)}`
  let self = known.get(key)
  if (self) return self

  const number = numberOf(String(seed))
  let turn = 0
  const roll = () => chance(number, ++turn) / 2 ** 32
  const pick = list => list[Math.floor(roll() * list.length)]
  const kind = KINDS[id] ?? SHAPED

  // Clawd and Opus are close to each other, so neither may stray far.
  const tint = kind.isShaped ? [(roll() - 0.5) * 36, (roll() - 0.5) * 0.24] : [(roll() - 0.5) * 10, (roll() - 0.5) * 0.12]
  const wears = {}
  if (!kind.isShaped && roll() < 0.92) wears.clothes = pick(CLOTHES)
  const luck = roll()
  if (luck < 0.36) wears.accessory = pick(kind.faces ?? ON_FACE)
  else if (luck < 0.56 && !kind.isShaped) wears.accessory = pick(ON_BODY)
  const hatted = roll()
  if (hatted < (kind.isShaped ? 0.4 : 0.14)) wears.hat = pick(HATS)
  else if (hatted < (kind.isShaped ? 0.6 : 0.3)) wears.hat = pick(OVER_HAIR)

  let hair = null
  if (kind.grows && roll() < kind.own) hair = growth(pick(Object.keys(kind.grows.art)), Math.floor(roll() * 60))
  else if (kind.hair && roll() >= (kind.bald ?? 0)) hair = growth(pick(kind.hair))
  const color = roll() < 0.22 && kind.likes ? kind.likes : roll()
  const tie = pick(TIES)
  const cloth = roll() < 0.85 ? pick(CLOTH) : null

  // Nobody picks a hairstyle to have it under a hat.
  if (choice.hair !== undefined) delete wears.hat
  for (const slot of ['hat', 'accessory', ...(kind.isShaped ? [] : ['clothes'])]) {
    if (choice[slot] === null) delete wears[slot]
    else if (choice[slot] !== undefined) wears[slot] = choice[slot]
  }
  if (choice.hair !== undefined && !kind.isShaped) hair = choice.hair === null ? null : (growth(choice.hair, number) ?? hair)
  if (hair) hair = { ...hair, color: Object.hasOwn(HAIR_COLORS, choice.hairColor ?? '') ? choice.hairColor : color, isPicked: choice.hairColor !== undefined, tie }

  const dye = Object.hasOwn(DYED, wears.clothes ?? '') ? (HAIR_COLORS[choice.clothesColor ?? cloth] ?? null) : null
  self = { number, tint, wears, dye, hair, kind, isOverHair: OVER_HAIR.includes(wears.hat), looks: new WeakMap() }
  if (known.size >= MOST) known.clear()
  known.set(key, self)
  return self
}

const drawnHair = new Map()
/** The pieces of a hairstyle in its colors: on the head, which a hat takes the place of, down its sides, and on the forehead. */
function grown({ art, colors }) {
  const key = `${art.join()}${Object.values(colors).join()}`
  let pieces = drawnHair.get(key)
  if (!pieces) {
    if (drawnHair.size >= MOST) drawnHair.clear()
    drawnHair.set(key, (pieces = compileSkin({ colors: { ...CLAWD, ...colors }, art })))
  }
  return pieces
}

/** A copy of `look` from compileSkin, or of Clawd for null, as the one it is on. A sheet of pictures stays as it was drawn. */
export function ownLook(look, self) {
  if (look !== null && 'rows' in look) return look
  const skin = look ?? PLAIN
  let own = self.looks.get(skin)
  if (own) return own

  const { kind, hair, tint, wears, isOverHair } = self
  const shade = color => (color ? shifted(color, ...tint) : color)
  const shadeAll = parts => parts && parts.map(part => part.with(4, shade(part[4])))
  const body = shade(skin.body)
  let [around, crown, front] = [shadeAll(skin.around), shadeAll(skin.crown), shadeAll(skin.front)]
  if (hair) {
    let { colors } = hair
    if (!colors || hair.isPicked) {
      // Nobody has hair in the color of their face, unless they ask for it.
      const fits = Object.values(HAIR_COLORS).filter(([main]) => apart(main, body) > 42)
      const [a, b, c] = typeof hair.color === 'string' ? HAIR_COLORS[hair.color] : fits[Math.floor(hair.color * fits.length)]
      colors = colors ? { ...colors, a, b } : { a, b, c, r: hair.tie }
    }
    const own = grown({ art: hair.art, colors })
    around = [...own.around, ...(kind.keeps?.around ? around : [])]
    crown = own.crown
    front = [...front, ...own.front]
  } else if (kind.hair) crown = []
  // What is left of the hair under a hat is at its sides.
  if (wears.hat && isOverHair) [around, crown] = [[...crown, ...around], []]
  own = { ...skin, body, hands: shade(skin.hands), arms: shade(skin.arms), feet: shadeAll(skin.feet), cut: shadeAll(skin.cut), around, crown, front }
  self.looks.set(skin, own)
  return own
}
const PLAIN = compileSkin({ colors: CLAWD })
