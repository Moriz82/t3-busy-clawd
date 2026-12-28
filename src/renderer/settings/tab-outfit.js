import { section, stack, tileGrid } from './dom.js'
import { dressAllToggle, outfitPicker } from './pickers.js'
import { drawScene } from './draw.js'

const EFFECTS = [
  { id: 'none', label: 'Natural' },
  { id: 'blue-team', label: 'Blue team' },
  { id: 'red-team', label: 'Red team' },
  { id: 'hacked', label: 'Hacked' },
]

export function outfitTab(page) {
  const { controls, catalog } = page
  const scene = (change, className) =>
    page.canvas(
      (c, ms, playing) => drawScene(c, { action: 'edit', config: { ...page.config(), ...change }, avatar: page.leadAvatar(), ms, playing }),
      'hover',
      className,
    )

  return stack([
    section(
      'Outfit',
      [dressAllToggle(controls), outfitPicker(page, 'lead')],
      'Dresses the lead only. Helpers have their own outfits under Subagents.',
    ),
    section('Color effect', [
      tileGrid(
        EFFECTS.map(fx =>
          controls.tile({
            label: fx.label,
            picture: scene({ fx: fx.id }, 'is-scene'),
            isOn: cfg => (cfg.fx || 'none') === fx.id,
            onPick: () => controls.commit(cfg => { cfg.fx = fx.id }),
          }),
        ),
        'm',
        { 'aria-label': 'Color effect' },
      ),
    ], 'Recolors Clawd, the helpers and their computers.'),
    section('Computer', [
      tileGrid(
        catalog.computers.map(computer =>
          controls.tile({
            label: computer.name,
            picture: scene({ computer: computer.id }, 'is-scene'),
            isOn: cfg => Number(cfg.computer) === computer.id,
            onPick: () => controls.commit(cfg => { cfg.computer = computer.id }),
          }),
        ),
        'm',
        { 'aria-label': 'Computer' },
      ),
    ]),
    section('Size and place', [
      controls.slider({
        title: 'Size',
        min: 60,
        max: 160,
        step: 5,
        get: cfg => cfg.size,
        set: (cfg, v) => { cfg.size = v },
        format: v => `${v}%`,
      }),
      controls.segment({
        title: 'Place on the message box',
        options: [
          { id: 'left', label: 'Left' },
          { id: 'center', label: 'Center' },
          { id: 'right', label: 'Right' },
        ],
        get: cfg => cfg.position,
        set: (cfg, v) => { cfg.position = v },
      }),
    ]),
  ])
}
