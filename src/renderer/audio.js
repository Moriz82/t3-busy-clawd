/**
 * Zero-dependency Web Audio API retro chiptune sound cues (off by default).
 */
export class RetroSoundEngine {
  constructor() {
    this.ctx = null
  }

  ensureCtx() {
    if (typeof window === 'undefined') return null
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    if (!this.ctx) {
      try {
        this.ctx = new AC()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  tone(freq, startOffset, duration, volume, type = 'triangle', slideTo = null) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime + startOffset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(Math.max(0.01, Math.min(0.4, volume * 0.25)), now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  play(kind, config) {
    if (!config?.effects?.sound) return
    const vol = Number(config.effects.soundVolume ?? 0.25)
    this.playForced(kind, vol)
  }

  playForced(kind, vol = 0.25) {
    try {
      if (kind === 'done') {
        this.tone(523.25, 0, 0.09, vol, 'triangle')
        this.tone(659.25, 0.08, 0.09, vol, 'triangle')
        this.tone(783.99, 0.16, 0.16, vol, 'triangle')
      } else if (kind === 'spawn') {
        this.tone(440, 0, 0.07, vol * 0.85, 'sine', 660)
      } else if (kind === 'approval') {
        this.tone(659.25, 0, 0.1, vol, 'sine')
        this.tone(523.25, 0.11, 0.14, vol, 'sine')
      } else if (kind === 'pet') {
        this.tone(740, 0, 0.06, vol * 0.9, 'triangle', 988)
        this.tone(988, 0.06, 0.08, vol * 0.8, 'triangle', 1175)
      } else if (kind === 'refused') {
        this.tone(1600, 0, 0.14, vol * 0.8, 'square', 70)
        this.tone(196, 0, 0.2, vol * 0.7, 'sawtooth', 147)
        this.tone(147, 0.2, 0.4, vol * 0.7, 'sawtooth', 73)
      } else if (kind === 'hyperspace') {
        this.tone(220, 0, 0.26, vol * 0.7, 'sawtooth', 880)
      }
    } catch {}
  }
}
