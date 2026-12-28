/** Which thread is on screen, and whether that thread earns the hyperspace visuals. */

const NON_THREAD_ROUTES = new Set(['draft', 'settings'])

/**
 * T3 Code routes threads as /<environment>/<thread> or /linked/<via>/<environment>/<thread>.
 * The desktop app keeps that route in location.hash; the web app keeps it in location.pathname.
 */
export function threadIdFromLocation({ pathname = '', hash = '' }) {
  const route = hash.startsWith('#/') ? hash.slice(1) : pathname
  const parts = route.split(/[?#]/)[0].split('/').filter(Boolean)
  const isThread = parts[0] === 'linked' ? parts.length === 4 : parts.length === 2 && !NON_THREAD_ROUTES.has(parts[0])
  if (!isThread) return null
  try {
    return decodeURIComponent(parts.at(-1))
  } catch {
    return null
  }
}

export function hyperspaceShouldRun(cfg, state) {
  if (cfg.style === 'off') return false
  return Boolean(
    cfg.previewMode ||
      cfg.trigger === 'always' ||
      (state.ultracode && state.working) ||
      state.workflows?.length > 0 ||
      (cfg.trigger === 'auto' && state.activeSubagentCount >= 2),
  )
}

export function hyperspaceTitle(state) {
  if (state.workflows?.length > 0) return 'WORKFLOW'
  return state.ultracode ? 'ULTRACODE' : 'SWARM'
}
