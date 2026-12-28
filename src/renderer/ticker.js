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

/**
 * Claude-style status ticker + live token counter.
 * Supports customizable placement:
 * - 'bottom-bar' (default): inside bottom composer toolbar left of model/mode controls
 * - 'top-left': perched on the top-left rim of the composer box
 * - 'floating-hud': floating glass pill bottom-left of the chat canvas
 * - 'hidden': disabled
 */
export class StatusTickerController {
  constructor() {
    this.el = null
    this.dotEl = null
    this.quipEl = null
    this.tokEl = null
    this.timeEl = null
    this.placement = null
    this.mountHost = null
    this.quipIndex = 0
    this.lastRotateAt = 0
    this.localWorkStart = null
    this.wasWorking = false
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

    const sep1 = document.createElement('span')
    sep1.className = 't3bc-ticker-sep'
    sep1.textContent = '·'

    const tok = document.createElement('span')
    tok.className = 't3bc-ticker-tokens'

    const time = document.createElement('span')
    time.className = 't3bc-ticker-time'

    wrap.append(dot, quip, sep1, tok, time)
    this.el = wrap
    this.dotEl = dot
    this.quipEl = quip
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

  findBottomBarMount(composerForm) {
    if (!composerForm) return null
    const picker =
      composerForm.querySelector('[data-chat-provider-model-picker]') ||
      composerForm.querySelector('[data-chat-provider-unavailable="true"]')
    if (picker) {
      // Walk up from picker to the flex row hosting left controls + right submit actions.
      // Inserting right before controlsRef's container (outside CG()'s measured children) keeps T3's own
      // width-overflow calculator accurate while visually placing the ticker on the left of the bottom status bar!
      const controlsBox = picker.parentElement
      const toolbarRow = controlsBox?.parentElement
      if (toolbarRow && toolbarRow !== composerForm) {
        return { container: toolbarRow, before: controlsBox }
      }
      if (controlsBox) {
        return { container: controlsBox, before: picker }
      }
    }
    return { container: composerForm, before: null }
  }

  ensureMounted(pane, composerAnchor, composerForm, placement) {
    const el = this.ensureElement()
    if (!pane || !composerForm || placement === 'hidden') {
      this.unmount()
      return false
    }

    el.dataset.placement = placement

    if (placement === 'bottom-bar') {
      const target = this.findBottomBarMount(composerForm)
      if (!target || !target.container) return false
      if (this.el.parentNode !== target.container || this.placement !== placement) {
        if (target.before && target.before.parentNode === target.container) {
          target.container.insertBefore(el, target.before)
        } else {
          target.container.prepend(el)
        }
        this.mountHost = target.container
        this.placement = placement
      }
      return true
    }

    if (placement === 'top-left') {
      const host = composerAnchor || composerForm
      if (!host) return false
      if (this.el.parentNode !== host || this.placement !== placement) {
        host.appendChild(el)
        this.mountHost = host
        this.placement = placement
      }
      return true
    }

    if (placement === 'floating-hud') {
      if (this.el.parentNode !== pane || this.placement !== placement) {
        pane.appendChild(el)
        this.mountHost = pane
        this.placement = placement
      }
      return true
    }

    return false
  }

  update({ pane, composerAnchor, composerForm, config, state, nowMs }) {
    const cfg = config?.ticker || {}
    const placement = cfg.enabled === false ? 'hidden' : cfg.placement || 'bottom-bar'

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

    // Quip text
    if (working) {
      if (state.scene === 'shielded') {
        this.quipEl.textContent = 'Awaiting input...'
      } else if (state.scene === 'stuck') {
        this.quipEl.textContent = 'Retrying...'
      } else {
        this.quipEl.textContent = activeQuip
      }
    } else if (state.celebrating) {
      this.quipEl.textContent = 'Cooked!'
    } else {
      this.quipEl.textContent = 'Idle'
    }

    // Tokens readout
    let tokenText = ''
    let tooltipParts = [state.toolLabel || (working ? activeQuip : 'Ready')]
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
      this.tokEl.textContent = tokenText
      this.tokEl.style.display = ''
      this.sepEl.style.display = ''
    } else {
      this.tokEl.textContent = ''
      this.tokEl.style.display = 'none'
      this.sepEl.style.display = 'none'
    }

    // Elapsed clock (uses wall-clock Date.now() so ISO startedAt diffs accurately)
    if (cfg.showElapsed !== false && working && this.localWorkStart) {
      const clockStr = formatElapsedClock(this.localWorkStart, wallNow)
      this.timeEl.textContent = clockStr
      this.timeEl.style.display = clockStr ? '' : 'none'
    } else {
      this.timeEl.textContent = ''
      this.timeEl.style.display = 'none'
    }

    if (state.activeSubagentCount > 0) {
      tooltipParts.push(`Active subagents: ${state.activeSubagentCount}`)
    }
    el.title = tooltipParts.join('\n')
  }
}
