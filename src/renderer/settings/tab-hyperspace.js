import { drawHyperspacePreview, drawRainPreview } from '../hyperspace.js'
import { block, el, section, stack, tileGrid } from './dom.js'

const LOOKS = [
  { id: 'backdrop-rail', label: 'Backdrop and rail', desc: 'Stars behind the chat, agents in a slim bar' },
  { id: 'stage', label: 'Stage', desc: 'A window to the agents above the message box' },
  { id: 'ribbon', label: 'Ribbon', desc: 'A strip along the message box' },
  { id: 'off', label: 'Off', desc: 'No hyperspace' },
]

const percent = v => `${Math.round(v * 100)}%`

export function hyperspaceTab(page) {
  const { controls, stage } = page
  stage.showBackdrop('hyperspace')
  page.onLeave(() => stage.showBackdrop(null))

  const space = section('Hyperspace', [
    tileGrid(
      LOOKS.map(look =>
        controls.tile({
          ...look,
          picture: page.canvas((c, ms) => drawHyperspacePreview(c, { ...page.config().hyperspace, style: look.id }, ms), 'live', 'is-wide'),
          isOn: cfg => cfg.hyperspace.style === look.id,
          onPick: () => controls.commit(cfg => { cfg.hyperspace.style = look.id }),
        }),
      ),
      'm',
      { 'aria-label': 'Look' },
    ),
    controls.segment({
      title: 'When it appears',
      options: [
        { id: 'ultracode-workflow', label: 'Ultracode and workflows' },
        { id: 'auto', label: 'Also with 2 or more agents' },
        { id: 'always', label: 'Always' },
      ],
      get: cfg => cfg.hyperspace.trigger,
      set: (cfg, v) => { cfg.hyperspace.trigger = v },
    }),
    controls.slider({
      title: 'Strength',
      min: 0.2,
      max: 1,
      step: 0.01,
      get: cfg => cfg.hyperspace.opacity,
      set: (cfg, v) => { cfg.hyperspace.opacity = v },
      format: percent,
    }),
    controls.slider({
      title: 'Speed',
      min: 0.4,
      max: 2.5,
      step: 0.1,
      get: cfg => cfg.hyperspace.warpSpeed,
      set: (cfg, v) => { cfg.hyperspace.warpSpeed = v },
      format: v => `${v.toFixed(1)}×`,
    }),
    controls.toggle({
      title: 'Messages between agents',
      desc: 'Beams and packets fly between agents that talk to each other.',
      get: cfg => cfg.hyperspace.showInteractions,
      set: (cfg, v) => { cfg.hyperspace.showInteractions = v },
    }),
    controls.toggle({
      title: 'Also with reduced motion',
      desc: 'Shows hyperspace although your system asks for less motion.',
      get: cfg => cfg.hyperspace.ignoreReducedMotion,
      set: (cfg, v) => { cfg.hyperspace.ignoreReducedMotion = v },
    }),
    controls.toggle({
      title: 'Try it in the chat',
      desc: 'Runs hyperspace with five made-up agents in your open thread until you turn this off.',
      get: cfg => cfg.hyperspace.previewMode,
      set: (cfg, v) => {
        cfg.hyperspace.previewMode = v
        if (v) page.sound.play('hyperspace', cfg)
      },
    }),
  ], 'What the chat looks like when many agents work at once.')

  const rain = section('Matrix rain', [
    block('When it appears', null, tileGrid(
      [
        { id: 'auto', label: 'With the Matrix theme' },
        { id: 'on', label: 'Always' },
        { id: 'off', label: 'Off' },
      ].map(mode =>
        controls.tile({
          ...mode,
          picture: page.canvas((c, ms) => drawRainPreview(c, { opacity: mode.id === 'off' ? 0 : page.config().effects.matrixRainOpacity }, ms), 'live', 'is-wide'),
          isOn: cfg => cfg.effects.matrixRain === mode.id,
          onPick: () => controls.commit(cfg => { cfg.effects.matrixRain = mode.id }),
        }),
      ),
      'm',
      { 'aria-label': 'When it appears' },
    )),
    controls.slider({
      title: 'Strength',
      min: 0.06,
      max: 0.6,
      step: 0.01,
      get: cfg => cfg.effects.matrixRainOpacity,
      set: (cfg, v) => { cfg.effects.matrixRainOpacity = v },
      format: percent,
    }),
  ], 'Green glyphs falling behind the chat.')

  // The stage shows whichever of the two is being changed
  for (const [node, backdrop] of [[space, 'hyperspace'], [rain, 'rain']]) {
    for (const type of ['pointerdown', 'focusin']) node.addEventListener(type, () => stage.showBackdrop(backdrop))
  }
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const note = isStill && el('p', { className: 't3bc-ns-row-desc' })
  if (note) {
    controls.onSync(cfg => {
      note.textContent = cfg.hyperspace.ignoreReducedMotion
        ? 'Your system asks for less motion, so rain stays off in the chat.'
        : 'Your system asks for less motion, so hyperspace and rain stay off in the chat. To see hyperspace all the same, turn on "Also with reduced motion".'
    })
  }
  return stack([
    note,
    space,
    rain,
  ])
}
