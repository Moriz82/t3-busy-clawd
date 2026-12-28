/**
 * Purple Hyperspace Ultracode & Multi-Agent Workflow Visualizer + Optional Matrix Digital-Rain Canvas.
 * Works across ALL T3 Code themes and supports customizable looks:
 * - 'backdrop-rail' (default): Full-chat subtle purple warp starfield + slim agent interaction rail
 * - 'stage': Expandable Purple Hyperspace stage panel right above the composer
 * - 'ribbon': Compact ~48px purple warp ribbon along the top rim of the composer
 * - 'off': Disabled
 */

const SAMPLE_PREVIEW_AGENTS = [
  { id: 'sim-arch', title: 'Architect', status: 'running', model: 'opus', progress: 'Designing state graph' },
  { id: 'sim-code', title: 'Code Writer', status: 'running', model: 'sonnet', progress: 'Patching renderer' },
  { id: 'sim-test', title: 'Test Runner', status: 'running', model: 'codex', progress: 'Verifying Chromium DOM' },
  { id: 'sim-sec', title: 'Sec Auditor', status: 'waiting', model: 'gemini', progress: 'Scanning diffs' },
  { id: 'sim-ui', title: 'FX Painter', status: 'running', model: 'neon', progress: 'Tuning warp shaders' },
]

const MATRIX_GLYPHS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEF0123456789'

function shortAgentLabel(text, max = 18) {
  const clean = String(text || 'Agent').replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}

export class HyperspaceAndRainController {
  constructor() {
    this.pane = null
    this.composerAnchor = null

    // Full-chat purple hyperspace backdrop canvas
    this.bgCanvas = null
    this.bgCtx = null
    this.stars = []

    // Matrix digital rain backdrop canvas
    this.rainCanvas = null
    this.rainCtx = null
    this.rainDrops = []
    this.lastRainTick = 0

    // Foreground agent rail / stage / ribbon
    this.panelEl = null
    this.panelStyle = null
    this.panelCollapsed = false
    this.stageCanvas = null
    this.stageCtx = null
    this.railArcCanvas = null
    this.railArcCtx = null
    this.railNodesEl = null
    this.railHeaderEl = null
    this.stageStars = []

    // Live interaction packets flying between nodes
    this.pulses = []
    this.seenInteractionIds = new Set()
    this.lastSynthPulseAt = 0
    this.lastRenderKey = ''
  }

  initStars(count = 130) {
    const out = []
    for (let i = 0; i < count; i++) {
      out.push({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        hue: Math.random() < 0.72 ? 275 + Math.random() * 30 : Math.random() < 0.5 ? 310 + Math.random() * 20 : 195 + Math.random() * 20,
        size: 0.8 + Math.random() * 1.6,
      })
    }
    return out
  }

  ensureBgCanvas(pane) {
    if (!pane) return null
    if (!this.bgCanvas) {
      const c = document.createElement('canvas')
      c.className = 't3bc-hyperspace-bg'
      c.setAttribute('aria-hidden', 'true')
      this.bgCanvas = c
      this.bgCtx = c.getContext('2d')
      this.stars = this.initStars(140)
    }
    if (this.bgCanvas.parentNode !== pane) {
      if (getComputedStyle(pane).position === 'static') {
        pane.style.position = 'relative'
      }
      pane.prepend(this.bgCanvas)
    }
    return this.bgCanvas
  }

  removeBgCanvas() {
    if (this.bgCanvas && this.bgCanvas.parentNode) {
      this.bgCanvas.parentNode.removeChild(this.bgCanvas)
    }
  }

  ensureRainCanvas(pane) {
    if (!pane) return null
    if (!this.rainCanvas) {
      const c = document.createElement('canvas')
      c.className = 't3bc-matrix-rain-bg'
      c.setAttribute('aria-hidden', 'true')
      this.rainCanvas = c
      this.rainCtx = c.getContext('2d')
    }
    if (this.rainCanvas.parentNode !== pane) {
      if (getComputedStyle(pane).position === 'static') {
        pane.style.position = 'relative'
      }
      pane.prepend(this.rainCanvas)
    }
    return this.rainCanvas
  }

  removeRainCanvas() {
    if (this.rainCanvas && this.rainCanvas.parentNode) {
      this.rainCanvas.parentNode.removeChild(this.rainCanvas)
    }
  }

  removePanel() {
    if (this.panelEl && this.panelEl.parentNode) {
      this.panelEl.parentNode.removeChild(this.panelEl)
    }
    this.panelEl = null
    this.panelStyle = null
    this.stageCanvas = null
    this.stageCtx = null
    this.railArcCanvas = null
    this.railArcCtx = null
    this.railNodesEl = null
    this.railHeaderEl = null
    this.lastRenderKey = ''
  }

  ensurePanel(composerAnchor, style) {
    if (!composerAnchor || style === 'off') {
      this.removePanel()
      return null
    }
    if (this.panelEl && this.panelStyle === style && this.panelEl.parentNode === composerAnchor) {
      return this.panelEl
    }
    this.removePanel()

    const el = document.createElement('div')
    el.className = `t3bc-hyper-panel t3bc-hyper-${style}`
    el.setAttribute('data-t3bc-hyperspace', style)

    if (style === 'backdrop-rail') {
      const arcCanvas = document.createElement('canvas')
      arcCanvas.className = 't3bc-hyper-arc-canvas'
      const bar = document.createElement('div')
      bar.className = 't3bc-hyper-rail-inner'

      const head = document.createElement('div')
      head.className = 't3bc-hyper-rail-head'
      const badge = document.createElement('span')
      badge.className = 't3bc-hyper-badge'
      badge.textContent = 'ULTRACODE'
      const toggleBtn = document.createElement('button')
      toggleBtn.type = 'button'
      toggleBtn.className = 't3bc-hyper-collapse'
      toggleBtn.title = 'Collapse / expand hyperspace rail'
      toggleBtn.textContent = this.panelCollapsed ? '+' : '−'
      toggleBtn.addEventListener('click', e => {
        e.stopPropagation()
        this.panelCollapsed = !this.panelCollapsed
        toggleBtn.textContent = this.panelCollapsed ? '+' : '−'
        el.dataset.collapsed = this.panelCollapsed ? '1' : '0'
      })
      head.append(badge, toggleBtn)

      const nodes = document.createElement('div')
      nodes.className = 't3bc-hyper-rail-nodes'

      bar.append(head, nodes)
      el.append(arcCanvas, bar)
      el.dataset.collapsed = this.panelCollapsed ? '1' : '0'

      this.railArcCanvas = arcCanvas
      this.railArcCtx = arcCanvas.getContext('2d')
      this.railNodesEl = nodes
      this.railHeaderEl = badge
    } else if (style === 'stage') {
      const canvas = document.createElement('canvas')
      canvas.className = 't3bc-hyper-stage-canvas'

      const top = document.createElement('div')
      top.className = 't3bc-hyper-stage-top'
      const title = document.createElement('span')
      title.className = 't3bc-hyper-badge'
      title.textContent = 'ULTRACODE HYPERSPACE'
      const toggleBtn = document.createElement('button')
      toggleBtn.type = 'button'
      toggleBtn.className = 't3bc-hyper-collapse'
      toggleBtn.textContent = this.panelCollapsed ? 'Expand' : 'Hide'
      toggleBtn.addEventListener('click', e => {
        e.stopPropagation()
        this.panelCollapsed = !this.panelCollapsed
        toggleBtn.textContent = this.panelCollapsed ? 'Expand' : 'Hide'
        el.dataset.collapsed = this.panelCollapsed ? '1' : '0'
      })
      top.append(title, toggleBtn)

      el.append(canvas, top)
      el.dataset.collapsed = this.panelCollapsed ? '1' : '0'
      this.stageCanvas = canvas
      this.stageCtx = canvas.getContext('2d')
      this.railHeaderEl = title
      this.stageStars = this.initStars(95)
    } else if (style === 'ribbon') {
      const canvas = document.createElement('canvas')
      canvas.className = 't3bc-hyper-ribbon-canvas'
      el.append(canvas)
      this.stageCanvas = canvas
      this.stageCtx = canvas.getContext('2d')
      this.stageStars = this.initStars(55)
    }

    composerAnchor.prepend(el)
    this.panelEl = el
    this.panelStyle = style
    return el
  }

  buildAgentNodes(state, previewMode) {
    const nodes = []
    nodes.push({
      id: 'coordinator',
      title: 'Clawd Lead',
      status: state.working || previewMode ? 'running' : 'idle',
      isLead: true,
    })

    // Add workflow steps if any exist
    if (Array.isArray(state.workflows) && state.workflows.length > 0) {
      for (const wf of state.workflows) {
        for (const step of wf.steps || []) {
          if (step.status === 'running' || step.status === 'waiting' || step.status === 'pending') {
            nodes.push({
              id: step.threadId || step.name,
              title: shortAgentLabel(step.name, 16),
              status: step.status,
              detail: step.said || step.detail || wf.title,
            })
          }
        }
      }
    }

    // Add active subagents
    const seen = new Set(nodes.map(n => n.id))
    for (const sub of state.activeSubagents || []) {
      if (seen.has(sub.id)) continue
      seen.add(sub.id)
      nodes.push({
        id: sub.id,
        title: shortAgentLabel(sub.title, 16),
        status: sub.status || 'running',
        model: sub.model,
        detail: sub.progress,
      })
    }

    if (nodes.length === 1 && (previewMode || state.ultracodeDomActive)) {
      for (const sim of SAMPLE_PREVIEW_AGENTS) {
        nodes.push({ ...sim })
      }
    }

    return nodes.slice(0, 10)
  }

  ingestInteractions(nodes, state, nowMs, allowSynth) {
    const idToIdx = new Map()
    nodes.forEach((n, idx) => idToIdx.set(n.id, idx))

    for (const edge of state.interactions || []) {
      if (this.seenInteractionIds.has(edge.id)) continue
      this.seenInteractionIds.add(edge.id)
      if (this.seenInteractionIds.size > 200) {
        const first = this.seenInteractionIds.values().next().value
        this.seenInteractionIds.delete(first)
      }
      const fromIdx = idToIdx.has(edge.from) ? idToIdx.get(edge.from) : 0
      const toIdx = idToIdx.has(edge.to) ? idToIdx.get(edge.to) : nodes.length > 1 ? 1 + (this.pulses.length % (nodes.length - 1)) : 0
      if (fromIdx !== toIdx) {
        this.pulses.push({
          fromIdx,
          toIdx,
          startMs: nowMs,
          durMs: 1100 + Math.random() * 500,
          color: edge.kind === 'mail' || edge.kind === 'message' ? '#38bdf8' : edge.kind === 'waiting' ? '#f472b6' : '#c084fc',
          label: edge.label || '',
        })
      }
    }

    // Keep lively ambient message packets pulsing between megacooking agents while active
    const interval = Math.max(420, 1300 - (state.activityIntensity || 0.4) * 700)
    if (allowSynth && nodes.length > 1 && nowMs - this.lastSynthPulseAt > interval) {
      this.lastSynthPulseAt = nowMs
      const reverse = Math.random() < 0.38
      const workerIdx = 1 + Math.floor(Math.random() * (nodes.length - 1))
      const peerHop = nodes.length > 2 && Math.random() < 0.25
      let fromIdx = reverse ? workerIdx : 0
      let toIdx = reverse ? 0 : workerIdx
      if (peerHop) {
        fromIdx = workerIdx
        toIdx = 1 + ((workerIdx) % (nodes.length - 1))
      }
      this.pulses.push({
        fromIdx,
        toIdx,
        startMs: nowMs,
        durMs: 950 + Math.random() * 450,
        color: peerHop ? '#38bdf8' : reverse ? '#f0abfc' : '#a855f7',
      })
    }

    this.pulses = this.pulses.filter(p => nowMs - p.startMs < p.durMs)
  }

  renderStarfield(ctx, w, h, stars, speed, opacity, nowMs, isRibbon = false) {
    ctx.clearRect(0, 0, w, h)
    const cx = w * 0.5
    const cy = isRibbon ? h * 0.85 : h * 0.46

    // Deep purple hyperspace nebula glow
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.72)
    grad.addColorStop(0, `rgba(168, 85, 247, ${(0.22 * opacity).toFixed(3)})`)
    grad.addColorStop(0.42, `rgba(109, 40, 217, ${(0.14 * opacity).toFixed(3)})`)
    grad.addColorStop(0.75, `rgba(59, 7, 100, ${(0.08 * opacity).toFixed(3)})`)
    grad.addColorStop(1, 'rgba(10, 4, 24, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    // Soft rotating violet aurora wisps
    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0014)
    const wisp = ctx.createRadialGradient(
      cx + Math.cos(nowMs * 0.0005) * w * 0.16,
      cy + Math.sin(nowMs * 0.0007) * h * 0.12,
      0,
      cx,
      cy,
      Math.max(w, h) * 0.45,
    )
    wisp.addColorStop(0, `rgba(232, 121, 249, ${(0.09 * opacity * (0.7 + pulse * 0.4)).toFixed(3)})`)
    wisp.addColorStop(1, 'rgba(124, 58, 237, 0)')
    ctx.fillStyle = wisp
    ctx.fillRect(0, 0, w, h)

    // 3D warp star streaks
    const dz = 0.0095 * speed
    ctx.lineCap = 'round'
    for (const s of stars) {
      const prevZ = s.z
      s.z -= dz
      if (s.z <= 0.02) {
        s.x = (Math.random() - 0.5) * 2
        s.y = (Math.random() - 0.5) * 2
        s.z = 1
        continue
      }
      const sx = cx + (s.x / s.z) * (w * 0.44)
      const sy = cy + (s.y / s.z) * (h * 0.44)
      const px = cx + (s.x / Math.min(1, prevZ + dz * 1.8)) * (w * 0.44)
      const py = cy + (s.y / Math.min(1, prevZ + dz * 1.8)) * (h * 0.44)

      if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) {
        s.z = 1
        continue
      }
      const alpha = Math.min(1, (1 - s.z) * 1.25) * opacity * 0.85
      ctx.strokeStyle = `hsla(${s.hue}, 92%, 76%, ${alpha.toFixed(3)})`
      ctx.lineWidth = Math.max(0.7, (1 - s.z) * s.size * 1.65)
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(sx, sy)
      ctx.stroke()
    }
  }

  renderRailNodesAndArcs(nodes, cfg, state, nowMs) {
    if (!this.railNodesEl || !this.railArcCanvas || !this.railArcCtx) return
    const key = nodes.map(n => `${n.id}:${n.title}:${n.status}`).join('|')
    const totalCount = Math.max(nodes.length - 1, state.activeSubagentCount || 0)
    if (this.railHeaderEl) {
      this.railHeaderEl.textContent =
        state.workflows?.length > 0
          ? `WORKFLOW · ${totalCount} COOKING`
          : `ULTRACODE · ${totalCount} AGENT${totalCount === 1 ? '' : 'S'}`
    }

    if (key !== this.lastRenderKey) {
      this.lastRenderKey = key
      this.railNodesEl.textContent = ''
      for (const node of nodes) {
        const chip = document.createElement('div')
        chip.className = `t3bc-hyper-node${node.isLead ? ' is-lead' : ''} is-${node.status}`
        chip.dataset.nodeId = node.id
        const dot = document.createElement('span')
        dot.className = 't3bc-hyper-node-dot'
        const lbl = document.createElement('span')
        lbl.className = 't3bc-hyper-node-label'
        lbl.textContent = node.title
        chip.append(dot, lbl)
        if (node.detail) chip.title = `${node.title}: ${node.detail}`
        this.railNodesEl.appendChild(chip)
      }
    }

    const rect = this.panelEl.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (this.railArcCanvas.width !== Math.round(w * dpr) || this.railArcCanvas.height !== Math.round(h * dpr)) {
      this.railArcCanvas.width = Math.round(w * dpr)
      this.railArcCanvas.height = Math.round(h * dpr)
    }
    const ctx = this.railArcCtx
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    if (this.panelCollapsed || cfg.showInteractions === false) return

    const chipEls = Array.from(this.railNodesEl.children)
    const centers = chipEls.map(el => {
      const r = el.getBoundingClientRect()
      return { x: r.left - rect.left + r.width * 0.5, y: r.top - rect.top + r.height * 0.5 }
    })

    for (const pulse of this.pulses) {
      const a = centers[pulse.fromIdx]
      const b = centers[pulse.toIdx]
      if (!a || !b) continue
      const p = Math.min(1, (nowMs - pulse.startMs) / pulse.durMs)
      const mx = (a.x + b.x) * 0.5
      const arch = Math.min(24, Math.max(12, Math.abs(b.x - a.x) * 0.16))
      const cy = Math.min(a.y, b.y) - arch

      // Glowing Bézier connection arc
      ctx.strokeStyle = pulse.color
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.85
      ctx.lineWidth = 2
      ctx.shadowColor = pulse.color
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.quadraticCurveTo(mx, cy, b.x, b.y)
      ctx.stroke()

      // Traveling energy packet orb
      const u = 1 - p
      const px = u * u * a.x + 2 * u * p * mx + p * p * b.x
      const py = u * u * a.y + 2 * u * p * cy + p * p * b.y
      ctx.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 1.5)
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = pulse.color
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1
    }
  }

  renderStage(nodes, cfg, state, speed, nowMs) {
    if (!this.stageCanvas || !this.stageCtx || this.panelCollapsed) return
    const rect = this.stageCanvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (this.stageCanvas.width !== Math.round(w * dpr) || this.stageCanvas.height !== Math.round(h * dpr)) {
      this.stageCanvas.width = Math.round(w * dpr)
      this.stageCanvas.height = Math.round(h * dpr)
    }
    const ctx = this.stageCtx
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    this.renderStarfield(ctx, w, h, this.stageStars, speed, Math.min(1, (cfg.opacity ?? 0.72) + 0.18), nowMs)

    if (this.railHeaderEl) {
      const n = Math.max(nodes.length - 1, state.activeSubagentCount || 0)
      this.railHeaderEl.textContent = `ULTRACODE HYPERSPACE · ${n} AGENT${n === 1 ? '' : 'S'} MEGACOOKING`
    }

    // Position Lead Clawd on left-center, worker agents in an arc/formation across the stage
    const positions = nodes.map((node, i) => {
      if (i === 0) return { x: Math.min(92, w * 0.14), y: h * 0.58 }
      const count = Math.max(1, nodes.length - 1)
      const frac = count === 1 ? 0.5 : (i - 1) / (count - 1)
      const x = w * 0.28 + frac * (w * 0.64)
      const wave = Math.sin(nowMs * 0.003 + i * 1.4) * 5
      const y = h * (i % 2 === 1 ? 0.44 : 0.72) + wave
      return { x, y }
    })

    // Draw ambient faint violet links from lead to workers
    if (cfg.showInteractions !== false) {
      const lead = positions[0]
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.22)'
      ctx.lineWidth = 1
      for (let i = 1; i < positions.length; i++) {
        const p = positions[i]
        ctx.beginPath()
        ctx.moveTo(lead.x, lead.y)
        ctx.quadraticCurveTo((lead.x + p.x) * 0.5, Math.min(lead.y, p.y) - 14, p.x, p.y)
        ctx.stroke()
      }

      // Active animated interaction arcs & packets
      for (const pulse of this.pulses) {
        const a = positions[pulse.fromIdx]
        const b = positions[pulse.toIdx]
        if (!a || !b) continue
        const t = Math.min(1, (nowMs - pulse.startMs) / pulse.durMs)
        const mx = (a.x + b.x) * 0.5
        const cy = Math.min(a.y, b.y) - 22
        ctx.strokeStyle = pulse.color
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.75
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.quadraticCurveTo(mx, cy, b.x, b.y)
        ctx.stroke()

        const u = 1 - t
        const px = u * u * a.x + 2 * u * t * mx + t * t * b.x
        const py = u * u * a.y + 2 * u * t * cy + t * t * b.y
        ctx.globalAlpha = 1
        ctx.fillStyle = '#ffffff'
        ctx.shadowColor = pulse.color
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(px, py, 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }
    }

    // Draw glowing pixel mini Clawd avatars & labels at each node
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'center'
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      const { x, y } = positions[i]
      const bob = Math.sin(nowMs * 0.008 + i * 1.7) * 2
      const auraColor = node.isLead ? '#c084fc' : node.status === 'waiting' ? '#f472b6' : '#38bdf8'

      // Aura ring
      ctx.fillStyle = auraColor
      ctx.globalAlpha = 0.24
      ctx.beginPath()
      ctx.arc(x, y + bob, node.isLead ? 16 : 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1

      // Crisp pixel Clawd mini icon
      const bw = node.isLead ? 16 : 12
      const bh = node.isLead ? 10 : 8
      ctx.fillStyle = '#d97757'
      ctx.fillRect(Math.round(x - bw / 2), Math.round(y - bh / 2 + bob - 2), bw, bh)
      // Legs
      ctx.fillRect(Math.round(x - bw / 2 + 1), Math.round(y + bh / 2 + bob - 2), 2, 3)
      ctx.fillRect(Math.round(x + bw / 2 - 3), Math.round(y + bh / 2 + bob - 2), 2, 3)
      // Eyes
      ctx.fillStyle = '#140c1f'
      ctx.fillRect(Math.round(x - bw / 4 - 1), Math.round(y - 2 + bob), 2, 2)
      ctx.fillRect(Math.round(x + bw / 4 - 1), Math.round(y - 2 + bob), 2, 2)

      // Label pill
      ctx.fillStyle = 'rgba(15, 8, 30, 0.85)'
      const tw = Math.min(110, ctx.measureText(node.title).width + 10)
      ctx.fillRect(Math.round(x - tw / 2), Math.round(y + 11), Math.round(tw), 14)
      ctx.fillStyle = '#f3e8ff'
      ctx.fillText(node.title, x, y + 21)
    }
  }

  renderRibbon(cfg, speed, nowMs) {
    if (!this.stageCanvas || !this.stageCtx) return
    const rect = this.stageCanvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (this.stageCanvas.width !== Math.round(w * dpr) || this.stageCanvas.height !== Math.round(h * dpr)) {
      this.stageCanvas.width = Math.round(w * dpr)
      this.stageCanvas.height = Math.round(h * dpr)
    }
    const ctx = this.stageCtx
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.renderStarfield(ctx, w, h, this.stageStars, speed * 1.15, Math.min(1, (cfg.opacity ?? 0.72) + 0.15), nowMs, true)

    // Glowing arcs hopping near Clawd & minis along the right rim
    if (cfg.showInteractions !== false) {
      for (let i = 0; i < 4; i++) {
        const p = ((nowMs * 0.0009 + i * 0.27) % 1)
        const x1 = w - 28 - i * 36
        const x2 = x1 - 44
        const mx = (x1 + x2) * 0.5
        const u = 1 - p
        const px = u * u * x1 + 2 * u * p * mx + p * p * x2
        const py = u * u * (h - 6) + 2 * u * p * 6 + p * p * (h - 6)
        ctx.fillStyle = i % 2 === 0 ? '#e879f9' : '#38bdf8'
        ctx.shadowColor = ctx.fillStyle
        ctx.shadowBlur = 7
        ctx.beginPath()
        ctx.arc(px, py, 2.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }
    }
  }

  renderMatrixRain(pane, opacity, nowMs) {
    const canvas = this.ensureRainCanvas(pane)
    if (!canvas || !this.rainCtx) return
    if (nowMs - this.lastRainTick < 55) return
    this.lastRainTick = nowMs

    const rect = pane.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    const ctx = this.rainCtx
    const colW = 18
    const stepOnce = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.11)'
      ctx.fillRect(0, 0, w, h)
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace'
      for (let i = 0; i < this.rainDrops.length; i++) {
        const drop = this.rainDrops[i]
        const ch = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)]
        const x = i * colW + 3
        const y = drop.y
        ctx.fillStyle = `rgba(180, 255, 200, ${Math.min(0.95, opacity * 1.8).toFixed(3)})`
        ctx.fillText(ch, x, y)
        ctx.fillStyle = `rgba(0, 255, 102, ${Math.min(0.85, opacity * 1.15).toFixed(3)})`
        ctx.fillText(MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)], x, y - 14)
        drop.y += drop.speed
        if (drop.y > h + 30 && Math.random() > 0.94) {
          drop.y = -20
          drop.speed = 5 + Math.random() * 8
        }
      }
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      const cols = Math.ceil(w / colW)
      this.rainDrops = Array.from({ length: cols }, () => ({
        y: Math.random() * h,
        speed: 5 + Math.random() * 8,
      }))
      // Pre-warm trails so falling columns look rich right from the first frame
      for (let k = 0; k < 14; k++) stepOnce()
      return
    }
    stepOnce()
  }

  update({ pane, composerAnchor, config, state, nowMs, reducedMotion }) {
    this.pane = pane
    this.composerAnchor = composerAnchor

    const hyperCfg = config?.hyperspace || {}
    const fxCfg = config?.effects || {}
    const style = hyperCfg.style || 'backdrop-rail'
    const hyperspaceActive = Boolean(state.hyperspaceActive) && style !== 'off' && !reducedMotion

    // 1. Matrix digital rain backdrop (auto on Matrix theme, or Always On in Settings)
    const rainMode = fxCfg.matrixRain || 'auto'
    const shouldRain =
      !reducedMotion &&
      !hyperspaceActive &&
      (rainMode === 'on' || (rainMode === 'auto' && Boolean(state.isMatrixTheme)))

    if (shouldRain && pane) {
      this.renderMatrixRain(pane, Number(fxCfg.matrixRainOpacity ?? 0.24), nowMs)
    } else {
      this.removeRainCanvas()
    }

    // 2. Purple Hyperspace Ultracode & Workflow visuals
    if (!hyperspaceActive || !pane) {
      this.removeBgCanvas()
      this.removePanel()
      return
    }

    const baseSpeed = Number(hyperCfg.warpSpeed ?? 1.0)
    const scaleBoost = fxCfg.intensityScaling !== false ? 1 + (state.activityIntensity || 0) * 1.35 : 1
    const speed = baseSpeed * scaleBoost
    const opacity = Number(hyperCfg.opacity ?? 0.72)

    // Full-chat backdrop starfield when in default 'backdrop-rail' style
    if (style === 'backdrop-rail') {
      const bg = this.ensureBgCanvas(pane)
      if (bg && this.bgCtx) {
        const rect = pane.getBoundingClientRect()
        const w = Math.max(1, Math.round(rect.width))
        const h = Math.max(1, Math.round(rect.height))
        const dpr = Math.min(1.5, window.devicePixelRatio || 1)
        if (bg.width !== Math.round(w * dpr) || bg.height !== Math.round(h * dpr)) {
          bg.width = Math.round(w * dpr)
          bg.height = Math.round(h * dpr)
        }
        this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
        this.renderStarfield(this.bgCtx, w, h, this.stars, speed, opacity, nowMs)
      }
    } else {
      this.removeBgCanvas()
    }

    // Mount & render foreground rail / stage / ribbon
    this.ensurePanel(composerAnchor, style)
    const nodes = this.buildAgentNodes(state, Boolean(hyperCfg.previewMode))
    this.ingestInteractions(nodes, state, nowMs, true)

    if (style === 'backdrop-rail') {
      this.renderRailNodesAndArcs(nodes, hyperCfg, state, nowMs)
    } else if (style === 'stage') {
      this.renderStage(nodes, hyperCfg, state, speed, nowMs)
    } else if (style === 'ribbon') {
      this.renderRibbon(hyperCfg, speed, nowMs)
    }
  }

  destroy() {
    this.removeBgCanvas()
    this.removeRainCanvas()
    this.removePanel()
  }
}
