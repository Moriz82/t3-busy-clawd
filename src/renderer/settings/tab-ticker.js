import { formatElapsedClock, resolveQuips } from '../ticker.js'
import { block, el, section, stack, tileGrid } from './dom.js'

const PLACEMENTS = [
  { id: 'top-left', label: 'On the message box' },
  { id: 'below-bar', label: 'Below it' },
  { id: 'floating-hud', label: 'Floating in the chat' },
  { id: 'hidden', label: 'Hidden' },
]

const diagram = placement =>
  el('span', { className: 't3bc-ns-diagram', 'data-placement': placement, 'aria-hidden': 'true' }, [
    el('i', { className: 'is-line' }),
    el('i', { className: 'is-line is-short' }),
    el('i', { className: 'is-pill' }),
    el('i', { className: 'is-box' }),
  ])

export function tickerTab(page) {
  const { controls, catalog } = page

  const pills = el('div', { className: 't3bc-ns-pills' })
  let shown
  controls.onSync(({ ticker }) => {
    const key = JSON.stringify(ticker.customQuips)
    if (key === shown) return
    shown = key
    pills.replaceChildren(
      ...ticker.customQuips.map(quip =>
        el('span', { className: 't3bc-ns-pill' }, [
          quip,
          el('button', {
            type: 'button',
            'aria-label': `Remove ${quip}`,
            text: '×',
            onClick: () => controls.commit(cfg => { cfg.ticker.customQuips = cfg.ticker.customQuips.filter(q => q !== quip) }),
          }),
        ]),
      ),
    )
    pills.hidden = !ticker.customQuips.length
  })

  const input = el('input', { type: 'text', className: 't3bc-ns-input', placeholder: 'Megacooking...', 'aria-label': 'New phrase', maxlength: 80 })
  const add = el(
    'form',
    {
      className: 't3bc-ns-input-row',
      onSubmit: e => {
        e.preventDefault()
        const quip = input.value.trim()
        if (!quip) return
        input.value = ''
        controls.commit(cfg => { cfg.ticker.customQuips = [quip, ...cfg.ticker.customQuips.filter(q => q !== quip)] })
      },
    },
    [input, el('button', { type: 'submit', className: 't3bc-ns-btn is-primary', text: 'Add' })],
  )

  const count = el('div', { className: 't3bc-ns-row-desc' })
  controls.onSync(({ ticker }) => {
    const total = resolveQuips(ticker).length
    count.textContent = `${total} ${total === 1 ? 'phrase' : 'phrases'} in rotation.`
  })

  return stack([
    section('Status ticker', [
      controls.toggle({
        title: 'Show the ticker',
        desc: 'A short line with what is going on in the thread.',
        get: cfg => cfg.ticker.enabled,
        set: (cfg, v) => { cfg.ticker.enabled = v },
      }),
      block('Where it sits', null, tileGrid(
        PLACEMENTS.map(p =>
          controls.tile({
            label: p.label,
            picture: diagram(p.id),
            isOn: cfg => cfg.ticker.placement === p.id,
            onPick: () => controls.commit(cfg => { cfg.ticker.placement = p.id }),
          }),
        ),
        'm',
        { 'aria-label': 'Where it sits' },
      )),
      controls.toggle({
        title: 'Tokens',
        desc: 'Tokens in and out, like ↓48.2k ↑6.4k. Providers that do not split them show the context used.',
        get: cfg => cfg.ticker.showTokens,
        set: (cfg, v) => { cfg.ticker.showTokens = v },
      }),
      controls.toggle({
        title: 'Timer',
        desc: `How long the turn has been running, like ${formatElapsedClock(1000, 84_000)}.`,
        get: cfg => cfg.ticker.showElapsed,
        set: (cfg, v) => { cfg.ticker.showElapsed = v },
      }),
      controls.slider({
        title: 'Next phrase after',
        min: 1.5,
        max: 15,
        step: 0.5,
        get: cfg => cfg.ticker.rotateSec,
        set: (cfg, v) => { cfg.ticker.rotateSec = v },
        format: v => `${v.toFixed(1)} s`,
      }),
    ]),
    section('Phrases', [
      add,
      pills,
      controls.toggle({
        title: 'Only my phrases',
        desc: `Leaves out the ${catalog.defaultQuips.length} built-in ones.`,
        get: cfg => cfg.ticker.excludeDefaults,
        set: (cfg, v) => { cfg.ticker.excludeDefaults = v },
      }),
      count,
    ], 'What the ticker says while an agent works.'),
  ])
}
