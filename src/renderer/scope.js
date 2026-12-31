/** Which thread is on screen, and whether that thread earns the hyperspace visuals. */

const NON_THREAD_ROUTES = new Set(['draft', 'settings'])

/** The desktop app keeps its route in location.hash; the web app keeps it in location.pathname. */
export function routeFromLocation({ pathname = '', hash = '' }) {
  return hash.startsWith('#/') ? hash.slice(1).split(/[?#]/)[0] : pathname
}

/** T3 Code routes threads as /<environment>/<thread> or /linked/<via>/<environment>/<thread>. */
export function threadIdFromLocation(location) {
  const parts = routeFromLocation(location).split('/').filter(Boolean)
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

/** A system that is set to reduce motion keeps hyperspace off, unless the user wants to see it all the same. */
export const hyperspaceMayMove = (cfg, reducedMotion) => !reducedMotion || cfg.ignoreReducedMotion === true

export function hyperspaceTitle(state) {
  if (state.workflows?.length > 0) return 'Workflow'
  return state.ultracode ? 'Ultracode' : 'Agents at work'
}

/**
 * The model's name on the message box, such as 'Opus 5.6'. The bridge knows only this computer's threads, so for a thread on a
 * linked machine, or while the bridge is off, this is all there is to go by.
 */
export function modelOnScreen(composerForm) {
  return composerForm?.querySelector('[data-chat-provider-model-picker-label]')?.textContent.trim() || null
}

/**
 * T3 Code's own number of active subagents for the open thread, the one it shows on the thread in the sidebar. The message box's
 * component has it for every thread, also one on a linked machine. React keeps two versions of each component, and only the one
 * that is reached from the root down is what is on the screen.
 */
export function agentsOnScreen(composerForm, threadId) {
  const path = []
  const key = Object.keys(composerForm ?? {}).find(name => name.startsWith('__reactFiber$'))
  for (let fiber = composerForm?.[key]; fiber; fiber = fiber.return) path.unshift(fiber)
  let at = path.shift()?.stateNode.current
  let count = 0
  for (const step of path) {
    at = at?.child
    while (at && at !== step && at !== step.alternate) at = at.sibling
    const thread = at?.memoizedProps?.activeThread
    if (thread?.id === threadId) count = thread.runningSubagentCount ?? 0
  }
  return count
}
