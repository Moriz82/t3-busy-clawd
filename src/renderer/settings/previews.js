/** One clock for every picture on the settings page. Only canvases on screen are drawn. */
const FRAME_MS = 1000 / 12

export class PreviewScheduler {
  constructor() {
    this.items = new Map() // canvas -> { draw, mode, visible, dirty, startMs }
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.raf = null
    this.last = 0
    this.observer = null
    this.stage = null
  }

  /** Watch canvases inside this scroll container from now on; forgets the earlier ones. */
  reset(root) {
    this.observer?.disconnect()
    this.items.clear()
    this.observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          const item = this.items.get(entry.target)
          if (!item) continue
          item.visible = entry.isIntersecting
          item.dirty = true
        }
      },
      { root, rootMargin: '80px' },
    )
  }

  /** draw(canvas, ms): ms runs from 0 when a hover picture starts to play. mode: 'live' or 'hover' (still until pointed at). */
  add(canvas, draw, mode = 'live') {
    this.items.set(canvas, { draw, mode, visible: false, dirty: true, startMs: 0 })
    this.observer.observe(canvas)
    return canvas
  }

  invalidate() {
    for (const item of this.items.values()) item.dirty = true
    this.stage?.invalidate()
  }

  start() {
    if (this.raf) return
    const tick = now => {
      this.raf = requestAnimationFrame(tick)
      if (document.hidden) return
      const still = this.reducedMotion.matches
      this.stage?.draw(now, still)
      if (now - this.last < FRAME_MS) return
      this.last = now
      for (const [canvas, item] of this.items) {
        if (!item.visible) continue
        const playing = !still && (item.mode === 'live' || canvas.closest('button, label')?.matches(':hover, :focus-visible'))
        if (item.mode === 'hover') {
          if (playing && !item.startMs) item.startMs = now
          if (!playing && item.startMs) {
            item.startMs = 0
            item.dirty = true
          }
        }
        if (!playing && !item.dirty) continue
        item.dirty = false
        item.draw(canvas, still ? 0 : now - item.startMs * (item.mode === 'hover'), playing)
      }
    }
    this.raf = requestAnimationFrame(tick)
  }

  stop() {
    cancelAnimationFrame(this.raf)
    this.raf = null
    this.observer?.disconnect()
    this.items.clear()
  }
}
