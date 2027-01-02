import { ACTIONS } from '../activity.mjs'

const DEFAULT_QUIPS = [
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

export function formatCompactTokens(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return null
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

export function formatElapsedClock(startedAtMs, nowMs) {
  if (!startedAtMs || !Number.isFinite(startedAtMs)) return ''
  const sec = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`
}

export function resolveQuips(tickerCfg) {
  const custom = Array.isArray(tickerCfg?.customQuips)
    ? tickerCfg.customQuips.map(q => String(q ?? '').trim()).filter(Boolean)
    : []
  if (tickerCfg?.excludeDefaults) {
    return custom.length > 0 ? custom : ['Working...']
  }
  return [...custom, ...DEFAULT_QUIPS]
}

/** What is being done, for beside the quip. Null while there is nothing to add to it. */
export function tickerAction(state) {
  const action = ACTIONS[state.action]
  if (state.action === 'refused') return action.label
  if (!state.working || !action || action.group === 'Resting' || state.action === 'think') return null
  // The page can notice work or a question before the telemetry does; then toolLabel is still about something else.
  const stale = action.group === 'Needs you' || !state.toolLabel || state.toolLabel === ACTIONS.idle.label
  return stale ? action.label : state.toolLabel
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text
}

/**
 * Claude-style status ticker + live token counter.
 * Never mutates the interior of [data-chat-composer-form="true"]; all placements sit around or on top of it:
 * - 'top-left' (default): perched on the top-left rim above the composer box (mirroring Clawd on the right)
 * - 'below-bar': compact status strip sitting flush below the composer box on the left
 * - 'floating-hud': floating glass pill bottom-left of the chat canvas
 * - 'hidden': disabled
 */
export class StatusTickerController {
  constructor() {
    this.el = null
    this.dotEl = null
    this.quipEl = null
    this.actionEl = null
    this.tokEl = null
    this.timeEl = null
    this.placement = null
    this.mountHost = null
    this.quipIndex = 0
    this.lastRotateAt = 0
    this.localWorkStart = null
    this.wasWorking = false
    this.lastLiftAt = 0
  }

  ensureElement() {
    if (this.el) return this.el
    const wrap = document.createElement('div')
    wrap.className = 't3bc-ticker'
    wrap.setAttribute('data-t3bc-ticker', 'true')

    const dot = document.createElement('span')
    dot.className = 't3bc-ticker-dot'

    const quip = document.createElement('span')
    quip.className = 't3bc-ticker-quip'
    quip.textContent = 'Ready'

    const action = document.createElement('span')
    action.className = 't3bc-ticker-action'

    const sep1 = document.createElement('span')
    sep1.className = 't3bc-ticker-sep'
    sep1.textContent = '·'

    const tok = document.createElement('span')
    tok.className = 't3bc-ticker-tokens'

    const time = document.createElement('span')
    time.className = 't3bc-ticker-time'

    wrap.append(dot, quip, action, sep1, tok, time)
    this.el = wrap
    this.dotEl = dot
    this.quipEl = quip
    this.actionEl = action
    this.sepEl = sep1
    this.tokEl = tok
    this.timeEl = time
    return wrap
  }

  unmount() {
    if (this.el && this.el.parentNode) {
      this.el.parentNode.removeChild(this.el)
    }
    this.mountHost = null
    this.placement = null
  }

  ensureMounted(pane, composerAnchor, composerForm, placement) {
    const el = this.ensureElement()
    if (!pane || !composerForm || placement === 'hidden') {
      this.unmount()
      return false
    }

    const effective = placement === 'bottom-bar' ? 'below-bar' : placement
    el.dataset.placement = effective

    if (effective === 'top-left' || effective === 'below-bar') {
      const host = composerAnchor || composerForm.parentElement
      if (!host) return false
      if (this.el.parentNode !== host || this.placement !== effective) {
        if (effective === 'below-bar') {
          host.appendChild(el)
        } else {
          host.appendChild(el)
        }
        this.mountHost = host
        this.placement = effective
      }
      return true
    }

    if (effective === 'floating-hud') {
      if (this.el.parentNode !== pane || this.placement !== effective) {
        pane.appendChild(el)
        this.mountHost = pane
        this.placement = effective
      }
      return true
    }

    return false
  }

  /** Goes above Clawd and his helpers where the message box is too narrow for both side by side. */
  liftOver(stageEl) {
    const mine = this.el.getBoundingClientRect()
    const stage = stageEl?.isConnected ? stageEl.getBoundingClientRect() : null
    const overlaps = stage !== null && mine.left < stage.right && stage.left < mine.right
    // The upper half of the stage is only headroom for props and confetti, unless a crowd stands there.
    const crowd = stageEl?.querySelector('.t3bc-crowd-canvas')?.offsetHeight ?? 0
    this.el.style.setProperty('--t3bc-lift', overlaps ? `${Math.round(Math.max(stage.height * 0.52, crowd))}px` : '0px')
  }

  update({ pane, composerAnchor, composerForm, config, state, nowMs, stageEl }) {
    const cfg = config?.ticker || {}
    const placement = cfg.enabled === false ? 'hidden' : cfg.placement || 'top-left'

    if (placement === 'hidden' || !pane || !composerForm) {
      this.unmount()
      return
    }

    if (!this.ensureMounted(pane, composerAnchor, composerForm, placement)) return

    const working = Boolean(state.working)
    const wallNow = Date.now()
    if (working && !this.wasWorking) {
      const parsedStart = state.startedAt ? Date.parse(state.startedAt) : NaN
      this.localWorkStart = Number.isFinite(parsedStart) ? parsedStart : wallNow
      this.lastRotateAt = 0
    } else if (working && state.startedAt) {
      const parsedStart = Date.parse(state.startedAt)
      if (Number.isFinite(parsedStart)) this.localWorkStart = parsedStart
    } else if (!working) {
      this.localWorkStart = null
    }
    this.wasWorking = working

    const quips = resolveQuips(cfg)
    const rotateMs = Math.max(1500, (Number(cfg.rotateSec) || 4.5) * 1000)
    if (working && nowMs - this.lastRotateAt >= rotateMs) {
      this.lastRotateAt = nowMs
      if (quips.length > 1) {
        this.quipIndex = (this.quipIndex + 1) % quips.length
      } else {
        this.quipIndex = 0
      }
    }

    const activeQuip = quips[this.quipIndex % quips.length] || 'Clauding...'
    const el = this.el
    el.dataset.working = working ? '1' : '0'
    el.dataset.hyperspace = state.hyperspaceActive ? '1' : '0'
    el.dataset.scene = state.scene || 'idle'

    // The action stands alone when it needs the user; otherwise it follows the quip
    const action = tickerAction(state)
    const needsUser = action !== null && ACTIONS[state.action].group === 'Needs you'
    this.quipEl.style.display = needsUser ? 'none' : ''
    setText(this.actionEl, action ?? '')
    this.actionEl.style.display = action ? '' : 'none'
    el.dataset.refused = state.action === 'refused' ? '1' : '0'
    if (working) {
      setText(this.quipEl, activeQuip)
    } else if (state.action === 'refused') {
      setText(this.quipEl, 'Mwahaha!')
    } else if (state.celebrating) {
      setText(this.quipEl, 'Cooked!')
    } else {
      setText(this.quipEl, 'Idle')
    }

    // Tokens readout
    let tokenText = ''
    const tooltipParts = [action ?? (working ? ACTIONS.think.label : 'Ready')]
    const tok = state.tokens || {}
    if (cfg.showTokens !== false) {
      const inStr = formatCompactTokens(tok.inputTokens)
      const outStr = formatCompactTokens(tok.outputTokens)
      const usedStr = formatCompactTokens(tok.usedTokens)
      const maxStr = formatCompactTokens(tok.maxTokens)

      if (inStr && outStr) {
        tokenText = `↓${inStr} ↑${outStr}`
        tooltipParts.push(`Input: ${tok.inputTokens.toLocaleString()} tokens`)
        if (typeof tok.cachedInputTokens === 'number' && tok.cachedInputTokens > 0) {
          tooltipParts.push(`Cached: ${tok.cachedInputTokens.toLocaleString()} tokens`)
        }
        tooltipParts.push(`Output: ${tok.outputTokens.toLocaleString()} tokens`)
      } else if (usedStr && maxStr) {
        const pct = tok.maxTokens > 0 ? Math.round((tok.usedTokens / tok.maxTokens) * 100) : 0
        tokenText = `${usedStr}/${maxStr} (${pct}%)`
        tooltipParts.push(`Context: ${tok.usedTokens.toLocaleString()} / ${tok.maxTokens.toLocaleString()} (${pct}%)`)
      } else if (usedStr) {
        tokenText = `${usedStr} tok`
        tooltipParts.push(`Tokens: ${tok.usedTokens.toLocaleString()}`)
      }
    }

    if (tokenText) {
      setText(this.tokEl, tokenText)
      this.tokEl.style.display = ''
      this.sepEl.style.display = ''
    } else {
      setText(this.tokEl, '')
      this.tokEl.style.display = 'none'
      this.sepEl.style.display = 'none'
    }

    // Elapsed clock (uses wall-clock Date.now() so ISO startedAt diffs accurately)
    if (cfg.showElapsed !== false && working && this.localWorkStart) {
      const clockStr = formatElapsedClock(this.localWorkStart, wallNow)
      setText(this.timeEl, clockStr)
      this.timeEl.style.display = clockStr ? '' : 'none'
    } else {
      setText(this.timeEl, '')
      this.timeEl.style.display = 'none'
    }

    if (state.activeSubagentCount > 0) {
      tooltipParts.push(`Active subagents: ${state.activeSubagentCount}`)
    }
    el.title = tooltipParts.join('\n')

    if (this.placement === 'top-left' && nowMs - this.lastLiftAt > 400) {
      this.lastLiftAt = nowMs
      this.liftOver(stageEl)
    }
  }
}
