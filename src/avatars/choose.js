import { WARDROBE } from '../vendor-engine.mjs'
import { MOOD_IDS } from './faces.js'
import { GROWN, HAIR, HAIR_COLORS } from './hair.js'

/**
 * Finds what an agent means by "a pink mohawk" or "navy suit". It may say that in its own words, so that the list of everything
 * there is does not have to be in the context of every agent. Runs in the bridge.
 */

const HEADS = {
  wild: 'wild mad einstein scientist fluffy windswept', crop: 'crop cropped short buzz crew cut neat tidy clean', parted: 'parted part middle center centre curtain',
  swoop: 'swoop side swept sideswept fringe bang emo', quiff: 'quiff pompadour slick slicked back elvis greaser', spikes: 'spike spiky spiked anime punk', mohawk: 'mohawk fauxhawk',
  bob: 'bob', long: 'long straight flowing', bowl: 'bowl beatles', bun: 'bun', buns: 'space double twin odango bun', ponytail: 'ponytail pony tail', pigtails: 'pigtail twintail twin tail pig',
  braids: 'braid braided plait', afro: 'afro', curls: 'curl curly ringlet perm wavy wave', flattop: 'flat flattop hightop fade', ahoge: 'ahoge cowlick strand', dreads: 'dread dreadlock loc',
  tuft: 'tuft baby', sides: 'balding old grandpa monk receding thin', bedhead: 'bed bedhead messy tousled shaggy unkempt', topknot: 'topknot knot top samurai man bun manbun',
  curl: 'feather', fan: 'feather crest fan', cockatoo: 'cockatoo parrot crest', quills: 'quill porcupine', fluff: 'down chick', plume: 'plume',
  leaves: 'leaf leave', daisy: 'daisy flower sunflower blossom', tulip: 'tulip', fern: 'fern', grass: 'grass', cactus: 'cactus', shrooms: 'mushroom shroom toadstool', bush: 'bush hedge shrub', berry: 'berry twig',
  crescent: 'crescent horn', star: 'star', planet: 'planet saturn', moon: 'moon', comet: 'comet meteor', constellation: 'constellation star galaxy',
}
const COLORS = {
  silver: 'silver grey gray white snow', black: 'black dark raven charcoal ink jet', brown: 'brown brunette chestnut auburn chocolate', blonde: 'blonde blond yellow golden gold mustard sandy honey', platinum: 'platinum cream ash ivory beige tan khaki', ginger: 'ginger orange copper rust rusty amber',
  crimson: 'crimson red burgundy maroon scarlet wine', pink: 'pink rose magenta coral peach', purple: 'purple violet lavender lilac indigo plum', blue: 'blue cyan sky azure', navy: 'navy midnight', teal: 'teal turquoise aqua',
  green: 'green lime emerald olive moss mossy forest', mint: 'mint seafoam',
}
/** Other words for what is in the wardrobe, next to the names it has there. */
const MORE = {
  clothes: {
    suit: 'formal blazer', brownSuit: 'tweed professor', navySuit: 'blue', greySuit: 'gray', burgundySuit: 'red', tuxedo: 'tux', waistcoat: 'vest', hoodie: 'sweatshirt hooded', breton: 'sweater pullover stripe sailor turtleneck cardigan knit knitted longsleeve', varsity: 'bomber letterman leather biker',
    lab: 'scientist science doctor pharmacist', scrubs: 'medic surgeon nurse', dungarees: 'overall denim jean farmer gardener', hivis: 'safety inspector vis marshal construction visibility', sheriff: 'western cowboy', wizard: 'mage witch sorcerer magic',
    karate: 'gi martial ninja judo kimono samurai', hawaii: 'hawaiian aloha tropical beach floral', bathrobe: 'dressing', robe: 'king queen cloak cape', gown: 'judge academic scholar graduate', hero: 'super cape', pyjamas: 'pajama pj sleepwear',
    night: 'pajama galaxy starry space', toolBelt: 'flannel plaid lumberjack checked', painter: 'artist', glitter: 'sequin sparkly disco gold', heart: 'tshirt tee love', bee: 'beekeeper apiarist honey', football: 'soccer jersey sport', space: 'astronaut spacesuit',
    dino: 'dinosaur', box: 'robot', apron: 'baker barista', chef: 'cook', raincoat: 'rain trench detective inspector overcoat parka anorak windbreaker', skeleton: 'bone', duckling: 'duck', fleece: 'cozy cosy sheep', christmas: 'xmas festive', welder: 'leather blacksmith',
  },
  hat: { cap: 'baseball snapback', beanie: 'woolly knit', hard: 'helmet construction hardhat headlamp miner', graduate: 'mortarboard', bunny: 'rabbit', bulb: 'lightbulb idea', headphones: 'headset', bow: 'ribbon hairbow', cow: 'devil demon', bowler: 'detective deerstalker fedora trilby', top: 'tophat victorian', halo: 'angel', space: 'astronaut', party: 'birthday', hen: 'chicken' },
  accessory: { glasses: 'spectacle specs nerdy reading eyeglasses goggle', shades: 'sun cool', cinema: 'movie', moustache: 'mustache', redNose: 'clown', medal: 'award stopwatch whistle', monocleGlass: 'magnifying magnifier loupe glass', cheeks: 'blush freckle', surgical: 'mask', patch: 'eye', bandana: 'bandanna kerchief', badge: 'id lanyard', bird: 'parrot', teddy: 'bear', stethoscope: 'doctor', monoclePlain: 'monocle', pencil: 'pen quill paintbrush brush', wings: 'fairy' },
}
const MOODS = {
  happy: 'happy glad good cheerful smile smiling joy joyful pleased yay', excited: 'excited hyped thrilled eager pumped starstruck amazed', loving: 'love loving adore heart grateful thankful', amused: 'laugh laughing amused lol funny giggle',
  content: 'content calm peaceful serene relaxed zen relieved satisfied chill cozy', sad: 'sad down unhappy disappointed cry crying tear gloomy sorry', angry: 'angry mad furious annoyed irritated grumpy rage', tired: 'tired sleepy exhausted yawn drowsy weary',
  confused: 'confused puzzled perplexed unsure lost huh baffled', surprised: 'surprised shocked wow astonished stunned whoa', scared: 'scared afraid terrified panic panicked fear', smug: 'smug sly mischievous cheeky wink winking sassy cool confident',
  shy: 'shy embarrassed bashful blush sheepish awkward', silly: 'silly goofy playful tongue', plain: 'plain neutral blank normal poker deadpan', ponder: 'thinking thoughtful think ponder pondering pensive contemplative', idea: 'idea inspired eureka',
  focus: 'focused focus concentrating concentrated serious', toil: 'determined busy working gritty', strain: 'frustrated strained stressed struggling overwhelmed', tense: 'nervous tense anxious worried uneasy', hunt: 'suspicious skeptical sceptical squint squinting investigating',
  wonder: 'curious interested intrigued fascinated', proud: 'proud victorious accomplished triumphant', bored: 'bored meh waiting', upset: 'dizzy broken error hurt dead upset', plead: 'hopeful pleading puppy please', study: 'reading studious', chat: 'talking chatty',
}
/** These say what kind of thing it is, which is not enough to know which one. */
const VAGUE = new Set(['hat', 'suit', 'shirt', 'jacket', 'jumper', 'coat', 'helmet', 'outfit', 'costume', 'onesie', 'hair', 'style', 'haired', 'ear', 'hood', 'vest', 'cut', 'top', 'big', 'back', 'side', 'tail', 'tie', 'mask'])

/** The words of a name or a wish, without what sets one form of a word apart from another. */
const wordsOf = text =>
  String(text ?? '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/[’']s\b/g, '')
    .match(/[a-z0-9]+/g)
    ?.map(word => (word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word)) ?? []

const listOf = entries => entries.map(([id, text]) => ({ id, words: new Set(wordsOf(text)) }))
const inWardrobe = slot => listOf(Object.entries(WARDROBE[slot]).map(([id, { name }]) => [id, `${id} ${name} ${MORE[slot][id] ?? ''}`]))
const LISTS = {
  hair: listOf(Object.entries(HEADS).filter(([id]) => Object.hasOwn(HAIR, id) || Object.values(GROWN).some(({ art }) => Object.hasOwn(art, id))).map(([id, text]) => [id, `${id} ${text}`])),
  color: listOf(Object.entries(COLORS).filter(([id]) => Object.hasOwn(HAIR_COLORS, id))),
  clothes: inWardrobe('clothes'),
  hat: inWardrobe('hat'),
  accessory: inWardrobe('accessory'),
  mood: listOf(Object.entries(MOODS).filter(([id]) => MOOD_IDS.includes(id))),
}

/** The suits come in colors of their own, and to ask for a color is not to ask for a suit. */
wordsOf(Object.values(COLORS).join(' ')).forEach(word => VAGUE.add(word))

/** The one in a list that has most of these words, and how well it fits, or null. One clear word is enough, and it takes two of the vague ones. What is said first wins a tie. */
function best(list, words, least = 2) {
  let found = null
  for (const { id, words: own } of list) {
    const hits = words.filter(word => own.has(word))
    const fit = hits.reduce((sum, word) => sum + (VAGUE.has(word) ? 1 : 3), 0) + (wordsOf(id).every(word => words.includes(word)) ? 1 : 0)
    const at = words.indexOf(hits[0])
    if (fit >= least && (fit > (found?.fit ?? 0) || (fit === found.fit && at < found.at))) found = { id, fit, hits, at }
  }
  return found
}
const NONE = /^\s*(none|nothing|no|nope|n\/a|bald|shaved|hairless)\W*$|\b(bald|hairless)\b/i
const NO_HAT = /\b(no|without)( an?| any)? hat\b/i
/** "No hat" says what it is not. */
const NOT_THAT = /\b(no|not|without|non)( an?| any| so)? [a-z]+/gi

/**
 * What an agent picked, by name: { hair, hairColor, clothes, clothesColor, hat, accessory, mood }. What it does not want is null,
 * and what it says nothing about, or nobody here has heard of, is left out.
 */
export function understand(wish) {
  const said = Object.fromEntries(['hair', 'clothes', 'extra', 'face'].filter(key => wish[key]?.trim()).map(key => [key, wordsOf(wish[key].replace(NOT_THAT, ''))]))
  const isNone = key => NONE.test(wish[key]) || said[key].length === 0
  const look = {}
  const put = (slot, one) => {
    if (one) look[slot] = one.id
    return one?.hits ?? []
  }
  if (said.hair) {
    if (isNone('hair')) look.hair = null
    else {
      put('hair', best(LISTS.hair, said.hair))
      put('hairColor', best(LISTS.color, said.hair, 1))
    }
  }
  if (said.clothes) {
    if (isNone('clothes')) look.clothes = null
    else {
      put('clothes', best(LISTS.clothes, said.clothes))
      put('clothesColor', best(LISTS.color, said.clothes, 1))
    }
  }
  if (said.extra) {
    if (isNone('extra')) look.hat = look.accessory = null
    else {
      // It may name one of each. The one that fits best has the first pick of the words.
      let words = said.extra
      if (NO_HAT.test(wish.extra)) look.hat = null
      const slots = ['hat', 'accessory'].sort((a, b) => (best(LISTS[b], words)?.fit ?? 0) - (best(LISTS[a], words)?.fit ?? 0))
      for (const slot of slots) {
        const used = put(slot, best(LISTS[slot], words))
        words = words.filter(word => !used.includes(word))
      }
    }
  }
  if (said.face) look.mood = best(LISTS.mood, said.face)?.id ?? null
  return look
}
