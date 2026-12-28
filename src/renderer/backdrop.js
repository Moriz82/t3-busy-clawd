/**
 * The canvas behind the messages.
 *
 * T3 Code paints an opaque background on the layer that holds the messages, not on the chat pane, so a canvas at the bottom of
 * the pane is hidden. The backdrop makes such layers see-through while it is up. The same background colour is still painted
 * behind the pane, so the theme looks the same.
 */
const RECHECK_MS = 500
const MAX_PIXELS = 2_600_000

/** Sizes the canvas to its box and returns a context in CSS pixels. */
export function fitCanvas(canvas, maxScale) {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const ctx = canvas.getContext('2d')
  if (!w || !h) return { ctx, w: 0, h: 0 }
  const scale = Math.min(maxScale, window.devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (w * h)))
  const width = Math.round(w * scale)
  const height = Math.round(h * scale)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
  }
  return { ctx, w, h }
}

let probe = null
/** Any CSS colour as [r, g, b, a], 0 to 255. */
function readColor(color) {
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  return probe.getImageData(0, 0, 1, 1).data
}

/** Whether the first solid background behind the element is dark. */
export function isDarkBehind(el) {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const [r, g, b, a] = readColor(getComputedStyle(node).backgroundColor)
    if (a > 200) return r * 0.299 + g * 0.587 + b * 0.114 < 128
  }
  return false
}

export class Backdrop {
  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.className = 't3bc-backdrop'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.pane = null
    this.cleared = []
    this.lane = null
    this.dark = true
    this.checkedMs = 0
  }

  mount(pane, composerAnchor, nowMs) {
    const isPlaced = this.canvas.parentNode === pane && this.cleared.every(el => el.isConnected)
    if (isPlaced && nowMs - this.checkedMs < RECHECK_MS) return
    this.checkedMs = nowMs
    if (this.pane !== pane) this.unmount()
    this.pane = pane
    if (this.canvas.parentNode !== pane) pane.prepend(this.canvas)
    pane.dataset.t3bcBackdrop = '1'
    this.dark = isDarkBehind(this.canvas)
    const from = pane.getBoundingClientRect()
    const box = composerAnchor?.getBoundingClientRect()
    this.lane = box?.width ? { left: box.left - from.left, right: box.right - from.left } : { left: 0, right: from.width }
    this.clearCovers(pane, composerAnchor, from)
  }

  clearCovers(pane, composerAnchor, { width, height }) {
    this.cleared = this.cleared.filter(el => el.isConnected)
    const layers = [...pane.children].flatMap(el => [el, ...el.children])
    for (const el of layers) {
      if (this.cleared.includes(el) || el.contains(composerAnchor) || composerAnchor?.contains(el)) continue
      if (el.clientWidth * el.clientHeight < (width * height) / 2) continue
      const style = getComputedStyle(el)
      if (style.position === 'absolute' || style.position === 'fixed' || readColor(style.backgroundColor)[3] === 0) continue
      el.dataset.t3bcClear = '1'
      this.cleared.push(el)
    }
  }

  unmount() {
    this.canvas.remove()
    if (this.pane) delete this.pane.dataset.t3bcBackdrop
    for (const el of this.cleared) delete el.dataset.t3bcClear
    this.cleared = []
    this.pane = null
  }
}
