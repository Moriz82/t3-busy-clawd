import { ACTIONS } from '../activity.mjs'
import { dressEveryone, setCustomAvatars } from '../avatars/index.js'
import { hyperspaceShouldRun, modelOnScreen, threadIdFromLocation } from './scope.js'
import { RetroSoundEngine } from './audio.js'
import { ClawdCanvasController } from './clawd-canvas.js'
import { HyperspaceAndRainController } from './hyperspace.js'
import { NativeSettingsController } from './settings-panel.js'
import { HYPERSPACE_CSS } from './styles-hyperspace.js'
import { SETTINGS_CSS } from './styles-settings.js'
import { STAGE_CSS } from './styles-stage.js'
import { StatusTickerController } from './ticker.js'

function detectDomSignals(pane, composerForm) {
  let workingDom = false
  let sceneDom = null
  let domSubagentCount = 0

  if (pane) {
    if (
      pane.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation')
    ) {
      workingDom = true
      sceneDom = 'shielded'
    } else if (pane.querySelector('[data-streaming]')) {
      workingDom = true
      sceneDom = 'reply'
    } else if (
      pane.querySelector(
        '[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed',
      ) ||
      composerForm?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]')
    ) {
      workingDom = true
      sceneDom = 'think'
    }

    const activeCards = pane.querySelectorAll(
      '[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])',
    ).length
    const panelActive = document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length
    const hasNowLineSubs = Boolean(pane.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'))
    domSubagentCount = Math.max(activeCards, panelActive, hasNowLineSubs ? 1 : 0)
  }

  // Detect active Matrix theme via CSS variable tag OR telemetry activeThemeId
  const tagVal = (getComputedStyle(document.documentElement).getPropertyValue('--t3bc-theme-tag') || '').replace(/["'\s]/g, '')
  const isMatrixCss = tagVal === 'matrix'

  return { workingDom, sceneDom, domSubagentCount, isMatrixCss }
}

function bootBusyClawdRenderer() {
  if (typeof window === 'undefined') return
  if (typeof window.__T3BC_DESTROY__ === 'function') {
    try {
      window.__T3BC_DESTROY__()
    } catch {}
  }
  if (window.__T3BC_PLUGIN_V1__) return
  window.__T3BC_PLUGIN_V1__ = true

  let destroyed = false
  let rafId = null
  let pollTimer = null
  let sseReconnectTimer = null

  const bridgeUrl = (window.__T3BC_BRIDGE_URL__ || 'http://127.0.0.1:4193').replace(/\/+$/, '')

  // Inject plugin CSS
  if (!document.getElementById('t3bc-plugin-style')) {
    const style = document.createElement('style')
    style.id = 't3bc-plugin-style'
    style.textContent = STAGE_CSS + HYPERSPACE_CSS + SETTINGS_CSS
    document.head.appendChild(style)
  }

  let config = {
    themeId: 't3-busy-clawd',
    base: 't3-code',
    fx: 'none',
    him: {},
    minis: [{}, {}, {}, {}, {}],
    idle: 'default',
    computer: 0,
    size: 100,
    position: 'right',
    showMinis: true,
    maxMinis: 4,
    overflowMode: 'swarm',
    avatars: { lead: 'auto', providers: {}, models: {} },
    subagents: { avatarMode: 'auto', avatar: 'clawd', outfitMode: 'squad', size: 100, actOut: true, showNames: false, showStatus: true },
    ticker: { enabled: true, placement: 'top-left', showTokens: true, showElapsed: true, rotateSec: 4.5, excludeDefaults: false, customQuips: [] },
    hyperspace: { style: 'backdrop-rail', trigger: 'ultracode-workflow', opacity: 0.72, warpSpeed: 1, showInteractions: true, previewMode: false },
    effects: {
      enabled: true,
      paperPlanes: true,
      idleLife: true,
      interactive: true,
      celebrations: true,
      evilMode: true,
      intensityScaling: true,
      matrixRain: 'auto',
      matrixRainOpacity: 0.24,
      sound: false,
      soundVolume: 0.25,
    },
  }
  let catalog = null
  const IDLE_TELEMETRY = {
    working: false,
    scene: 'idle',
    action: 'idle',
    actionDetail: null,
    actionId: null,
    events: [],
    driver: null,
    provider: null,
    model: null,
    toolLabel: 'Standing by',
    startedAt: null,
    activeSubagentCount: 0,
    totalActiveSubagents: 0,
    activeSubagents: [],
    tokens: {},
    workflows: [],
    interactions: [],
    ultracode: false,
    activityIntensity: 0,
    activeThemeId: null,
  }
  let telemetry = IDLE_TELEMETRY
  let threadId = threadIdFromLocation(location)
  let mergedState = { ...telemetry, hyperspaceActive: false, isMatrixTheme: false }

  const sound = new RetroSoundEngine()
  const ticker = new StatusTickerController()
  const hyperspace = new HyperspaceAndRainController()

  let settingsCtrl = null
  const clawd = new ClawdCanvasController({
    sound,
    onOpenSettings: () => settingsCtrl?.openNativeTab(),
    onToggleHyperspacePreview: () => {
      config = {
        ...config,
        hyperspace: { ...config.hyperspace, previewMode: !config.hyperspace?.previewMode },
      }
      fetch(`${bridgeUrl}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      }).catch(() => {})
    },
  })

  settingsCtrl = new NativeSettingsController({
    bridgeUrl,
    getConfig: () => config,
    setConfig: next => {
      config = next
      syncPluginFlag()
    },
    getCatalog: () => catalog,
    getState: () => mergedState,
    sound,
  })

  function syncPluginFlag() {
    if (config?.effects?.enabled === false) {
      delete document.documentElement.dataset.t3bcPlugin
    } else {
      document.documentElement.dataset.t3bcPlugin = '1'
    }
  }
  syncPluginFlag()

  // Initial fetch of config
  fetch(`${bridgeUrl}/api/state`)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data?.config) {
        config = data.config
        syncPluginFlag()
        if (settingsCtrl.active) settingsCtrl.renderPanel()
      }
    })
    .catch(() => {})

  function loadCatalog() {
    fetch(`${bridgeUrl}/api/catalog`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data) {
          catalog = data
          if (settingsCtrl.active) settingsCtrl.renderPanel()
        }
      })
      .catch(() => {})
  }

  // The user's own sprites, sent again whenever one is added or removed
  function loadCustomSprites() {
    fetch(`${bridgeUrl}/api/sprites`)
      .then(r => (r.ok ? r.json() : null))
      .then(async data => {
        if (!data) return
        await setCustomAvatars(data.sprites)
        if (settingsCtrl.active) settingsCtrl.renderPanel()
      })
      .catch(() => {})
  }

  // Live SSE config stream so edits in standalone GUI or another window update immediately
  let sse = null
  function connectSse() {
    try {
      sse = new EventSource(`${bridgeUrl}/api/events`)
      // Each time the bridge is back, not only at the start: without the catalog the settings page is empty.
      sse.addEventListener('open', () => {
        loadCatalog()
        loadCustomSprites()
      })
      sse.addEventListener('config', ev => {
        try {
          const parsed = JSON.parse(ev.data)
          if (parsed && typeof parsed === 'object') {
            config = parsed
            syncPluginFlag()
            if (settingsCtrl.active) settingsCtrl.renderPanel()
          }
        } catch {}
      })
      sse.addEventListener('sprites', loadCustomSprites)
      sse.onerror = () => {
        try { sse.close() } catch {}
        if (!destroyed) sseReconnectTimer = setTimeout(connectSse, 4000)
      }
    } catch {}
  }
  connectSse()

  // Telemetry poller (~750ms, pauses when window hidden)
  let pollInFlight = false
  async function pollTelemetry() {
    if (destroyed || document.hidden || pollInFlight) return
    pollInFlight = true
    const polledThreadId = threadId
    try {
      const r = await fetch(`${bridgeUrl}/api/telemetry?threadId=${encodeURIComponent(polledThreadId ?? '')}`)
      if (r.ok) {
        const next = await r.json()
        if (polledThreadId === threadId) telemetry = next
      }
    } catch {}
    pollInFlight = false
    if (polledThreadId !== threadId) pollTelemetry()
  }
  pollTelemetry()
  pollTimer = setInterval(pollTelemetry, 750)

  // Observe Settings sidebar mounting quickly on SPA route transitions
  const mo = new MutationObserver(() => {
    if (!destroyed) settingsCtrl.scanAndMount()
  })
  mo.observe(document.body, { childList: true, subtree: true })

  // Main lightweight RAF visual loop
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let wasHyperspace = false
  let wasRefused = false

  function loop(nowMs) {
    if (destroyed) return
    if (!document.hidden) {
      const currentThreadId = threadIdFromLocation(location)
      if (currentThreadId !== threadId) {
        threadId = currentThreadId
        telemetry = { ...IDLE_TELEMETRY, activeThemeId: telemetry.activeThemeId }
        pollTelemetry()
      }

      const pane = document.querySelector('[data-chat-canvas]') || document.querySelector('[data-side-chat-pane]')
      const composerForm = pane?.querySelector('[data-chat-composer-form="true"]') || document.querySelector('[data-chat-composer-form="true"]')
      const composerAnchor = composerForm?.closest('[data-slot="composer-host"] > div') || composerForm?.parentElement || null

      const dom = detectDomSignals(pane, composerForm)
      const activeSubs = Math.max(Number(telemetry.activeSubagentCount) || 0, dom.domSubagentCount)
      const working = Boolean(telemetry.working || dom.workingDom)
      const scene = dom.sceneDom === 'shielded' ? 'shielded' : telemetry.working ? telemetry.scene : dom.sceneDom || telemetry.scene || 'idle'

      const domAction = { shielded: 'approval', reply: 'reply', think: 'think' }[dom.sceneDom]
      const seen = dom.sceneDom === 'shielded' && ACTIONS[telemetry.action]?.scene !== 'shielded' ? 'approval' : telemetry.working ? telemetry.action : domAction || telemetry.action || 'idle'

      // Off in the settings, or petted since: then he takes it calmly.
      const action = seen === 'refused' && (config?.effects?.evilMode === false || clawd.forgiven === telemetry.actionId) ? 'idle' : seen
      if (action === 'refused' && !wasRefused) sound.play('refused', config)
      wasRefused = action === 'refused'

      const hyperspaceActive = hyperspaceShouldRun(config?.hyperspace || {}, {
        ...telemetry,
        working,
        activeSubagentCount: activeSubs,
      })

      if (hyperspaceActive && !wasHyperspace) {
        sound.play('hyperspace', config)
      }
      wasHyperspace = hyperspaceActive

      const isMatrixTheme = Boolean(dom.isMatrixCss || telemetry.activeThemeId === 'matrix')

      mergedState = {
        ...telemetry,
        threadId,
        model: telemetry.model ?? modelOnScreen(composerForm),
        working,
        scene,
        action,
        activeSubagentCount: activeSubs,
        ultracode: telemetry.ultracode || Boolean(config?.hyperspace?.previewMode),
        hyperspaceActive,
        isMatrixTheme,
        celebrating: nowMs < clawd.celebrateUntil,
      }

      const reducedMotion = Boolean(reducedMotionQuery.matches)
      dressEveryone(config?.avatars?.dressAll)

      if (config?.effects?.enabled === false) {
        clawd.unmount()
        ticker.unmount()
        hyperspace.destroy()
      } else {
        clawd.update({ composerAnchor, config, state: mergedState, nowMs, reducedMotion })
        ticker.update({ pane, composerAnchor, composerForm, config, state: mergedState, nowMs, stageEl: clawd.wrapEl })
        hyperspace.update({ pane, composerAnchor, config, state: mergedState, nowMs, reducedMotion, target: clawd.hitEl })
      }
      settingsCtrl.scanAndMount()
    }
    if (!destroyed) rafId = requestAnimationFrame(loop)
  }

  rafId = requestAnimationFrame(loop)

  window.__T3BC_DESTROY__ = () => {
    destroyed = true
    if (rafId) cancelAnimationFrame(rafId)
    if (pollTimer) clearInterval(pollTimer)
    if (sseReconnectTimer) clearTimeout(sseReconnectTimer)
    try { sse?.close() } catch {}
    try { mo.disconnect() } catch {}
    try { clawd.unmount() } catch {}
    try { ticker.unmount() } catch {}
    try { hyperspace.destroy() } catch {}
    try { settingsCtrl.deactivateTab() } catch {}
    for (const el of document.querySelectorAll('[data-t3bc-settings-nav-item="true"], #t3bc-native-settings-panel')) {
      el.remove()
    }
    document.getElementById('t3bc-plugin-style')?.remove()
    delete document.documentElement.dataset.t3bcPlugin
    delete window.__T3BC_PLUGIN_V1__
    delete window.__T3BC_DESTROY__
  }

  // Expose debug/test hook for verification
  window.__T3BC_RUNTIME__ = {
    getConfig: () => config,
    getState: () => mergedState,
    openSettings: () => settingsCtrl.openNativeTab(),
    pet: () => clawd.hitEl?.click(),
    destroy: () => window.__T3BC_DESTROY__?.(),
  }
}

bootBusyClawdRenderer()
