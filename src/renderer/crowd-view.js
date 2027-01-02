import { ACTIONS } from '../activity.mjs'
import { paintParts } from './actions.js'

/** Draws a Crowd on a canvas of its own, which needs far fewer frames than the lead does, and tells who is under the pointer. */

/** The engine moves ten times a second. Only who walks, comes or goes needs more. */
const CALM_MS = 95
/** What a family stands on, by its look. */
const LINES = ['#5b9df5', '#f2b33d', '#4cc38a', '#e5719b', '#9b7bea', '#e8804a', '#3fb8c4', '#a3b84a']
const LINE = 1.4
/** The chat moves down again only once the smaller crowd has lasted this long. */
const SETTLE_MS = 5000

const pixels = n => `${Math.round(n)}px`

export class CrowdView {
  constructor(wrap) {
    this.canvas = document.createElement('canvas')
    this.canvas.className = 't3bc-crowd-canvas'
    this.ctx = this.canvas.getContext('2d')
    this.label = document.createElement('div')
    this.label.className = 't3bc-crowd-label'
    this.label.hidden = true
    this.wrap = wrap
    wrap.prepend(this.canvas)
    wrap.append(this.label)
    this.drawnAt = -Infinity
    this.pointer = null
    this.kept = { height: 0, since: 0 }
    this.box = null
    this.onMove = event => { this.pointer = event.pointerType === 'mouse' ? event : null }
    document.addEventListener('pointermove', this.onMove, { passive: true })
  }

  destroy() {
    document.removeEventListener('pointermove', this.onMove)
    this.box?.style.removeProperty('margin-top')
    this.canvas.remove()
    this.label.remove()
  }

  /** `partsOf` draws a helper at its full size from x = 0. `unit` is how many CSS pixels one of the engine's takes, and `leadWidth` how many of those the lead does. */
  draw(crowd, { engine, partsOf, nowMs, unit, leadWidth, fx, isInteractive, isStill }) {
    this.keepRoom(crowd.height * unit, nowMs)
    this.point(crowd, unit, leadWidth, isInteractive)
    if (nowMs - this.drawnAt < CALM_MS && (isStill || !crowd.isMoving(nowMs))) return
    this.drawnAt = nowMs

    const scale = unit * (window.devicePixelRatio || 1)
    const width = Math.ceil(crowd.extent() * scale)
    const height = Math.ceil(Math.max(crowd.height, ...crowd.seated.map(mini => mini.y + 40 * mini.s)) * scale)
    if (this.canvas.width !== width || this.canvas.height !== height) Object.assign(this.canvas, { width, height })
    this.canvas.style.width = `${(width / scale) * unit}px`
    this.canvas.style.height = `${(height / scale) * unit}px`
    this.canvas.style.right = pixels(leadWidth * unit)

    const { ctx } = this
    ctx.clearRect(0, 0, width, height)
    const thick = Math.max(1, Math.round(LINE * scale))
    for (const { from, to, y, look, isFamily } of crowd.lines) {
      // Alone on the message box needs no line, and alone higher up must not float.
      if (!isFamily && y === 0) continue
      ctx.fillStyle = isFamily ? LINES[look] : '#7d7d88'
      const [left, right] = [Math.round(width - to * scale), Math.round(width - from * scale)]
      ctx.fillRect(left + 1, Math.round(height - y * scale) - thick, right - left - 2, thick)
    }
    // Those at the back first.
    for (const mini of crowd.seated.sort((a, b) => b.y - a.y)) {
      if (mini.s < 0.05) continue
      const { x, y, s } = crowd.spot(mini)
      const feet = Math.round(height - y * scale) - thick
      paintParts(ctx, engine, partsOf(mini), { scale: scale * s, left: Math.round(width - x * scale), top: feet - engine.HEIGHT * s * scale, fx })
    }
  }

  /** Keeps the chat's text from ending up under them: T3 Code ends its text above the message box, and this moves that up. */
  keepRoom(height, nowMs) {
    if (height >= this.kept.height) this.kept = { height, since: nowMs }
    else if (nowMs - this.kept.since > SETTLE_MS) this.kept = { height, since: nowMs }
    // The shell has the background. A margin inside it would put them on that, instead of on top of the message box.
    const box = this.wrap.closest('[data-slot="composer-shell"]') ?? this.wrap.closest('[data-slot="composer-host"]')
    if (box !== this.box) this.box?.style.removeProperty('margin-top')
    this.box = box
    const room = pixels(this.kept.height)
    if (box && box.style.marginTop !== room) box.style.marginTop = room
  }

  /** The name of the one under the pointer. It only looks where the pointer is, so the chat behind them can still be used. */
  point(crowd, unit, leadWidth, isInteractive) {
    const mini = isInteractive ? this.under(crowd, unit) : undefined
    this.label.hidden = !mini
    if (!mini) return
    const { agent } = mini
    const parent = crowd.minis.find(other => other.key === agent?.parentKey)
    const lines = [
      agent?.title || 'Agent',
      agent?.action in ACTIONS ? [ACTIONS[agent.action].label, agent.actionDetail].filter(Boolean).join(': ') : '',
      parent?.agent?.title ? `Started by ${parent.agent.title}` : '',
    ]
    while (this.label.childElementCount < lines.length) this.label.append(document.createElement('span'))
    lines.forEach((text, i) => {
      if (this.label.children[i].textContent !== text) this.label.children[i].textContent = text
    })
    const { x, y, s } = crowd.spot(mini)
    const middle = (leadWidth + x - 19 * s) * unit
    // Not over the edge of the message box on either side.
    const half = this.label.offsetWidth / 2
    this.label.style.right = pixels(Math.max(0, Math.min((leadWidth + crowd.extent()) * unit - half * 2, middle - half)))
    this.label.style.bottom = pixels((y + 33 * s) * unit + 4)
  }

  under(crowd, unit) {
    const { pointer, canvas } = this
    const box = canvas.getBoundingClientRect()
    if (!pointer || pointer.clientX < box.left || pointer.clientX >= box.right || pointer.clientY < box.top || pointer.clientY >= box.bottom) return undefined
    // A menu or a dialog over them comes first.
    if (!pointer.target?.isConnected || pointer.target.closest('[role="menu"], [role="listbox"], [role="dialog"], [data-popup-open]')) return undefined
    return crowd.at((box.right - pointer.clientX) / unit, (box.bottom - pointer.clientY) / unit)
  }
}
