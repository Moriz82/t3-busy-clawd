import { formatCompactTokens } from './ticker.js'

/**
 * Universal high-FPS Live Canvas renderer for Busy Clawd & Helper Minis.
 * Runs across ALL T3 Code themes using window.__T3BC_ENGINE__ (upstream samyin999/busy-clawd + cyber wardrobe).
 * Features:
 * - All 27 rotating upstream idles, 6 silly thinking antics, and 9 arrival portals
 * - Real upstream flying paper planes between Clawd and helper minis
 * - Interactive click/pet reactions (floating pixel hearts/stars + cheer) + hover status card
 * - Turn-complete pixel confetti & firework bursts
 * - Live intensity scaling (typing sparks + adaptive cadence)
 * - Subagent swarm management (1..maxMinis full helpers + tiny laptop riders + overflow pill)
 */
export class ClawdCanvasController {
  constructor({ sound, onOpenSettings, onToggleHyperspacePreview }) {
    this.sound = sound
    this.onOpenSettings = onOpenSettings
    this.onToggleHyperspacePreview = onToggleHyperspacePreview

    this.hostEl = null
    this.wrapEl = null
    this.canvas = null
    this.ctx = null
    this.hitEl = null
    this.badgeEl = null
    this.tooltipEl = null

    this.startedAt = performance.now()
    this.lastFrameAt = 0
    this.lastThreadId = null

    // Animation state machine
    this.arrival = null // { which, startMs }
    this.activeIdle = null // { which, startMs }
    this.nextIdleAt = performance.now() + 4500
    this.thinkStartMs = null
    this.activeSilly = null // { which, startMs }
    this.nextSillyAt = 0

    // Paper planes & helper reads
    this.planes = [] // { to, startMs, flies, from, place, isDiving }
    this.helperReads = new Map() // helperIndex -> { how, startMs }
    this.lastPlaneAt = 0
    this.lastSubCount = 0

    // Celebrations, petting, sparks & confetti particles
    this.wasWorking = false
    this.workBeganAt = 0
    this.celebrateUntil = 0
    this.celebrateCheer = 0
    this.petUntil = 0
    this.petCount = 0
    this.particles = [] // { x, y, vx, vy, color, size, life, maxLife, kind }
    this.hoverVisible = false
    this.hoverHideTimer = null
    this.lastTooltipUpdate = 0
    this.lastSparkAt = 0
  }

  getEngine() {
    return typeof window !== 'undefined' ? window.__T3BC_ENGINE__ : null
  }

  triggerArrival(nowMs, config) {
    const engine = this.getEngine()
    if (!engine || !engine.ARRIVALS?.length) return
    if (config?.effects?.idleLife === false) return
    const which = Math.floor(Math.random() * engine.ARRIVALS.length)
    this.arrival = { which, startMs: nowMs }
  }

  spawnParticles(kind, originX, originY, count = 14) {
    const palettes = {
      confetti: ['#d97757', '#a855f7', '#38bdf8', '#00ff66', '#fbbf24', '#f472b6', '#ffffff'],
      pet: ['#fb7185', '#f472b6', '#fde047', '#f9a8d4', '#ffffff'],
      spark: ['#38bdf8', '#c084fc', '#fde047', '#00ff66', '#ffffff'],
    }
    const colors = palettes[kind] || palettes.spark
    for (let i = 0; i < count; i++) {
      const angle =
        kind === 'spark'
          ? -Math.PI * (0.25 + Math.random() * 0.5)
          : -Math.PI * (0.1 + Math.random() * 0.8)
      const speed = kind === 'confetti' ? 1.4 + Math.random() * 2.8 : kind === 'pet' ? 0.7 + Math.random() * 1.4 : 0.9 + Math.random() * 1.6
      this.particles.push({
        x: originX + (Math.random() - 0.5) * 20,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'confetti' ? 1.0 : 0.4),
        color: colors[i % colors.length],
        size: kind === 'confetti' ? 3 : kind === 'pet' ? 4 : 2,
        life: 0,
        maxLife: kind === 'confetti' ? 42 + Math.random() * 24 : kind === 'pet' ? 34 + Math.random() * 16 : 16 + Math.random() * 10,
        kind,
      })
    }
  }

  launchPaperPlane(nowMs, visibleMinis, computer) {
    const engine = this.getEngine()
    if (!engine || visibleMinis <= 0) return
    const targetIdx = Math.floor(Math.random() * visibleMinis)
    const comp = engine.computerAt(computer || 0)
    const from = engine.thrownFrom ? engine.thrownFrom(comp.place, false) : [16, 26]
    const flies = engine.fliesFor ? engine.fliesFor(targetIdx) : 7.5 + targetIdx * 1.2
    this.planes.push({
      to: targetIdx + 1,
      place: targetIdx,
      startMs: nowMs,
      flies,
      from,
      isDiving: false,
    })
  }

  ensureMounted(composerAnchor, config) {
    if (!composerAnchor) {
      this.unmount()
      return false
    }

    if (!this.wrapEl) {
      const wrap = document.createElement('div')
      wrap.className = 't3bc-live-stage'
      wrap.setAttribute('data-t3bc-stage', 'true')

      const canvas = document.createElement('canvas')
      canvas.className = 't3bc-live-canvas'

      const hit = document.createElement('button')
      hit.type = 'button'
      hit.className = 't3bc-clawd-hit'
      hit.setAttribute('aria-label', 'Pet Busy Clawd or view live status')

      const badge = document.createElement('div')
      badge.className = 't3bc-overflow-badge'
      badge.style.display = 'none'

      const tooltip = document.createElement('div')
      tooltip.className = 't3bc-hover-card'
      tooltip.style.display = 'none'

      hit.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        if (this.latestConfig?.effects?.interactive === false) return
        const now = performance.now()
        this.petCount++
        this.petUntil = now + 1800
        this.celebrateCheer = this.petCount % 4
        const cw = this.canvas ? this.canvas.width : 128
        this.spawnParticles('pet', cw - 42, 42, 12)
        if (this.sound) this.sound.play('pet', this.latestConfig)
      })

      const showCard = () => {
        if (this.latestConfig?.effects?.interactive === false) return
        if (this.hoverHideTimer) clearTimeout(this.hoverHideTimer)
        this.hoverVisible = true
        tooltip.style.display = 'block'
        this.renderTooltip(this.latestState, this.latestConfig)
      }
      const scheduleHide = () => {
        if (this.hoverHideTimer) clearTimeout(this.hoverHideTimer)
        this.hoverHideTimer = setTimeout(() => {
          this.hoverVisible = false
          tooltip.style.display = 'none'
        }, 220)
      }

      hit.addEventListener('mouseenter', showCard)
      hit.addEventListener('mouseleave', scheduleHide)
      tooltip.addEventListener('mouseenter', showCard)
      tooltip.addEventListener('mouseleave', scheduleHide)

      wrap.append(badge, canvas, hit, tooltip)
      this.wrapEl = wrap
      this.canvas = canvas
      this.ctx = canvas.getContext('2d')
      this.hitEl = hit
      this.badgeEl = badge
      this.tooltipEl = tooltip
    }

    if (this.wrapEl.parentNode !== composerAnchor) {
      if (getComputedStyle(composerAnchor).position === 'static') {
        composerAnchor.style.position = 'relative'
      }
      composerAnchor.appendChild(this.wrapEl)
      this.hostEl = composerAnchor
      this.triggerArrival(performance.now(), config)
    }

    const pos = config?.position || 'right'
    this.wrapEl.dataset.position = pos
    return true
  }

  unmount() {
    if (this.wrapEl && this.wrapEl.parentNode) {
      this.wrapEl.parentNode.removeChild(this.wrapEl)
    }
    this.hostEl = null
  }

  renderTooltip(state, config) {
    if (!this.tooltipEl || !this.hoverVisible || !state) return
    const tok = state.tokens || {}
    const inStr = formatCompactTokens(tok.inputTokens)
    const outStr = formatCompactTokens(tok.outputTokens)
    const usedStr = formatCompactTokens(tok.usedTokens)
    const maxStr = formatCompactTokens(tok.maxTokens)

    const tokenLine =
      inStr && outStr
        ? `↓ ${inStr} in · ↑ ${outStr} out`
        : usedStr && maxStr
          ? `${usedStr} / ${maxStr} ctx`
          : usedStr
            ? `${usedStr} tokens`
            : 'No token data yet'

    const subs = Array.isArray(state.activeSubagents) ? state.activeSubagents : []
    const hyperPreview = Boolean(config?.hyperspace?.previewMode)

    this.tooltipEl.textContent = ''

    const head = document.createElement('div')
    head.className = 't3bc-hc-head'
    const title = document.createElement('strong')
    title.textContent = state.working ? state.toolLabel || 'Working' : 'Busy Clawd'
    const tag = document.createElement('span')
    tag.className = 't3bc-hc-tag'
    tag.textContent = state.scene || 'idle'
    head.append(title, tag)

    const meta = document.createElement('div')
    meta.className = 't3bc-hc-meta'
    meta.textContent = `${tokenLine} · ${subs.length} active subagent${subs.length === 1 ? '' : 's'}`

    this.tooltipEl.append(head, meta)

    if (subs.length > 0) {
      const list = document.createElement('div')
      list.className = 't3bc-hc-subs'
      for (const s of subs.slice(0, 5)) {
        const row = document.createElement('div')
        row.className = 't3bc-hc-sub'
        const dot = document.createElement('span')
        dot.className = `t3bc-hc-dot is-${s.status || 'running'}`
        const lbl = document.createElement('span')
        lbl.textContent = s.title || s.id
        row.append(dot, lbl)
        list.appendChild(row)
      }
      if (subs.length > 5) {
        const more = document.createElement('div')
        more.className = 't3bc-hc-more'
        more.textContent = `+${subs.length - 5} more running`
        list.appendChild(more)
      }
      this.tooltipEl.appendChild(list)
    }

    const actions = document.createElement('div')
    actions.className = 't3bc-hc-actions'

    const btnPet = document.createElement('button')
    btnPet.type = 'button'
    btnPet.className = 't3bc-hc-btn'
    btnPet.textContent = 'Pet'
    btnPet.addEventListener('click', e => {
      e.stopPropagation()
      this.hitEl?.click()
    })

    const btnHyper = document.createElement('button')
    btnHyper.type = 'button'
    btnHyper.className = `t3bc-hc-btn${hyperPreview ? ' is-on' : ''}`
    btnHyper.textContent = hyperPreview ? 'Hyperspace: On' : 'Preview Hyperspace'
    btnHyper.addEventListener('click', e => {
      e.stopPropagation()
      this.onToggleHyperspacePreview?.()
    })

    const btnSettings = document.createElement('button')
    btnSettings.type = 'button'
    btnSettings.className = 't3bc-hc-btn is-primary'
    btnSettings.textContent = 'Settings'
    btnSettings.addEventListener('click', e => {
      e.stopPropagation()
      this.hoverVisible = false
      this.tooltipEl.style.display = 'none'
      this.onOpenSettings?.()
    })

    actions.append(btnPet, btnHyper, btnSettings)
    this.tooltipEl.appendChild(actions)
  }

  resolveOutfit(config, engine) {
    const him = { ...(config?.him || {}) }
    const minis = Array.isArray(config?.minis)
      ? [0, 1, 2, 3, 4].map(i => ({ ...(config.minis[i] || {}) }))
      : [{}, {}, {}, {}, {}]
    return engine.everyoneFrom ? engine.everyoneFrom({ him, minis }) : { him, minis }
  }

  update({ composerAnchor, config, state, nowMs, reducedMotion }) {
    this.latestConfig = config
    this.latestState = state

    const engine = this.getEngine()
    if (!engine || !composerAnchor || config?.effects?.enabled === false) {
      this.unmount()
      return
    }

    if (!this.ensureMounted(composerAnchor, config)) return

    // Trigger arrival portal when switching threads
    if (state.threadId !== this.lastThreadId) {
      this.triggerArrival(nowMs, config)
      // The previous thread did not finish, we only stopped looking at it: no confetti.
      this.wasWorking = false
    }
    this.lastThreadId = state.threadId

    const fxCfg = config.effects || {}
    const working = Boolean(state.working)
    const activeSubs = Math.max(0, Number(state.activeSubagentCount) || 0)

    // Detect work start / turn-complete celebrations
    if (working && !this.wasWorking) {
      this.workBeganAt = nowMs
      this.activeIdle = null
      this.arrival = null
    } else if (!working && this.wasWorking) {
      const workedMs = nowMs - this.workBeganAt
      if (fxCfg.celebrations !== false && workedMs > 1200) {
        this.celebrateUntil = nowMs + 3400
        this.celebrateCheer = Math.floor(Math.random() * (engine.CHEER?.turns?.length || 1))
        const cw = this.canvas ? this.canvas.width : 128
        this.spawnParticles('confetti', cw - 44, 34, 24)
        if (this.sound) this.sound.play('done', config)
      }
    }
    this.wasWorking = working

    // Detect subagent spawn -> fly a paper plane & optional spawn chime
    const maxMinis = config.showMinis === false ? 0 : Math.max(1, Math.min(4, Number(config.maxMinis) || 4))
    const overflowMode = config.overflowMode || 'swarm'
    const cap = overflowMode === 'badge' ? Math.min(1, maxMinis) : maxMinis
    const visibleMinis = Math.min(cap, activeSubs)
    const isOverflow = activeSubs > cap && cap > 0

    if (activeSubs > this.lastSubCount && activeSubs > 0) {
      if (fxCfg.paperPlanes !== false && visibleMinis > 0) {
        this.launchPaperPlane(nowMs, visibleMinis, config.computer)
      }
      if (this.sound) this.sound.play('spawn', config)
    }
    this.lastSubCount = activeSubs

    // Periodic paper planes while coordinating helpers
    if (
      fxCfg.paperPlanes !== false &&
      visibleMinis > 0 &&
      (working || state.hyperspaceActive) &&
      nowMs - this.lastPlaneAt > (state.hyperspaceActive ? 2800 : 5200)
    ) {
      this.lastPlaneAt = nowMs
      this.launchPaperPlane(nowMs, visibleMinis, config.computer)
    }

    // Throttle frame redraw smoothly (30fps active / animating, 12fps calm idle)
    const isAnimatingFast =
      working ||
      this.particles.length > 0 ||
      this.planes.length > 0 ||
      this.arrival !== null ||
      nowMs < this.celebrateUntil ||
      nowMs < this.petUntil
    const minFrameMs = reducedMotion ? 250 : isAnimatingFast ? 33 : 80
    if (nowMs - this.lastFrameAt < minFrameMs) return
    this.lastFrameAt = nowMs

    // Update hover card periodically while visible
    if (this.hoverVisible && nowMs - this.lastTooltipUpdate > 700) {
      this.lastTooltipUpdate = nowMs
      this.renderTooltip(state, config)
    }

    const scaleFactor = Math.max(50, Math.min(200, Number(config.size) || 100)) / 100
    const isNarrow = Boolean(composerAnchor.closest('[data-side-chat-pane]'))
    const narrowMul = isNarrow ? 0.78 : 1
    const unitW = engine.WIDTH + visibleMinis * engine.HELPER_WIDTH
    const unitH = engine.HEIGHT
    const pxScale = 2
    const cssW = Math.round(((unitW * 4) / 3) * scaleFactor * narrowMul)
    const cssH = Math.round(((unitH * 4) / 3) * scaleFactor * narrowMul)

    // Extra headroom above Clawd for hearts/confetti/sparks
    const padTop = 26
    const canvasW = unitW * pxScale
    const canvasH = (unitH + padTop) * pxScale
    if (this.canvas.width !== canvasW || this.canvas.height !== canvasH) {
      this.canvas.width = canvasW
      this.canvas.height = canvasH
    }
    const cssCanvasH = Math.round(cssH * ((unitH + padTop) / unitH))
    this.canvas.style.width = `${cssW}px`
    this.canvas.style.height = `${cssCanvasH}px`

    // Align hit-box strictly over Clawd (rightmost WIDTH units)
    const clawdCssW = Math.round(((engine.WIDTH * 4) / 3) * scaleFactor * narrowMul)
    this.hitEl.style.width = `${clawdCssW}px`
    this.hitEl.style.height = `${cssH}px`
    this.hitEl.style.pointerEvents = fxCfg.interactive === false ? 'none' : 'auto'

    // Overflow badge beside minis
    if (isOverflow) {
      const extra = activeSubs - cap
      this.badgeEl.textContent = overflowMode === 'badge' ? `×${activeSubs}` : `+${extra} (${activeSubs})`
      this.badgeEl.style.display = 'inline-flex'
    } else {
      this.badgeEl.style.display = 'none'
    }

    // Cadence boost with live intensity scaling
    const speedBoost = fxCfg.intensityScaling !== false ? 1 + (state.activityIntensity || 0) * 0.45 : 1
    const tenths = ((nowMs - this.startedAt) / 100) * speedBoost
    const tInt = Math.floor(tenths)
    const computer = Number.isInteger(Number(config.computer)) ? Math.max(0, Math.min(engine.COMPUTERS - 1, Number(config.computer))) : 0
    const everyone = this.resolveOutfit(config, engine)

    // Build live helper minis + optional tiny swarm riders
    const helpers = []
    const tiny = []
    let tinyId = 100
    for (let i = 0; i < visibleMinis; i++) {
      const readObj = this.helperReads.get(i)
      let reads
      if (readObj) {
        const rt = (nowMs - readObj.startMs) / 100
        const maxDur = engine.READS?.[readObj.how] ?? 13
        if (rt < maxDur) reads = { how: readObj.how, age: rt, t: rt }
        else this.helperReads.delete(i)
      }
      helpers.push({
        id: i + 1,
        look: i,
        wears: everyone.minis[i] || {},
        age: 40 + tInt + i * 7,
        place: i,
        isBlinking: (tInt + i * 19) % 74 === 0,
        ...(reads ? { reads } : {}),
      })
      if (isOverflow && overflowMode !== 'badge') {
        const seats = i < 2 ? [0, 1] : [i % 2]
        for (const seat of seats) {
          tiny.push({
            id: tinyId++,
            of: i + 1,
            age: 20 + tInt + tinyId * 5,
            seat,
            isBlinking: (tInt + tinyId * 11) % 63 === 0,
          })
        }
      }
    }

    // Update flying paper planes -> trigger helper reading when a plane lands!
    const activePlanes = []
    for (const pl of this.planes) {
      const pt = (nowMs - pl.startMs) / 100
      const lands = engine.landsAt ? engine.landsAt(pl) : 4 + pl.flies
      if (pt >= lands) {
        if (pl.place < visibleMinis && !this.helperReads.has(pl.place)) {
          this.helperReads.set(pl.place, { how: 'page', startMs: nowMs })
        }
      } else {
        activePlanes.push({ ...pl, t: pt })
      }
    }
    this.planes = this.planes.filter(pl => {
      const pt = (nowMs - pl.startMs) / 100
      const lands = engine.landsAt ? engine.landsAt(pl) : 4 + pl.flies
      return pt < lands
    })

    // Determine scene + between state
    const scene = state.scene || 'idle'
    const isCelebrating = nowMs < this.celebrateUntil || nowMs < this.petUntil
    const swarm =
      isOverflow && overflowMode === 'swarm' && engine.swarmOf
        ? engine.swarmOf(0, activeSubs, tInt)
        : undefined
    const crew = {
      helpers,
      tiny,
      room: visibleMinis,
      most: engine.MOST_HELPERS,
      ...(swarm ? { swarm } : {}),
    }

    const between = {
      outfit: everyone.him,
      ...(activePlanes.length > 0 ? { planes: activePlanes } : {}),
    }
    let drawScene = scene
    let shown
    let idleArg
    const blink = tInt % 62 === 0

    // Arrival animation takes precedence briefly when entering a thread while idle
    if (this.arrival && !working && !isCelebrating) {
      const arr = engine.ARRIVALS[this.arrival.which]
      const at = (nowMs - this.arrival.startMs) / 33.3
      if (arr && at < arr.lasts) {
        drawScene = 'idle'
        between.arriving = { which: this.arrival.which, t: at }
      } else {
        this.arrival = null
      }
    } else if (isCelebrating && !working) {
      drawScene = 'done'
      between.cheer = this.celebrateCheer
    } else if (scene === 'think') {
      // Silly thinking antics during long thinks (> 4.5s)
      if (!this.thinkStartMs) {
        this.thinkStartMs = nowMs
        this.nextSillyAt = nowMs + 4500 + Math.random() * 4000
      }
      if (fxCfg.idleLife !== false && engine.SILLIES?.length) {
        if (!this.activeSilly && nowMs >= this.nextSillyAt) {
          this.activeSilly = {
            which: Math.floor(Math.random() * engine.SILLIES.length),
            startMs: nowMs,
          }
        }
        if (this.activeSilly) {
          const sDef = engine.SILLIES[this.activeSilly.which]
          const st = (nowMs - this.activeSilly.startMs) / 100
          if (sDef && st < sDef.lasts) {
            between.silly = { which: this.activeSilly.which, t: st, into: 1 }
          } else {
            this.activeSilly = null
            this.nextSillyAt = nowMs + 6000 + Math.random() * 5000
          }
        }
      }
      shown = { act: 'code', t: 18 }
      between.aloft = 1
    } else {
      this.thinkStartMs = null
      this.activeSilly = null

      if (scene === 'idle') {
        const pinnedIdle = config.idle && config.idle !== 'default' ? config.idle : null
        if (pinnedIdle === 'none' || pinnedIdle === 'stand') {
          idleArg = undefined
        } else if (pinnedIdle) {
          const idx = engine.IDLES.findIndex(item => item.id === pinnedIdle)
          if (idx >= 0) {
            const chosen = engine.IDLES[idx]
            idleArg = { which: idx, t: Math.floor(tenths) % chosen.lasts, into: 1, free: 0 }
          }
        } else if (fxCfg.idleLife !== false && engine.IDLES?.length) {
          // Rotate naturally through all 27 upstream idles!
          if (!this.activeIdle && nowMs >= this.nextIdleAt) {
            this.activeIdle = {
              which: Math.floor(Math.random() * engine.IDLES.length),
              startMs: nowMs,
            }
          }
          if (this.activeIdle) {
            const chosen = engine.IDLES[this.activeIdle.which]
            const it = (nowMs - this.activeIdle.startMs) / 100
            if (chosen && it < chosen.lasts) {
              idleArg = { which: this.activeIdle.which, t: it, into: 1, free: 0 }
            } else {
              this.activeIdle = null
              this.nextIdleAt = nowMs + 3200 + Math.random() * 4800
            }
          }
        }
      } else if (scene === 'swarm') {
        drawScene = 'team'
        shown = { act: 'team', t: tInt }
      } else if (scene === 'plan') {
        drawScene = 'think'
        shown = { act: 'plan', t: tInt }
        between.aloft = 0
      } else if (scene === 'shielded') {
        shown = { act: 'shield', t: tInt, before: { act: 'command', t: 16 } }
      } else if (scene === 'compact') {
        between.press = { n: 1, p: tInt % engine.ROUND, up: 1, sat: 1 }
      } else if (scene === 'sleep') {
        between.cap = 1
        between.aloft = 1
      } else if (scene === 'mouse') {
        shown = { act: 'mouse', t: tInt, way: 0 }
        between.mouse = 0
      } else if (['command', 'code', 'read', 'web', 'reply', 'team', 'stuck'].includes(scene)) {
        shown = { act: scene, t: tInt }
      }
    }

    // Typing sparks when actively coding/running commands with intensity scaling
    if (
      fxCfg.intensityScaling !== false &&
      working &&
      ['command', 'code', 'reply', 'team', 'swarm'].includes(scene) &&
      nowMs - this.lastSparkAt > Math.max(180, 750 - (state.activityIntensity || 0.3) * 520)
    ) {
      this.lastSparkAt = nowMs
      this.spawnParticles('spark', canvasW - 34, canvasH - 22, 2 + Math.round((state.activityIntensity || 0) * 3))
    }

    // Compute upstream parts and draw crisply onto canvas
    const parts = engine.frame(
      drawScene,
      isCelebrating ? Math.floor(((nowMs - (this.celebrateUntil > nowMs ? this.celebrateUntil - 3400 : this.petUntil - 1800)) / 95)) % 16 : tInt,
      computer,
      shown,
      crew,
      0,
      idleArg,
      blink,
      between,
    )

    const ctx = this.ctx
    ctx.clearRect(0, 0, canvasW, canvasH)
    const spriteFx = config.fx || 'none'
    const yOff = padTop * pxScale

    // Optional Hacked theme glitch jitter on occasional frames
    const glitchFrame = spriteFx === 'hacked' && tInt % 47 === 0

    for (const [x, y, w, h, rawColor] of parts) {
      const color = engine.remapSpriteColor ? engine.remapSpriteColor(rawColor, spriteFx) : rawColor
      let dx = Math.round(x * pxScale)
      const dy = Math.round(y * pxScale) + yOff
      if (glitchFrame && y >= 14 && y <= 24) dx += 4
      ctx.fillStyle = color
      ctx.fillRect(dx, dy, Math.max(1, Math.round(w * pxScale)), Math.max(1, Math.round(h * pxScale)))
    }

    // Render & step confetti, pet hearts, and typing sparks
    if (this.particles.length > 0) {
      const next = []
      for (const p of this.particles) {
        p.life++
        p.x += p.vx
        p.y += p.vy
        p.vy += p.kind === 'pet' ? -0.025 : 0.085
        if (p.life >= p.maxLife) continue
        next.push(p)

        const alpha = Math.max(0, 1 - p.life / p.maxLife)
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        if (p.kind === 'pet') {
          // Crisp tiny 5x4 pixel heart!
          const hx = Math.round(p.x)
          const hy = Math.round(p.y)
          ctx.fillRect(hx - 3, hy - 2, 2, 2)
          ctx.fillRect(hx + 1, hy - 2, 2, 2)
          ctx.fillRect(hx - 4, hy, 8, 2)
          ctx.fillRect(hx - 2, hy + 2, 4, 2)
          ctx.fillRect(hx - 1, hy + 4, 2, 1)
        } else {
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
        }
      }
      ctx.globalAlpha = 1
      this.particles = next
    }
  }
}
