import { el, section, stack, tileGrid } from './dom.js'
import { modelFor } from '../../avatars/index.js'
import { agentAvatar, drawLook } from './draw.js'
import { applyFullLook, applySavedLook, deleteLook, saveLook, wearsLook } from './looks.js'
import { SAMPLE_AGENTS } from './stage.js'

/** Page, card, text and accent color of each palette in src/palettes.mjs, dark and light. */
const STOCK = ['#000000', '#111111', '#f5f5f5', '#346bf1', '#fcfcfc', '#ffffff', '#27272a', '#1b4ed8']
const SWATCHES = {
  default: STOCK,
  'blue-team': ['#050a14', '#0c1629', '#e8f2ff', '#2563eb', '#f4f8fc', '#ffffff', '#0f1f38', '#1d4ed8'],
  'red-team': ['#0a0507', '#150a0f', '#f8ecef', '#e11d48', '#fcf6f7', '#ffffff', '#2a1016', '#be123c'],
  hacked: ['#030804', '#07140a', '#d4ffe0', '#16a34a', '#f2faf3', '#ffffff', '#0d2614', '#15803d'],
  matrix: ['#000000', '#060f08', '#e6ffec', '#00e65c', '#f4fbf5', '#ffffff', '#0d2614', '#15803d'],
}
const swatch = colors =>
  el('span', { className: 't3bc-ns-swatch', 'aria-hidden': 'true' }, [colors.slice(0, 4), colors.slice(4)].map(([page, card, text, accent]) =>
    el('i', { style: `--page:${page};--card:${card};--text:${text};--accent:${accent}` }, [el('b'), el('b')]),
  ))

export function presetsTab(page) {
  const { controls, catalog } = page

  const lookPicture = look =>
    page.canvas(
      (c, ms, playing) => {
        const cfg = page.config()
        drawLook(c, { look, avatar: modelFor(page.leadAvatar()), avatars: SAMPLE_AGENTS.slice(0, 4).map(agent => modelFor(agentAvatar(cfg, agent))), fx: look.fx ?? cfg.fx, ms: playing ? ms : 0 })
      },
      'hover',
      'is-portrait',
    )

  const mine = el('div', { className: 't3bc-ns-block' })
  let shown
  controls.onSync(({ favorites }) => {
    const key = JSON.stringify(favorites)
    if (key === shown) return
    shown = key
    mine.hidden = !favorites.length
    mine.replaceChildren(
      tileGrid(
        favorites.map(look => {
          const remove = page.confirmButton('Delete', `Delete "${look.name}"`, () => controls.commit(cfg => deleteLook(cfg, look.id)))
          return el('div', { className: 't3bc-ns-card-tile' }, [
            controls.tile({
              label: look.name,
              picture: lookPicture(look),
              isOn: cfg => wearsLook(cfg, look) && (look.fx ?? cfg.fx) === cfg.fx && (look.computer ?? cfg.computer) === cfg.computer,
              onPick: () => {
                controls.commit(cfg => applySavedLook(cfg, look))
                page.toast(`"${look.name}" applied`)
              },
            }),
            remove,
          ])
        }),
        'l',
        { 'aria-label': 'Your presets' },
      ),
    )
  })

  const name = el('input', { type: 'text', className: 't3bc-ns-input', maxlength: 60, placeholder: 'Name', 'aria-label': 'Preset name' })
  const save = el(
    'form',
    {
      className: 't3bc-ns-input-row',
      onSubmit: e => {
        e.preventDefault()
        const label = name.value.trim() || `Preset ${page.config().favorites.length + 1}`
        controls.commit(cfg => saveLook(cfg, `fav-${Date.now()}`, label))
        name.value = ''
        page.toast(`"${label}" saved`)
      },
    },
    [name, el('button', { type: 'submit', className: 't3bc-ns-btn is-primary', text: 'Save current look' })],
  )

  const activeTheme = () => page.state().activeThemeId || 't3-code'
  const themeTiles = catalog.presets.map(preset => {
    const themeId = preset.id === 'default' ? 't3-code' : preset.themeId
    const label = preset.id === 'default' ? 'Stock T3 Code' : preset.name.replace(/^Busy Clawd:\s*/i, '')
    const node = controls.tile({
      label,
      picture: swatch(SWATCHES[preset.id] || STOCK),
      onPick: async () => {
        const { ok } = await page.api('/api/activate-theme', { themeId, preset: preset.id })
        page.toast(ok ? `T3 Code now uses ${label}` : 'T3 Code did not take the theme. Is the bridge running?')
        if (ok) for (const other of themeTiles) other.setAttribute('aria-pressed', String(other === node))
      },
    })
    node.setAttribute('aria-pressed', String(activeTheme() === themeId))
    return node
  })

  return stack([
    section('Your presets', [save, mine], 'Keeps the outfit, squad, color effect and computer you have on now.'),
    section(
      'Full looks',
      [
        tileGrid(
          catalog.crews.map(crew =>
            controls.tile({
              label: crew.name,
              picture: lookPicture(crew),
              isOn: cfg => wearsLook(cfg, crew),
              onPick: () => {
                controls.commit(cfg => applyFullLook(cfg, crew))
                page.toast(`Lead and squad now wear ${crew.name}`)
              },
            }),
          ),
          'l',
          { 'aria-label': 'Full looks' },
        ),
      ],
      'Sets the lead and the squad together. To dress only the helpers, use Subagents.',
    ),
    section('T3 Code colors', [tileGrid(themeTiles, 'm', { 'aria-label': 'T3 Code colors' })], "Changes T3 Code's color theme. Clawd and the helpers keep their outfits."),
  ])
}
