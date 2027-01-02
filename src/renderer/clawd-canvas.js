import { ACTIONS } from '../activity.mjs'
import { resolveAvatarId } from '../avatars/index.js'
import { drawPlane, HEADROOM, Pen } from './action-art.js'
import { actionOf, faceOf, helperOutfits, helperParts, helperWidth, isStanding, leadParts, nextPose, paintParts, selfIn, stillAt } from './actions.js'
import { CrowdView } from './crowd-view.js'
import { Crew, EventFeed, isFreshRefusal, mayChange } from './stage-crew.js'
import { Crowd } from './stage-crowd.js'
import { formatCompactTokens } from './ticker.js'

/** Canvas pixels to one of the engine's. */
const SCALE = 2
/** Actions in which his hands really type. */
const TYPING = new Set(['edit', 'write', 'command', 'test', 'git', 'reply', 'message', 'issue', 'pr'])
/** How high everyone may stand when all agents are shown, and what stays free beside them, in CSS pixels. */
const CROWD_HEIGHT = 80
const CROWD_MARGIN = 28
/** The longest a plane takes, however far down the line it goes. */
const MOST_FLIGHT_MS = 1400
/** How long an agent that was just started may take to turn up before its plane leaves without it. */
const AWAITS_MS = 2500

/** The live stage on the message box: him, his helpers, the planes between them, and the hover card. */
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
    this.namesEl = null
    this.tooltipEl = null

    this.lastFrameAt = 0
    this.lastThreadId = undefined
    this.feed = new EventFeed(Date.now())
    this.crew = new Crew()
    this.crowdView = null
    this.crowdRoom = null
    this.synced = null
    this.isNewThread = true

    // What he is doing: the pose now, the one before, and when it changed. The clock runs faster the busier he is.
    this.pose = { action: 'idle', t: 0, screen: null }
    this.from = null
    this.changedAt = -Infinity
    this.clock = 0

    // Animation state machine
    this.arrival = null // { which, startMs }
    this.activeIdle = null // { which, startMs }
    this.nextIdleAt = performance.now() + 4500
    this.thinkStartMs = null
    this.activeSilly = null // { which, startMs }
    this.nextSillyAt = 0

    this.planes = [] // { from: agentId | 'lead' | 'away', to: the same, startMs, lasts }
    this.awaiting = [] // delegate events whose agent has not turned up yet

    // Celebrations, petting, sparks & confetti particles
    this.wasWorking = false
    this.workBeganAt = 0
    this.celebrateUntil = 0
    this.celebrateCheer = 0
    this.petUntil = 0
    this.petCount = 0
    this.forgiven = null // the refusal he was petted out of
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
      strike: ['#ffffff', '#fff3c4', '#ffd84a', '#ff5a4d'],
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

  /** Sends a plane for each new event: out to the agent's mini, back from it, or over the edge if it has none. */
  playEvents(state, nowMs) {
    const events = this.awaiting.concat(this.feed.take(state.events, Date.now()).map(event => ({ event, until: nowMs + AWAITS_MS })))
    this.awaiting = []
    for (const one of events) {
      const { kind, agentId } = one.event
      const mini = agentId ? this.crew.of(agentId) : undefined
      if (kind === 'delegate' && agentId && !mini && this.crew.present().length < this.cap && nowMs < one.until) {
        this.awaiting.push(one)
        continue
      }
      const other = mini ? agentId : 'away'
      const lasts = mini ? Math.min(MOST_FLIGHT_MS, 750 + this.crew.minis.indexOf(mini) * 140) : 900
      this.planes.push({ from: kind === 'result' ? other : 'lead', to: kind === 'result' ? 'lead' : other, startMs: nowMs, lasts })
      // One that is being hired comes up as its ticket lands.
      if (kind === 'delegate' && mini && nowMs - mini.bornAt < AWAITS_MS) mini.risesAt = nowMs + lasts
    }
  }

  /** Where a plane starts or lands, from the left of the canvas. */
  planeSpot(who, engine, leadX, each) {
    if (who === 'lead') {
      const [x, y] = isStanding(this.pose.action) ? [8, 36] : engine.computerAt(this.computer).place.stub
      return [leadX + engine.LEFT + x - 9, y - 5]
    }
    const mini = this.crew.of(who)
    if (!mini) return [leadX - 26, -44]
    const { x, y, s } = this.crew.spot(mini, each)
    return [leadX - x + 20 * s, 48 - y - 23 * s]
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
        if (this.latestState?.action === 'refused') this.forgiven = this.latestState.actionId
        this.petUntil = now + 1800
        this.celebrateCheer = 0
        const cw = this.canvas ? this.canvas.width : 128
        this.spawnParticles('pet', cw - (96 - 36) * SCALE, (HEADROOM + 20) * SCALE, 12)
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

      const names = document.createElement('div')
      names.className = 't3bc-mini-names'

      wrap.append(badge, canvas, names, hit, tooltip)
      this.wrapEl = wrap
      this.canvas = canvas
      this.ctx = canvas.getContext('2d')
      this.hitEl = hit
      this.badgeEl = badge
      this.namesEl = names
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
    this.crowdView?.destroy()
    this.crowdView = null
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

    const scrolled = this.tooltipEl.querySelector('.t3bc-hc-subs')?.scrollTop ?? 0
    this.tooltipEl.textContent = ''

    const head = document.createElement('div')
    head.className = 't3bc-hc-head'
    const title = document.createElement('strong')
    title.textContent = describe(state.action, state.actionDetail)
    const tag = document.createElement('span')
    tag.className = 't3bc-hc-tag'
    tag.textContent = ACTIONS[actionOf(state.action)].group
    head.append(title, tag)

    const meta = document.createElement('div')
    meta.className = 't3bc-hc-meta'
    meta.textContent = `${tokenLine} · ${subs.length} active subagent${subs.length === 1 ? '' : 's'}`

    this.tooltipEl.append(head, meta)

    if (subs.length > 0) {
      const list = document.createElement('div')
      list.className = 't3bc-hc-subs'
      const most = config?.subagents?.everyone ? subs.length : 5
      for (const s of subs.slice(0, most)) {
        const row = document.createElement('div')
        row.className = 't3bc-hc-sub'
        if (s.level > 1) row.style.paddingLeft = `${Math.min(4, s.level - 1) * 12}px`
        const dot = document.createElement('span')
        dot.className = `t3bc-hc-dot is-${s.status || 'running'}`
        const lbl = document.createElement('span')
        lbl.className = 't3bc-hc-name'
        lbl.textContent = s.title || 'Agent'
        const does = document.createElement('span')
        does.className = 't3bc-hc-does'
        does.textContent = s.action ? describe(s.action, s.actionDetail) : ''
        row.append(dot, lbl, does)
        list.appendChild(row)
      }
      if (subs.length > most) {
        const more = document.createElement('div')
        more.className = 't3bc-hc-more'
        more.textContent = `+${subs.length - most} more running`
        list.appendChild(more)
      }
      this.tooltipEl.appendChild(list)
      list.scrollTop = scrolled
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

  /** What he does while he only stands there or thinks for long: the engine's idles, antics and arrivals. */
  pastime(engine, config, nowMs, tick) {
    const isLively = config.effects.idleLife !== false
    const { action } = this.pose
    if (action !== 'think') this.thinkStartMs = this.activeSilly = null
    if (action === 'think') {
      if (this.thinkStartMs === null) {
        this.thinkStartMs = nowMs
        this.nextSillyAt = nowMs + 4500 + Math.random() * 4000
      }
      if (!isLively) return {}
      if (!this.activeSilly && nowMs >= this.nextSillyAt) this.activeSilly = { which: Math.floor(Math.random() * engine.SILLIES.length), startMs: nowMs }
      if (!this.activeSilly) return {}
      const t = (nowMs - this.activeSilly.startMs) / 100
      if (t < engine.SILLIES[this.activeSilly.which].lasts) return { between: { silly: { which: this.activeSilly.which, t, into: 1 } } }
      this.activeSilly = null
      this.nextSillyAt = nowMs + 6000 + Math.random() * 5000
      return {}
    }
    if (action !== 'idle') {
      this.activeIdle = this.arrival = null
      return {}
    }
    if (this.arrival) {
      const t = (nowMs - this.arrival.startMs) / 33.3
      if (t < engine.ARRIVALS[this.arrival.which].lasts) return { between: { arriving: { which: this.arrival.which, t } } }
      this.arrival = null
    }
    const pinned = config.idle && config.idle !== 'default' ? config.idle : null
    if (pinned) {
      const which = engine.IDLES.findIndex(item => item.id === pinned)
      return which < 0 ? {} : { idle: { which, t: tick % engine.IDLES[which].lasts, into: 1, free: 0 } }
    }
    if (!isLively) return {}
    if (!this.activeIdle && nowMs >= this.nextIdleAt) this.activeIdle = { which: Math.floor(Math.random() * engine.IDLES.length), startMs: nowMs }
    if (!this.activeIdle) return {}
    const { which, startMs } = this.activeIdle
    const t = (nowMs - startMs) / 100
    if (t < engine.IDLES[which].lasts) return { idle: { which, t, into: 1, free: 0 } }
    this.activeIdle = null
    this.nextIdleAt = nowMs + 3200 + Math.random() * 4800
    return {}
  }

  /** How much room there is for everyone beside him. The same object for as long as that does not change. */
  roomFor(composerAnchor, cssPerUnit, size, leadWidth, nowMs) {
    if (this.crowdRoom && this.crowdRoom.unit === cssPerUnit && this.crowdRoom.size === size && nowMs - this.crowdRoom.at < 400) return this.crowdRoom.room
    const width = Math.max(leadWidth / 2, Math.floor((composerAnchor.clientWidth - CROWD_MARGIN) / cssPerUnit - leadWidth))
    const room = { width, height: CROWD_HEIGHT, most: size / 100 }
    const isSame = this.crowdRoom && this.crowdRoom.room.width === width && this.crowdRoom.room.most === room.most
    this.crowdRoom = { room: isSame ? this.crowdRoom.room : room, unit: cssPerUnit, size, at: nowMs }
    return this.crowdRoom.room
  }

  /** The names under the minis' own sky, as real text so it stays sharp in the app's font. */
  renderNames(show, cssPerUnit, each) {
    // There is no room for the name of someone small, nor between two rows. Pointing at them tells it.
    const isFree = show && !(this.crew.lines?.some(line => line.y > 0))
    const minis = isFree ? this.crew.present().filter(mini => mini.agent?.title && this.crew.spot(mini, each).s * 38 * cssPerUnit >= 40) : []
    while (this.namesEl.childElementCount > minis.length) this.namesEl.lastElementChild.remove()
    minis.forEach((mini, i) => {
      const label = this.namesEl.children[i] ?? this.namesEl.appendChild(document.createElement('span'))
      if (label.textContent !== mini.agent.title) label.textContent = label.title = mini.agent.title
      const { x, y, s } = this.crew.spot(mini, each)
      const place = `${Math.round((96 + x - 38 * s) * cssPerUnit)}px`
      if (label.style.right !== place) label.style.right = place
      label.style.width = `${Math.round(38 * s * cssPerUnit) - 3}px`
      label.style.bottom = `${Math.round((y + 31 * s) * cssPerUnit)}px`
    })
  }

  /** Nobody is there yet: who is at work in the thread is simply there when it opens. */
  startCrew(isCrowd = this.crew instanceof Crowd) {
    this.crew = isCrowd ? new Crowd() : new Crew()
    this.synced = null
    this.planes = []
    this.awaiting = []
    this.isNewThread = true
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

    if (state.threadId !== this.lastThreadId) {
      this.triggerArrival(nowMs, config)
      // The previous thread did not finish, we only stopped looking at it: no confetti, no old planes, no goodbyes.
      this.wasWorking = false
      this.feed = new EventFeed(Date.now())
      this.startCrew()
      this.lastThreadId = state.threadId
    }

    const fxCfg = config.effects || {}
    const subsCfg = config.subagents
    const working = Boolean(state.working)
    this.computer = Math.max(0, Math.min(engine.COMPUTERS - 1, Number(config.computer) || 0))

    // Detect work start / turn-complete celebrations
    if (working && !this.wasWorking) {
      this.workBeganAt = nowMs
      this.celebrateUntil = 0
    } else if (!working && this.wasWorking) {
      if (state.action !== 'refused' && fxCfg.celebrations !== false && nowMs - this.workBeganAt > 1200) {
        this.celebrateUntil = nowMs + 3400
        this.celebrateCheer = Math.floor(Math.random() * engine.CHEER.turns.length)
        if (!reducedMotion) this.spawnParticles('confetti', this.canvas.width - 60 * SCALE, (HEADROOM + 16) * SCALE, 24)
        if (this.sound) this.sound.play('done', config)
      }
    }
    this.wasWorking = working

    // Agents beside him
    const activeSubs = Math.max(0, Number(state.activeSubagentCount) || 0)
    const overflowMode = config.overflowMode || 'swarm'
    const maxMinis = config.showMinis === false ? 0 : Math.max(1, Math.min(4, Number(config.maxMinis) || 4))
    this.cap = overflowMode === 'badge' ? Math.min(1, maxMinis) : maxMinis
    const isCrowd = subsCfg.everyone === true && config.showMinis !== false
    if (isCrowd !== this.crew instanceof Crowd) this.startCrew(isCrowd)
    const isNarrow = Boolean(composerAnchor.closest('[data-side-chat-pane]'))
    const cssPerUnit = ((4 / 3) * Math.max(50, Math.min(200, Number(config.size) || 100)) * (isNarrow ? 0.78 : 1)) / 100
    const room = isCrowd ? this.roomFor(composerAnchor, cssPerUnit, subsCfg.size, engine.WIDTH, nowMs) : this.cap
    if (isCrowd) this.cap = Infinity
    const isPopulating = this.isNewThread && activeSubs > 0
    const before = this.crew.present().length
    const { synced } = this
    if (!isCrowd || this.crew.isStale || synced?.agents !== state.activeSubagents || synced.count !== activeSubs || synced.room !== room) {
      const agents = state.activeSubagents.concat(Array(Math.max(0, activeSubs - state.activeSubagents.length)).fill(null))
      this.crew.sync(agents, room, nowMs, this.isNewThread || reducedMotion)
      this.synced = { agents: state.activeSubagents, count: activeSubs, room }
    }
    const left = isCrowd ? this.crew.left : this.cap > 0 ? Math.max(0, activeSubs - this.cap) : 0
    const isOverflow = left > 0
    if (isPopulating || working) this.isNewThread = false
    if (!isPopulating && this.crew.present().length > before && this.sound) this.sound.play('spawn', config)

    if (fxCfg.paperPlanes !== false && !reducedMotion) this.playEvents(state, nowMs)

    // What he does. An action stays for a moment, so that a quick one can be seen.
    const isCelebrating = nowMs < this.celebrateUntil || nowMs < this.petUntil
    const wanted = isCelebrating && !working ? 'done' : actionOf(state.action)
    if (wanted !== this.pose.action && mayChange(wanted, this.changedAt, nowMs)) {
      this.from = this.pose
      this.pose = nextPose(this.pose, wanted)
      this.changedAt = nowMs
      this.arrival = null
      if (!reducedMotion && isFreshRefusal(state, Date.now())) this.spawnParticles('strike', this.canvas.width - 60 * SCALE, (HEADROOM + 20) * SCALE, 26)
    }

    // Throttle frame redraw smoothly (30fps active / animating, 12fps calm idle)
    const isAnimatingFast =
      working ||
      isCelebrating ||
      this.particles.length > 0 ||
      this.planes.length > 0 ||
      this.arrival !== null ||
      this.pose.action === 'refused' ||
      nowMs - this.changedAt < 600 ||
      this.crew.isMoving(nowMs)
    const minFrameMs = reducedMotion ? 250 : isAnimatingFast ? 33 : 80
    if (nowMs - this.lastFrameAt < minFrameMs) return
    const elapsed = Math.min(250, nowMs - this.lastFrameAt)
    this.lastFrameAt = nowMs

    const speedBoost = fxCfg.intensityScaling !== false ? 1 + (state.activityIntensity || 0) * 0.45 : 1
    this.clock += (elapsed / 100) * speedBoost
    this.pose.t = reducedMotion ? stillAt(this.pose.action) : this.pose.t + (elapsed / 100) * speedBoost
    this.crew.step(nowMs, reducedMotion ? Infinity : elapsed)

    // Update hover card periodically while visible
    if (this.hoverVisible && nowMs - this.lastTooltipUpdate > 700) {
      this.lastTooltipUpdate = nowMs
      this.renderTooltip(state, config)
    }

    const each = helperWidth(engine, subsCfg.size)
    const leadX = Math.ceil(this.crew.extent(each))
    const unitW = leadX + engine.WIDTH
    const unitH = engine.HEIGHT + HEADROOM
    const canvasW = unitW * SCALE
    const canvasH = unitH * SCALE
    if (this.canvas.width !== canvasW || this.canvas.height !== canvasH) {
      // What floats there stays where it was over him.
      for (const particle of this.particles) particle.x += canvasW - this.canvas.width
      this.canvas.width = canvasW
      this.canvas.height = canvasH
    }
    this.canvas.style.width = `${Math.round(unitW * cssPerUnit)}px`
    this.canvas.style.height = `${Math.round(unitH * cssPerUnit)}px`

    // Align hit-box strictly over Clawd (rightmost WIDTH units)
    this.hitEl.style.width = `${Math.round(engine.WIDTH * cssPerUnit)}px`
    this.hitEl.style.height = `${Math.round(engine.HEIGHT * cssPerUnit)}px`
    this.hitEl.style.pointerEvents = fxCfg.interactive === false ? 'none' : 'auto'
    this.renderNames(subsCfg.showNames, cssPerUnit, each)

    // Overflow badge beside minis
    if (isOverflow) {
      this.badgeEl.textContent = overflowMode === 'badge' && !isCrowd ? `×${activeSubs}` : `+${left} (${activeSubs})`
      this.badgeEl.style.display = 'inline-flex'
    } else {
      this.badgeEl.style.display = 'none'
    }

    // Planes that landed: a mini opens its one and reads it.
    this.planes = this.planes.filter(plane => {
      if (nowMs < plane.startMs + plane.lasts) return true
      const mini = plane.to === 'lead' ? undefined : this.crew.of(plane.to)
      if (mini && mini.goneAt === null && mini.risesAt + 200 < nowMs) mini.reads = { how: 'page', at: nowMs }
      return false
    })

    const tick = Math.floor(this.clock)
    const lead = resolveAvatarId(state, config.avatars)
    const helperMap = { ...config.avatars, lead: 'auto' }
    const avatarOf = agent =>
      subsCfg.avatarMode === 'lead' ? lead : subsCfg.avatarMode === 'fixed' ? subsCfg.avatar : agent ? resolveAvatarId(agent, helperMap) : lead
    const outfits = helperOutfits(config)
    const parts = []
    const riders = []
    const partsOf = (mini, size, tiny = []) => {
      if (mini.reads && nowMs - mini.reads.at > engine.READS.page * 100) mini.reads = null
      const { drop, stride, leaving } = this.crew.constructor.stance(mini, nowMs, engine.HEIGHT)
      const read = mini.reads ? (nowMs - mini.reads.at) / 100 : 0
      const name = mini.agent?.agentKey ?? mini.agent?.id ?? `helper-${mini.look}`
      return helperParts(
        engine,
        {
          colour: mini.look,
          age: reducedMotion ? 40 : this.clock + (isCrowd ? mini.order : mini.look) * 7,
          action: mini.action,
          status: mini.agent?.status,
          avatar: avatarOf(mini.agent),
          outfit: outfits[mini.look % 5],
          self: selfIn(config, name, mini.agent?.look),
          face: faceOf(config, name, reducedMotion ? 0 : this.clock, { unit: isCrowd ? cssPerUnit * (window.devicePixelRatio || 1) * mini.s : undefined, mood: mini.agent?.mood }),
          reads: mini.reads ? { how: mini.reads.how, age: read, t: read } : undefined,
          drop,
          stride,
          leaving,
          isBlinking: (tick + (isCrowd ? mini.order : mini.look) * 19) % 74 === 0,
          tiny,
        },
        { size, actOut: subsCfg.actOut && mini.action !== null, showStatus: subsCfg.showStatus },
      )
    }
    if (isCrowd && this.crew.minis.length > 0) {
      this.crowdView ??= new CrowdView(this.wrapEl)
      this.crowdView.draw(this.crew, { engine, partsOf: mini => partsOf(mini, 100), nowMs, unit: cssPerUnit, leadWidth: engine.WIDTH, fx: config.fx || 'none', isInteractive: fxCfg.interactive !== false, isStill: reducedMotion })
    } else if (this.crowdView) {
      this.crowdView.destroy()
      this.crowdView = null
    }
    if (!isCrowd) this.crew.minis.forEach((mini, i) => {
      const seats = isOverflow && overflowMode !== 'badge' && mini.goneAt === null ? (i < 2 ? [0, 1] : [i % 2]) : []
      const tiny = seats.map(seat => {
        const id = 100 + i * 2 + seat
        return { id, of: 0, age: 20 + tick + id * 5, seat, isBlinking: (tick + id * 11) % 63 === 0 }
      })
      riders.push(...tiny.map(one => ({ ...one, of: mini.look })))
      const x = leadX - (mini.at + 1) * each
      for (const [px, py, w, h, color] of partsOf(mini, subsCfg.size, tiny)) parts.push([px + x, py, w, h, color])
    })

    const { idle, between } = reducedMotion ? {} : this.pastime(engine, config, nowMs, tick)
    const ownParts = leadParts(engine, {
      pose: this.pose,
      from: this.from,
      since: reducedMotion ? Infinity : nowMs - this.changedAt,
      computer: this.computer,
      outfit: config.him ?? {},
      avatar: lead,
      // In its own chat an agent looks as it did beside the one that started it. Anyone else wears his outfit until he picks a look.
      self: state.isAgent || state.look ? selfIn(config, state.threadId, state.look) : undefined,
      face: faceOf(config, state.threadId ?? 'lead', reducedMotion ? 0 : this.clock, { mood: state.mood }),
      helpers: this.crew.minis.slice(0, isCrowd ? engine.MOST_HELPERS : undefined).map((mini, i) => ({ id: isCrowd ? i : mini.look, age: (nowMs - mini.bornAt) / 100 + 40, place: i, ...(mini.goneAt !== null && { leaving: (nowMs - mini.goneAt) / 100 }) })),
      swarm: (isCrowd ? activeSubs > engine.MOST_HELPERS : isOverflow) && overflowMode === 'swarm' ? engine.swarmOf(0, activeSubs, tick) : undefined,
      helper: { avatar: avatarOf(null), outfit: outfits[this.crew.minis.length % 5] },
      idle,
      isBlinking: tick % 62 === 0,
      between: { cheer: this.celebrateCheer, ...between },
    })
    for (const [x, y, w, h, color] of ownParts) parts.push([x + leadX, y, w, h, color])

    if (this.planes.length > 0) {
      const pen = new Pen()
      for (const plane of this.planes) {
        const from = this.planeSpot(plane.from, engine, leadX, each)
        const to = this.planeSpot(plane.to, engine, leadX, each)
        const isAway = plane.from === 'away' || plane.to === 'away'
        drawPlane(pen, { from, to, lift: isAway ? 0 : 16 }, (nowMs - plane.startMs) / plane.lasts)
      }
      parts.push(...pen.parts)
    }

    // Sparks off the keys, only while he really types
    if (
      fxCfg.intensityScaling !== false &&
      !reducedMotion &&
      working &&
      TYPING.has(this.pose.action) &&
      nowMs - this.lastSparkAt > Math.max(180, 750 - (state.activityIntensity || 0.3) * 520)
    ) {
      this.lastSparkAt = nowMs
      const [x, y] = engine.computerAt(this.computer).place.hands[1] ?? [18, 38]
      this.spawnParticles('spark', (leadX + engine.LEFT + x + 2) * SCALE, (HEADROOM + y) * SCALE, 2 + Math.round((state.activityIntensity || 0) * 3))
    }

    const ctx = this.ctx
    ctx.clearRect(0, 0, canvasW, canvasH)
    const fx = config.fx || 'none'
    paintParts(ctx, engine, parts, { scale: SCALE, top: HEADROOM * SCALE, fx, jitter: fx === 'hacked' && tick % 47 === 0 ? 4 : 0 })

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

function describe(action, detail) {
  const { label } = ACTIONS[actionOf(action)]
  return detail ? `${label}: ${detail}` : label
}
