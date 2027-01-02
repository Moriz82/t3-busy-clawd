/**
 * The live stage above every tab. It runs the same controllers as the chat, on a mock composer,
 * so what it shows is what the chat will show.
 */
import { ACTIONS } from '../../activity.mjs'
import { ClawdCanvasController } from '../clawd-canvas.js'
import { HyperspaceAndRainController } from '../hyperspace.js'
import { hyperspaceMayMove } from '../scope.js'
import { StatusTickerController } from '../ticker.js'
import { el, iconButton } from './dom.js'

const FRAME_MS = 1000 / 24
const MOST_AGENTS = 9
/** With every agent shown there is more to see. */
const MOST_OF_EVERYONE = 60
const DETAILS = { read: 'config.mjs', edit: 'ticker.js', write: 'actions.js', search: 'castFrame', web: 'T3 Code docs', message: 'Release notes', delegate: 'Test runner', skill: 'frontend-design', pr: '#42', issue: '#17', image: 'icon.png' }

/** Agents as the chat would report them, on different providers so automatic avatars differ. */
export const SAMPLE_AGENTS = [
  { title: 'Architect', driver: 'claudeAgent', provider: 'claude', model: 'claude-opus-5-6', action: 'plan' },
  { title: 'Code writer', driver: 'codex', provider: 'codex', model: 'gpt-5.5-codex', action: 'edit' },
  { title: 'Researcher', driver: 'claudeAgent', provider: 'claude', model: 'claude-sonnet-5', action: 'web' },
  { title: 'Test runner', driver: 'antigravity', provider: 'antigravity', model: 'gemini-3-pro', action: 'test' },
  { title: 'Reviewer', driver: 'claudeAgent', provider: 'claude', model: 'claude-haiku-4-5', action: 'read' },
].map((agent, i) => ({ ...agent, id: `sample-${i}`, status: 'running', actionDetail: null }))

/** Who started the agent in this place when every agent is shown, or null for the lead. With more agents there are more families. */
function starterOf(i) {
  if (i < 3 || i % 8 === 0) return null
  if (i % 7 === 6) return i - 3
  const family = i % (3 + Math.floor(i / 8))
  return family < 3 ? family : (family - 2) * 8
}
const levelOf = i => (starterOf(i) === null ? 1 : levelOf(starterOf(i)) + 1)

/** The state the renderer would hold while `action` runs with `agents` agents. */
export function sampleState({ action, agents, everyone = false, turn = 0, who, startedAt }) {
  const { scene, group, label } = ACTIONS[action]
  const activeSubagents = Array.from({ length: agents }, (_, i) => ({
    ...SAMPLE_AGENTS[i % SAMPLE_AGENTS.length],
    id: `sample-${i}`,
    ...(everyone && { level: levelOf(i), parentKey: starterOf(i) === null ? null : `sample-${starterOf(i)}` }),
  }))
  const kind = { message: 'message', delegate: 'delegate', wait: 'result' }[action]
  return {
    ...who,
    threadId: 'settings-preview',
    working: group !== 'Resting',
    scene,
    action,
    actionDetail: DETAILS[action] || null,
    actionId: `${action}-${turn}`,
    events: kind ? [{ id: `event-${action}-${turn}`, kind, agentId: activeSubagents[turn % (agents || 1)]?.id || null, ts: Date.now() }] : [],
    toolLabel: label,
    startedAt,
    refusedAt: new Date().toISOString(),
    activeSubagentCount: agents,
    totalActiveSubagents: agents,
    activeSubagents,
    tokens: { inputTokens: 48200, outputTokens: 6400 },
    workflows: [],
    interactions: [],
    ultracode: false,
    activityIntensity: 0.4,
    hyperspaceActive: false,
    isMatrixTheme: false,
    celebrating: action === 'done',
  }
}

const TURN_MS = 5200

/** A small chat with a composer where the real controllers run. Used by the stage and by the overflow previews. */
export class MockChat {
  constructor({ composer, ticker = true }) {
    this.composer = composer
    this.anchor = el('div', { className: 't3bc-ns-mock-anchor' }, [composer])
    this.node = el('div', { className: 't3bc-ns-mock' }, [this.anchor])
    this.clawd = new ClawdCanvasController({ sound: null, onOpenSettings() {}, onToggleHyperspacePreview() {} })
    this.ticker = ticker ? new StatusTickerController() : null
    this.space = null
    this.startedAt = new Date(Date.now() - 83_000).toISOString()
  }

  /** backdrop: 'hyperspace', 'rain' or null. */
  draw({ config, action, agents, who, nowMs, reducedMotion, backdrop = null }) {
    const state = sampleState({ action, agents, everyone: config.subagents.everyone, who, turn: Math.floor(nowMs / TURN_MS), startedAt: this.startedAt })
    if (reducedMotion) this.clawd.lastFrameAt = 0
    this.clawd.update({ composerAnchor: this.anchor, config, state, nowMs, reducedMotion })
    this.ticker?.update({ pane: this.node, composerAnchor: this.anchor, composerForm: this.composer, config, state, nowMs, stageEl: config.subagents.everyone ? this.clawd.wrapEl : null })
    if (!backdrop && action !== 'refused') {
      this.space?.destroy()
      return
    }
    this.space ??= new HyperspaceAndRainController()
    const warps = backdrop === 'hyperspace' && config.hyperspace.style !== 'off'
    this.space.update({
      pane: this.node,
      composerAnchor: this.anchor,
      config: { ...config, hyperspace: { ...config.hyperspace, previewMode: true }, effects: { ...config.effects, matrixRain: backdrop === 'rain' ? 'on' : 'off' } },
      state: { ...state, ultracode: true, hyperspaceActive: warps },
      nowMs,
      reducedMotion,
      target: this.clawd.hitEl,
    })
  }

  destroy() {
    this.clawd.unmount()
    this.ticker?.unmount()
    this.space?.destroy()
  }
}

export class SettingsStage {
  constructor({ getConfig, getWho, onTurnOn }) {
    this.getConfig = getConfig
    this.getWho = getWho
    this.who = null
    this.action = 'edit'
    this.agents = 2
    this.backdrop = null // 'hyperspace' | 'rain' while that tab is open
    this.last = 0
    this.dirty = true

    this.select = el(
      'select',
      { className: 't3bc-ns-select', 'aria-label': 'Action to play', onChange: e => this.play(e.target.value) },
      Object.entries(Object.groupBy(Object.entries(ACTIONS), ([, a]) => a.group)).map(([group, entries]) =>
        el('optgroup', { label: group }, entries.map(([id, a]) => el('option', { value: id, text: a.label }))),
      ),
    )
    this.agentText = el('output', { className: 't3bc-ns-value' })
    const composer = el('div', { className: 't3bc-ns-composer', role: 'group', 'aria-label': 'Preview' }, [
      iconButton('prev', 'Previous action', () => this.step(-1)),
      this.select,
      iconButton('next', 'Next action', () => this.step(1)),
      el('span', { className: 't3bc-ns-grow' }),
      iconButton('minus', 'Fewer agents', () => this.setAgents(this.agents - (this.agents > 10 ? 5 : 1))),
      this.agentText,
      iconButton('plus', 'More agents', () => this.setAgents(this.agents + (this.agents >= 10 ? 5 : 1))),
    ])
    this.chat = new MockChat({ composer })
    this.off = el('div', { className: 't3bc-ns-stage-off', hidden: true }, [
      el('span', { text: 'Busy Clawd is turned off.' }),
      el('button', { type: 'button', className: 't3bc-ns-btn', text: 'Turn on', onClick: onTurnOn }),
    ])
    this.chat.node.append(this.off)
    this.node = el('div', { className: 't3bc-ns-stage' }, [this.chat.node])
    this.play(this.action)
    this.setAgents(this.agents)
  }

  play(action) {
    this.action = action
    this.select.value = action
    this.invalidate()
  }

  step(by) {
    const ids = Object.values(Object.groupBy(Object.keys(ACTIONS), id => ACTIONS[id].group)).flat()
    this.play(ids[(ids.indexOf(this.action) + by + ids.length) % ids.length])
  }

  arrive(which) {
    this.play('idle')
    this.chat.clawd.arrival = { which, startMs: performance.now() }
  }

  setAgents(count, everyone = this.getConfig().subagents.everyone) {
    this.agents = Math.max(0, Math.min(everyone ? MOST_OF_EVERYONE : MOST_AGENTS, count))
    this.agentText.textContent = this.agents === 1 ? '1 agent' : `${this.agents} agents`
    this.invalidate()
  }

  invalidate() {
    this.dirty = true
  }

  draw(nowMs, reducedMotion) {
    const cfg = this.getConfig()
    const isStill = reducedMotion && !(this.backdrop === 'hyperspace' && hyperspaceMayMove(cfg.hyperspace, reducedMotion))
    if (isStill ? !this.dirty : nowMs - this.last < FRAME_MS) return
    this.last = nowMs
    this.dirty = false
    const isOn = cfg.effects.enabled !== false
    this.off.hidden = isOn
    // The stage is there to look at: no hover card over the settings.
    const config = { ...cfg, effects: { ...cfg.effects, interactive: false } }
    this.chat.draw({ config, action: this.action, agents: this.agents, who: this.who || this.getWho(), nowMs, reducedMotion, backdrop: isOn ? this.backdrop : null })
    if (!isOn) {
      this.chat.ticker.unmount()
      this.chat.space?.destroy()
    }
  }

  showBackdrop(backdrop) {
    this.backdrop = backdrop
    this.setTall(backdrop !== null)
  }

  setTall(isTall) {
    this.node.classList.toggle('is-tall', isTall)
    this.invalidate()
  }

  destroy() {
    this.chat.destroy()
  }
}
