import { MODEL_FAMILIES, PROVIDERS, listAvatars } from '../../avatars/index.js'
import { button, el, section, stack, tileGrid } from './dom.js'
import { agentAvatar, avatarName, drawPortrait } from './draw.js'
import { avatarPicker } from './pickers.js'
import { spritesSection } from './sprites.js'

export function characterTab(page) {
  const { controls, stage } = page

  const lead = avatarPicker(page, {
    label: 'Lead',
    first: { label: 'Automatic', desc: 'Follows the model', avatar: cfg => agentAvatar(cfg, page.who()) },
    get: cfg => (cfg.avatars.lead === 'auto' ? null : cfg.avatars.lead),
    set: (cfg, id) => { cfg.avatars.lead = id || 'auto' },
  })

  let open = null // { trigger, panel }
  const close = () => {
    open?.trigger.setAttribute('aria-expanded', 'false')
    open?.panel.remove()
    open = null
  }

  /** A provider or model with its avatar. Opens a picker under its row. */
  function target({ label, map, key, who, row, standard }) {
    const own = cfg => cfg.avatars[map][key] ?? null
    const note = el('span', { className: 't3bc-ns-tile-desc' })
    controls.onSync(cfg => { note.textContent = own(cfg) ? avatarName(own(cfg)) : 'Default' })
    const trigger = el(
      'button',
      {
        type: 'button',
        className: 't3bc-ns-tile',
        'aria-expanded': 'false',
        onClick: () => {
          const wasOpen = open?.trigger === trigger
          close()
          stage.who = who
          stage.invalidate()
          if (wasOpen) return
          const picker = avatarPicker(page, {
            label: `Avatar for ${label}`,
            first: { label: 'Default', desc: avatarName(standard(page.config())), avatar: standard },
            get: own,
            set: (cfg, id) => {
              if (id) cfg.avatars[map][key] = id
              else delete cfg.avatars[map][key]
            },
          })
          const panel = el('div', { className: 't3bc-ns-panel' }, [
            el('div', { className: 't3bc-ns-panel-head' }, [
              el('span', { className: 't3bc-ns-row-title', text: `Avatar for ${label}` }),
              button('Done', () => {
                close()
                trigger.focus()
              }),
            ]),
            picker,
          ])
          row.append(panel)
          trigger.setAttribute('aria-expanded', 'true')
          open = { trigger, panel }
        },
      },
      [
        page.canvas((c, ms, playing) => drawPortrait(c, { avatar: agentAvatar(page.config(), who), ms, playing }), 'hover', 'is-portrait'),
        el('span', { className: 't3bc-ns-tile-label', text: label }),
        note,
      ],
    )
    return trigger
  }

  const without = (cfg, map, key) => {
    const { [key]: _, ...rest } = cfg.avatars[map]
    return { ...cfg, avatars: { ...cfg.avatars, [map]: rest } }
  }

  const providerTarget = (provider, row) => {
    const who = { driver: provider.id, provider: provider.id, model: null }
    return target({ label: provider.label, map: 'providers', key: provider.id, who, row, standard: cfg => agentAvatar(without(cfg, 'providers', provider.id), who) })
  }
  const familyTarget = (family, provider, row) => {
    const who = { driver: provider?.id, provider: provider?.id, model: family.id }
    return target({ label: family.label, map: 'models', key: family.id, who, row, standard: cfg => agentAvatar(without(cfg, 'models', family.id), who) })
  }
  /** One row: something on the left, its tiles on the right. */
  const line = (left, label, tilesFor) => {
    const row = el('div', { className: 't3bc-ns-provider' })
    row.append(el('div', { className: 't3bc-ns-provider-line' }, [left(row), tileGrid(tilesFor(row), 's', { 'aria-label': label })]))
    return row
  }
  const heading = text => () => el('span', { className: 't3bc-ns-row-title t3bc-ns-provider-name', text })

  const familiesOf = provider => MODEL_FAMILIES.filter(f => f.group === provider.label)
  const withModels = PROVIDERS.filter(p => familiesOf(p).length)
  const rows = [
    ...withModels.map(p => line(row => providerTarget(p, row), `${p.label} models`, row => familiesOf(p).map(f => familyTarget(f, p, row)))),
    line(heading('Other providers'), 'Other providers', row => PROVIDERS.filter(p => !withModels.includes(p)).map(p => providerTarget(p, row))),
    line(heading('Other models'), 'Other models', row => MODEL_FAMILIES.filter(f => !withModels.some(p => p.label === f.group)).map(f => familyTarget(f, null, row))),
  ]

  const reset = button('Use all defaults', () => {
    close()
    controls.commit(cfg => {
      cfg.avatars.providers = {}
      cfg.avatars.models = {}
    })
  })
  const resetRow = el('div', { className: 't3bc-ns-btn-row' }, [reset])
  controls.onSync(cfg => {
    resetRow.hidden = !Object.keys(cfg.avatars.providers).length && !Object.keys(cfg.avatars.models).length
  })

  return stack([
    section('Lead', [lead], `Who sits on your message box. ${listAvatars().length} avatars to choose from.`),
    section('By provider and model', [...rows, resetRow], 'Used for agents, and for the lead when it is automatic. A model set here wins over its provider.'),
    spritesSection(page),
  ])
}
