/** Pickers shared by several tabs: an avatar, and one performer's outfit. */
import { listAvatars, modelFor } from '../../avatars/index.js'
import { button, el, tileGrid } from './dom.js'
import { drawPortrait } from './draw.js'
import { dress } from './looks.js'

const SLOTS = [
  { id: 'hat', label: 'Hats', none: 'No hat' },
  { id: 'clothes', label: 'Clothes', none: 'No clothes' },
  { id: 'accessory', label: 'Accessories', none: 'No accessory' },
]
const SHORT_LIST = 20

/** first = an extra tile in front ("Automatic", "Default"): { label, desc, avatar: cfg => id }. Its value is null. */
export function avatarPicker(page, { label, first, get, set }) {
  const { controls } = page
  const tile = (name, desc, avatarOf, value) =>
    controls.tile({
      label: name,
      desc,
      picture: page.canvas((c, ms, playing) => drawPortrait(c, { avatar: avatarOf(page.config()), ms, playing }), 'hover', 'is-portrait'),
      isOn: cfg => get(cfg) === value,
      onPick: () => controls.commit(cfg => set(cfg, value)),
    })
  return tileGrid(
    [first && tile(first.label, first.desc, first.avatar, null), ...listAvatars().map(a => tile(a.name, a.custom ? 'Yours' : a.group !== a.name && a.group, () => a.id, a.id))],
    's',
    { 'aria-label': label },
  )
}

export const dressAllToggle = controls =>
  controls.toggle({
    title: 'Dress every character',
    desc: 'Off, only Clawd and your own sprites wear outfits. Opus, Codex and the others keep their own look.',
    get: cfg => cfg.avatars.dressAll,
    set: (cfg, v) => { cfg.avatars.dressAll = v },
  })

/** place = 'lead' or 0..4. */
export function outfitPicker(page, place) {
  const { controls, catalog } = page
  const outfitOf = cfg => (place === 'lead' ? cfg.him : cfg.minis[place]) || {}
  let query = ''
  let slotShown = page.memory.slot || 'hat'
  let showAll = false

  const groups = SLOTS.map(slot => {
    const worn = outfitOf(page.config())[slot.id]
    const items = [...catalog[slot.id]].sort((a, b) => (b.id === worn) - (a.id === worn))
    const tiles = [{ id: '', name: slot.none }, ...items].map(item => ({
      name: item.name.toLowerCase(),
      node: controls.tile({
        label: item.name,
        picture: page.canvas(
          (c, ms, playing) => drawPortrait(c, { avatar: modelFor(page.leadAvatar()), outfit: item.id ? { [slot.id]: item.id } : {}, fx: page.config().fx, ms, playing }),
          'hover',
          'is-portrait',
        ),
        isOn: cfg => (outfitOf(cfg)[slot.id] || '') === item.id,
        onPick: () => controls.commit(cfg => dress(cfg, place, slot.id, item.id)),
      }),
    }))
    const heading = el('h3', { className: 't3bc-ns-tiles-title', text: slot.label })
    const more = el('button', {
      type: 'button',
      className: 't3bc-ns-link',
      text: `Show all ${items.length} ${slot.label.toLowerCase()}`,
      onClick: () => {
        showAll = true
        filter()
        tiles[SHORT_LIST + 1].node.focus()
      },
    })
    return { slot, tiles, heading, more, node: el('div', { className: 't3bc-ns-group' }, [heading, tileGrid(tiles.map(t => t.node), 's', { 'aria-label': slot.label }), more]) }
  })

  const tabs = SLOTS.map(slot =>
    el('button', {
      type: 'button',
      className: 't3bc-ns-seg-btn',
      text: `${slot.label} (${catalog[slot.id].length})`,
      onClick: () => {
        slotShown = page.memory.slot = slot.id
        showAll = false
        search.value = query = ''
        filter()
      },
    }),
  )
  const empty = el('div', { className: 't3bc-ns-row-desc', role: 'status' })
  const search = el('input', {
    type: 'search',
    className: 't3bc-ns-input',
    placeholder: 'Search everything',
    'aria-label': 'Search hats, clothes and accessories',
    onInput: () => {
      query = search.value.trim().toLowerCase()
      filter()
    },
  })

  function filter() {
    let found = 0
    groups.forEach(({ slot, tiles, heading, more, node }, i) => {
      const open = query ? true : slot.id === slotShown
      let shown = 0
      tiles.forEach((tile, n) => {
        const match = open && (query ? n > 0 && tile.name.includes(query) : showAll || n <= SHORT_LIST)
        tile.node.hidden = !match
        if (match) shown++
      })
      found += shown
      node.hidden = !shown
      heading.hidden = !query
      more.hidden = Boolean(query) || showAll || tiles.length <= SHORT_LIST + 1
      tabs[i].setAttribute('aria-pressed', String(!query && slot.id === slotShown))
    })
    empty.textContent = query && !found ? `Nothing matches "${search.value.trim()}".` : ''
    empty.hidden = !empty.textContent
  }
  filter()

  const wearing = el('span', { className: 't3bc-ns-row-desc' })
  const clear = button('Take it all off', () => controls.commit(cfg => SLOTS.forEach(slot => dress(cfg, place, slot.id, ''))))
  controls.onSync(cfg => {
    const worn = SLOTS.flatMap(slot => catalog[slot.id].find(item => item.id === outfitOf(cfg)[slot.id])?.name || [])
    wearing.textContent = worn.length ? `Wearing ${worn.join(', ')}` : 'Wearing nothing yet'
    clear.disabled = !worn.length
  })

  return el('div', { className: 't3bc-ns-block' }, [
    el('div', { className: 't3bc-ns-toolbar' }, [wearing, clear]),
    el('div', { className: 't3bc-ns-toolbar' }, [el('div', { className: 't3bc-ns-seg', role: 'group', 'aria-label': 'Kind' }, tabs), search]),
    ...groups.map(g => g.node),
    empty,
  ])
}
