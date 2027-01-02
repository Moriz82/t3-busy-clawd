import { ACTIONS } from '../../activity.mjs'
import { button, el, section, stack, tileGrid } from './dom.js'
import { drawArrival, drawEffect, drawIdle, drawScene } from './draw.js'

const EFFECTS = [
  { key: 'paperPlanes', title: 'Paper planes', desc: 'A plane flies when a message is really sent to an agent or a thread.' },
  { key: 'idleLife', title: 'Idle life', desc: 'Small antics while he waits, silly thinking, and an entrance when you open a thread.' },
  { key: 'interactive', title: 'Petting and status card', desc: 'Click Clawd to pet him. Point at him to see tokens and agents.' },
  { key: 'celebrations', title: 'Celebrations', desc: 'Confetti and a cheer when a turn finishes.' },
  { key: 'faces', title: 'Facial expressions', desc: 'He and every helper pull faces that go with what they are doing, and change them now and then.' },
  { key: 'evilMode', title: 'Evil after a refusal', desc: 'When a safeguard stops the agent, lightning strikes, he grows horns and the chat turns red until your next message. Pet him to calm him.' },
  { key: 'intensityScaling', title: 'Busier when it is busy', desc: 'Typing sparks and speed grow with the number of tools and agents.' },
]
const SOUNDS = [
  { id: 'done', label: 'Turn finished' },
  { id: 'spawn', label: 'Agent started' },
  { id: 'approval', label: 'Needs you' },
  { id: 'pet', label: 'Petting' },
  { id: 'refused', label: 'Refused' },
  { id: 'hyperspace', label: 'Hyperspace' },
]

export function animationsTab(page) {
  const { controls, stage } = page
  const engine = window.__T3BC_ENGINE__
  const him = () => ({ avatar: page.leadAvatar(), outfit: page.config().him, fx: page.config().fx })
  const scene = action => page.canvas((c, ms, playing) => drawScene(c, { action, config: page.config(), avatar: page.leadAvatar(), ms, playing }), 'live', 'is-scene')

  const play = action => {
    stage.play(action)
    page.toast(`Playing "${ACTIONS[action].label}" above`)
  }

  const idle = (id, label, which) =>
    controls.tile({
      label,
      picture: page.canvas((c, ms, playing) => (which === null ? drawIdle(c, { ...him(), which: 0, ms: 0, playing: true }) : drawIdle(c, { ...him(), which: which ?? Math.floor(ms / 4000) % engine.IDLES.length, ms, playing })), 'hover', 'is-portrait'),
      isOn: cfg => cfg.idle === id,
      onPick: () => {
        controls.commit(cfg => { cfg.idle = id })
        stage.play('idle')
      },
    })

  const groups = Object.entries(Object.groupBy(Object.entries(ACTIONS), ([, a]) => a.group))

  return stack([
    section('Effects', EFFECTS.map(({ key, title, desc }) =>
      controls.toggle({
        title,
        desc,
        preview: page.canvas((c, ms, playing) => drawEffect(c, key, { ...him(), ms, playing }), 'live', 't3bc-ns-row-picture'),
        get: cfg => cfg.effects[key],
        set: (cfg, v) => { cfg.effects[key] = v },
      }),
    )),
    section('Actions', groups.map(([group, actions]) =>
      el('div', { className: 't3bc-ns-group' }, [
        el('h3', { className: 't3bc-ns-tiles-title', text: group }),
        tileGrid(actions.map(([id, a]) => controls.tile({ label: a.label, picture: scene(id), onPick: () => play(id) })), 'm', { 'aria-label': group }),
      ]),
    ), 'Everything he acts out. Pick one to play it on the stage above.'),
    section('While he waits', [
      tileGrid(
        [
          idle('default', 'Take turns', undefined),
          idle('stand', 'Stand still', null),
          ...engine.IDLES.map((item, i) => idle(item.id, item.name, i)),
        ],
        'm',
        { 'aria-label': 'While he waits' },
      ),
    ], `Let all ${engine.IDLES.length} take turns, or keep one.`),
    section('Entrances', [
      tileGrid(
        engine.ARRIVALS.map((arrival, which) =>
          controls.tile({
            label: arrival.name,
            picture: page.canvas((c, ms, playing) => drawArrival(c, { ...him(), which, ms, playing }), 'hover', 'is-portrait'),
            onPick: () => stage.arrive(which),
          }),
        ),
        'm',
        { 'aria-label': 'Entrances' },
      ),
    ], 'One is picked at random when you open a thread. Pick one to play it on the stage above.'),
    section('Sounds', [
      controls.toggle({
        title: 'Play sounds',
        desc: 'Soft chiptune cues.',
        get: cfg => cfg.effects.sound,
        set: (cfg, v) => { cfg.effects.sound = v },
      }),
      controls.slider({
        title: 'Volume',
        min: 0.05,
        max: 1,
        step: 0.05,
        get: cfg => cfg.effects.soundVolume,
        set: (cfg, v) => { cfg.effects.soundVolume = v },
        format: v => `${Math.round(v * 100)}%`,
      }),
      el('div', { className: 't3bc-ns-btn-row' }, SOUNDS.map(s => button(`▶ ${s.label}`, () => page.sound.playForced(s.id, page.config().effects.soundVolume), { 'aria-label': `Play "${s.label}"` }))),
    ]),
  ])
}
