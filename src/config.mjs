import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const DEFAULT_QUIPS = [
  'Clauding...',
  'Megacooking...',
  'Orchestrating...',
  'Reticulating...',
  'Synthesizing...',
  'Percolating...',
  'Spelunking...',
  'Architecting...',
  'Choreographing...',
  'Noodling...',
  'Concocting...',
  'Pondering...',
  'Tinkering...',
  'Crunching...',
  'Weaving...',
  'Hyperspacing...',
  'Scheming...',
  'Wrangling...',
  'Simmering...',
  'Manifesting...',
  'Delegating...',
  'Calibrating...',
  'Unravelling...',
  'Juggling...',
  'Refactoring...',
  'Shipping...',
  'Quantumizing...',
  'Marinating...',
  'Compiling...',
  'Beaming...',
  'Brewing...',
  'Vibing...',
]

export const TICKER_PLACEMENTS = ['top-left', 'below-bar', 'floating-hud', 'hidden']
export const HYPERSPACE_STYLES = ['backdrop-rail', 'stage', 'ribbon', 'off']
export const HYPERSPACE_TRIGGERS = ['auto', 'ultracode-workflow', 'always']
export const MATRIX_RAIN_MODES = ['auto', 'on', 'off']

export const SUBAGENT_AVATAR_MODES = ['auto', 'lead', 'fixed']
export const SUBAGENT_OUTFIT_MODES = ['squad', 'own', 'lead', 'none']

export const DEFAULT_CONFIG = {
  themeId: 't3-busy-clawd',
  name: 'Busy Clawd',
  base: 't3-code',
  fx: 'none',
  crew: '',
  him: {},
  minis: [{}, {}, {}, {}, {}],
  idle: 'default',
  computer: 0,
  size: 100,
  position: 'right',
  scale: 2,
  showMinis: true,
  maxMinis: 4,
  overflowMode: 'swarm',
  // Who is drawn. 'auto' follows the thread's provider and model; the maps override that per provider or model.
  avatars: {
    lead: 'auto',
    providers: {}, // provider instance id or driver -> avatar id
    models: {}, // model family ('opus', 'neon', ...) or full model id -> avatar id
    dressAll: false, // outfits also on helpers that have a look of their own; the lead always wears his
  },
  subagents: {
    everyone: false, // true = every agent under the thread, also those its agents started, with no maximum
    avatarMode: 'auto', // auto = each agent's own provider and model, lead = same as the lead, fixed = avatar below
    avatar: 'clawd',
    outfitMode: 'squad', // squad = config.minis, own = hair, clothes and more picked at random for each agent, lead = same as config.him, none = bare
    size: 100, // percent of the normal helper size
    actOut: true, // each helper shows its own current action
    showNames: false,
    showStatus: true,
  },
  autoApply: true,
  favorites: [],
  ticker: {
    enabled: true,
    placement: 'top-left',
    showTokens: true,
    showElapsed: true,
    rotateSec: 4.5,
    excludeDefaults: false,
    customQuips: [],
  },
  hyperspace: {
    style: 'backdrop-rail',
    trigger: 'ultracode-workflow',
    opacity: 0.72,
    warpSpeed: 1.0,
    showInteractions: true,
    ignoreReducedMotion: false, // true = also on a system that is set to reduce motion
    previewMode: false,
  },
  effects: {
    enabled: true,
    paperPlanes: true,
    idleLife: true,
    interactive: true,
    celebrations: true,
    faces: true, // faces that go with what everyone is doing
    evilMode: true,
    intensityScaling: true,
    matrixRain: 'auto',
    matrixRainOpacity: 0.24,
    sound: false,
    soundVolume: 0.25,
  },
}

export function getConfigPath() {
  const xdg = process.env.XDG_CONFIG_HOME
  const root = xdg ? join(xdg, 't3-busy-clawd') : join(homedir(), '.config', 't3-busy-clawd')
  return join(root, 'config.json')
}

function clampNum(v, min, max, fallback) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, n))
}

const AVATAR_ID = /^[a-z0-9][a-z0-9-]{0,63}$/
const avatarId = (value, fallback) => (typeof value === 'string' && AVATAR_ID.test(value) ? value : fallback)
const avatarMap = raw =>
  Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(([, id]) => avatarId(id)).slice(0, 200))

export function normalizeConfig(parsed) {
  const base = structuredClone(DEFAULT_CONFIG)
  if (!parsed || typeof parsed !== 'object') return base

  const rawTicker = parsed.ticker && typeof parsed.ticker === 'object' ? parsed.ticker : {}
  const rawHyper = parsed.hyperspace && typeof parsed.hyperspace === 'object' ? parsed.hyperspace : {}
  const rawFx = parsed.effects && typeof parsed.effects === 'object' ? parsed.effects : {}

  const rawAvatars = parsed.avatars && typeof parsed.avatars === 'object' ? parsed.avatars : {}
  const rawSubs = parsed.subagents && typeof parsed.subagents === 'object' ? parsed.subagents : {}

  const customQuips = Array.isArray(rawTicker.customQuips)
    ? rawTicker.customQuips
        .map(q => String(q ?? '').trim())
        .filter(Boolean)
        .slice(0, 100)
    : []

  return {
    ...base,
    ...parsed,
    him: parsed.him && typeof parsed.him === 'object' ? parsed.him : {},
    minis: Array.isArray(parsed.minis)
      ? [0, 1, 2, 3, 4].map(i => (parsed.minis[i] && typeof parsed.minis[i] === 'object' ? parsed.minis[i] : {}))
      : [{}, {}, {}, {}, {}],
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    avatars: {
      lead: avatarId(rawAvatars.lead, base.avatars.lead),
      providers: avatarMap(rawAvatars.providers),
      models: avatarMap(rawAvatars.models),
      dressAll: rawAvatars.dressAll === true,
    },
    subagents: {
      everyone: rawSubs.everyone === true,
      avatarMode: SUBAGENT_AVATAR_MODES.includes(rawSubs.avatarMode) ? rawSubs.avatarMode : base.subagents.avatarMode,
      avatar: avatarId(rawSubs.avatar, base.subagents.avatar),
      outfitMode: SUBAGENT_OUTFIT_MODES.includes(rawSubs.outfitMode) ? rawSubs.outfitMode : base.subagents.outfitMode,
      size: clampNum(rawSubs.size, 60, 140, base.subagents.size),
      actOut: rawSubs.actOut !== false,
      showNames: Boolean(rawSubs.showNames),
      showStatus: rawSubs.showStatus !== false,
    },
    ticker: {
      enabled: rawTicker.enabled !== false,
      placement:
        rawTicker.placement === 'bottom-bar'
          ? 'below-bar'
          : TICKER_PLACEMENTS.includes(rawTicker.placement)
            ? rawTicker.placement
            : base.ticker.placement,
      showTokens: rawTicker.showTokens !== false,
      showElapsed: rawTicker.showElapsed !== false,
      rotateSec: clampNum(rawTicker.rotateSec, 1.5, 30, base.ticker.rotateSec),
      excludeDefaults: Boolean(rawTicker.excludeDefaults),
      customQuips,
    },
    hyperspace: {
      style: HYPERSPACE_STYLES.includes(rawHyper.style) ? rawHyper.style : base.hyperspace.style,
      trigger: HYPERSPACE_TRIGGERS.includes(rawHyper.trigger) ? rawHyper.trigger : base.hyperspace.trigger,
      opacity: clampNum(rawHyper.opacity, 0.15, 1, base.hyperspace.opacity),
      warpSpeed: clampNum(rawHyper.warpSpeed, 0.3, 3, base.hyperspace.warpSpeed),
      showInteractions: rawHyper.showInteractions !== false,
      ignoreReducedMotion: rawHyper.ignoreReducedMotion === true,
      previewMode: Boolean(rawHyper.previewMode),
    },
    effects: {
      enabled: rawFx.enabled !== false,
      paperPlanes: rawFx.paperPlanes !== false,
      idleLife: rawFx.idleLife !== false,
      interactive: rawFx.interactive !== false,
      celebrations: rawFx.celebrations !== false,
      faces: rawFx.faces !== false,
      evilMode: rawFx.evilMode !== false,
      intensityScaling: rawFx.intensityScaling !== false,
      matrixRain: MATRIX_RAIN_MODES.includes(rawFx.matrixRain) ? rawFx.matrixRain : base.effects.matrixRain,
      matrixRainOpacity: clampNum(rawFx.matrixRainOpacity, 0.05, 0.7, base.effects.matrixRainOpacity),
      sound: Boolean(rawFx.sound),
      soundVolume: clampNum(rawFx.soundVolume, 0.05, 1, base.effects.soundVolume),
    },
  }
}

export function resolveQuipPool(tickerCfg) {
  const custom = Array.isArray(tickerCfg?.customQuips)
    ? tickerCfg.customQuips.map(q => String(q ?? '').trim()).filter(Boolean)
    : []
  if (tickerCfg?.excludeDefaults) {
    return custom.length > 0 ? custom : ['Working...']
  }
  return [...custom, ...DEFAULT_QUIPS]
}

export function loadConfig() {
  const path = getConfigPath()
  if (!existsSync(path)) return structuredClone(DEFAULT_CONFIG)
  try {
    return normalizeConfig(JSON.parse(readFileSync(path, 'utf8')))
  } catch {
    return structuredClone(DEFAULT_CONFIG)
  }
}

export function saveConfig(next) {
  const path = getConfigPath()
  mkdirSync(dirname(path), { recursive: true })
  const merged = normalizeConfig(next)
  writeFileSync(path, JSON.stringify(merged, null, 2) + '\n', 'utf8')
  return merged
}
