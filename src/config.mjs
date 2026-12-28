import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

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
  autoApply: true,
  favorites: [],
}

export function getConfigPath() {
  const xdg = process.env.XDG_CONFIG_HOME
  const root = xdg ? join(xdg, 't3-busy-clawd') : join(homedir(), '.config', 't3-busy-clawd')
  return join(root, 'config.json')
}

export function loadConfig() {
  const path = getConfigPath()
  if (!existsSync(path)) return structuredClone(DEFAULT_CONFIG)
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'))
    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      him: parsed?.him && typeof parsed.him === 'object' ? parsed.him : {},
      minis: Array.isArray(parsed?.minis)
        ? [0, 1, 2, 3, 4].map(i => (parsed.minis[i] && typeof parsed.minis[i] === 'object' ? parsed.minis[i] : {}))
        : [{}, {}, {}, {}, {}],
      favorites: Array.isArray(parsed?.favorites) ? parsed.favorites : [],
    }
  } catch {
    return structuredClone(DEFAULT_CONFIG)
  }
}

export function saveConfig(next) {
  const path = getConfigPath()
  mkdirSync(dirname(path), { recursive: true })
  const merged = {
    ...structuredClone(DEFAULT_CONFIG),
    ...next,
  }
  writeFileSync(path, JSON.stringify(merged, null, 2) + '\n', 'utf8')
  return merged
}
