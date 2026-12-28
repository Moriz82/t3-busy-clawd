/** The user's own characters: add, see, remove. */
import { listAvatars } from '../../avatars/index.js'
import { button, el, section, tileGrid } from './dom.js'
import { drawPortrait } from './draw.js'

const GUIDE = 'https://github.com/Moriz82/t3-busy-clawd/blob/main/docs/SPRITES.md'

const base64 = file =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

/** { manifest, png } from what was picked or dropped, or throws what to tell the user. */
async function readFiles(files) {
  const json = files.find(f => f.name.toLowerCase().endsWith('.json'))
  const png = files.find(f => f.name.toLowerCase().endsWith('.png'))
  if (!json) throw new Error('Add the sprite.json too. It says how to use the picture.')
  let manifest
  try {
    manifest = JSON.parse(await json.text())
  } catch {
    throw new Error(`${json.name} is not valid JSON.`)
  }
  return { manifest, png: png && (await base64(png)) }
}

export function spritesSection(page) {
  const problems = el('div', { className: 't3bc-ns-problems', role: 'alert', hidden: true })
  const folder = el('code')
  const broken = el('div', { className: 't3bc-ns-block', hidden: true })

  async function add(files) {
    if (!files.length) return
    problems.hidden = true
    try {
      const { ok, data } = await page.api('/api/sprites', await readFiles(files))
      if (!ok) throw new Error(data?.error || 'Cannot reach the bridge.')
      page.toast('Sprite added')
      listFolder()
    } catch (err) {
      problems.textContent = err.message
      problems.hidden = false
    }
  }

  const input = el('input', {
    type: 'file',
    multiple: '',
    accept: '.json,.png',
    hidden: true,
    onChange: async () => {
      await add([...input.files])
      input.value = ''
    },
  })
  const drop = el('div', { className: 't3bc-ns-drop' }, [
    el('div', {}, [
      el('div', { className: 't3bc-ns-row-title', text: 'Drop a sprite.json and its PNG here' }),
      el('div', { className: 't3bc-ns-row-desc' }, ['A recolored character needs only the sprite.json. ', el('a', { href: GUIDE, target: '_blank', rel: 'noreferrer', className: 't3bc-ns-link', text: 'How to make one' })]),
    ]),
    button('Choose files', () => input.click()),
    input,
  ])
  for (const type of ['dragenter', 'dragover']) {
    drop.addEventListener(type, e => {
      e.preventDefault()
      e.stopPropagation()
      drop.classList.add('is-over')
    })
  }
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'))
  drop.addEventListener('drop', e => {
    e.preventDefault()
    e.stopPropagation()
    drop.classList.remove('is-over')
    add([...e.dataTransfer.files])
  })

  const removeButton = (id, name) =>
    page.confirmButton('Remove', `Remove ${name}`, async () => {
      const { ok, data } = await page.api('/api/sprites/delete', { id })
      page.toast(ok ? `${name} removed` : data?.error || 'Cannot reach the bridge.')
      listFolder()
    })

  const mine = listAvatars().filter(a => a.custom)
  const cards = tileGrid(
    mine.map(a =>
      el('div', { className: 't3bc-ns-card-tile' }, [
        el('div', { className: 't3bc-ns-tile is-plain' }, [
          page.canvas((c, ms) => drawPortrait(c, { avatar: a.id, ms, playing: Math.floor(ms / 1600) % 3 === 2 }), 'live', 'is-portrait'),
          el('span', { className: 't3bc-ns-tile-label', text: a.name }),
          a.about && el('span', { className: 't3bc-ns-tile-desc', text: a.about }),
        ]),
        removeButton(a.id, a.name),
      ]),
    ),
    'm',
  )

  async function listFolder() {
    const { data } = await page.api('/api/sprites')
    if (!data) return
    folder.textContent = data.dir
    const list = data.problems || []
    broken.hidden = !list.length
    broken.replaceChildren(
      ...list.map(({ id, message }) =>
        el('div', { className: 't3bc-ns-field' }, [
          el('div', { className: 't3bc-ns-row-text' }, [el('div', { className: 't3bc-ns-row-title', text: `${id} does not work yet` }), el('div', { className: 't3bc-ns-row-desc', text: message })]),
          removeButton(id, id),
        ]),
      ),
    )
  }
  listFolder()

  return section('Your own sprites', [
    mine.length > 0 && cards,
    broken,
    drop,
    problems,
    el('div', { className: 't3bc-ns-row-desc' }, ['Kept in ', folder]),
  ], 'Added sprites show up in every avatar list on this page.')
}
