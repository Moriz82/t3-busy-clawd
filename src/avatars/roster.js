import { antigravity, antigravitySelfMade } from './looks/antigravity.js'
import { claude } from './looks/claude.js'
import { codex, codexSelfMade } from './looks/codex.js'
import { fable } from './looks/fable.js'
import { haiku } from './looks/haiku.js'
import { mythos } from './looks/mythos.js'
import { opus } from './looks/opus.js'
import { sonnet } from './looks/sonnet.js'

/** A look that a model drew for itself, next to the one it has as a member of its provider's family. */
const selfMade = look => ({ ...look, id: `${look.id}-self-made`, name: `${look.name} (self made)` })

/**
 * Everyone who comes with the plugin. The pictures are read by `compileSkin` in shapes.js: a letter is a dot of two by two of
 * the engine's pixels, and Clawd's body is 12 of those wide.
 */
export const ROSTER = [
  { id: 'clawd', name: 'Clawd', group: 'Claude', about: 'The original, just as he always was.' },
  ...claude,
  ...codex,
  ...antigravity,
  {
    id: 'grok',
    name: 'Grok',
    group: 'Cursor',
    about: 'A lime green visitor with two feelers.',
    colors: { body: '#b5cf3a', hands: '#8ba324', a: '#e4f58a', b: '#8ba324' },
    art: [
      'aa..........aa',
      'aa..........aa',
      '..b........b..',
      '...b......b...',
      '...b......b...',
      '._##########_.',
      '.############.',
      '.##@######@##.',
      '.##@######@##.',
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    group: 'DeepSeek',
    about: 'An anglerfish with its own lamp.',
    colors: { body: '#1d7f86', hands: '#125a61', eyes: '#e9fff2', a: '#fff2a0', b: '#125a61', c: '#4fb3ad', d: '#f4f1ea' },
    art: [
      '.........bbbbb......',
      '........b.....b.....',
      '........b......b....',
      '.......bb......aa...',
      '....############aa..',
      'cc..############....',
      '.ccc##@######@##....',
      '.ccc##@######@##....',
      'cc..############....',
      '....#d#d#dd#d#d#....',
    ],
  },
  {
    id: 'gx10',
    name: 'GX10',
    group: 'GX10',
    about: 'The machine under the desk: fins, vents and lights.',
    colors: { body: '#b08d57', hands: '#836539', a: '#5c4a30', b: '#7ef08a', c: '#d9bb85' },
    art: [
      '..cccccccccccc..',
      'aa############aa',
      '..############..',
      'aa##@######@##aa',
      '..##@######@##..',
      'aa############aa',
      '..#a#a#a#a#bb#..',
      '..#a#a#a#a####..',
    ],
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    group: 'OpenCode',
    about: 'Stands between two brackets.',
    colors: { body: '#c9bda6', hands: '#a19377', a: '#e2703a' },
    art: [
      'aaa..............aaa',
      'aa................aa',
      'aa..############..aa',
      'aa..############..aa',
      'aa..##@######@##..aa',
      'aa..##@######@##..aa',
      'aa..############..aa',
      'aa..############..aa',
      'aa..############..aa',
      'aaa.############.aaa',
    ],
  },
  {
    id: 'generic',
    name: 'Visitor',
    group: 'Other',
    about: 'Whoever this is. For models nobody has met yet.',
    colors: { body: '#8e8ba0', hands: '#6c697e', a: '#6f93e6' },
    art: [
      '....aaaa....',
      '...a...aa...',
      '......aa....',
      '.....aa.....',
      '............',
      '.....aa.....',
      '############',
      '############',
      '##@######@##',
      '##@######@##',
    ],
  },
  ...[opus, sonnet, haiku, fable, mythos, ...codexSelfMade, ...antigravitySelfMade].map(selfMade),
]
