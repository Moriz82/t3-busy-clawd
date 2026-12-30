import { el, section, stack } from './dom.js'

export function pluginTab(page) {
  const { controls } = page
  const status = el('div', { className: 't3bc-ns-row-title', role: 'status', text: 'Checking the plugin' })
  const facts = el('dl', { className: 't3bc-ns-paths' })

  page.api('/api/plugin-status').then(({ data: st }) => {
    status.textContent = !st ? 'Cannot reach the bridge' : st.installed ? 'Starts together with T3 Code' : 'Does not start by itself yet'
    const command = `node bin/t3-busy-clawd.mjs ${st?.installed ? 'uninstall-plugin' : 'install-plugin'}`
    facts.replaceChildren(
      ...[['Bridge', page.bridgeUrl], ['Interface', st?.dir], [st?.installed ? 'To remove' : 'To install', st && command]]
        .filter(([, value]) => value)
        .flatMap(([name, value]) => [el('dt', { text: name }), el('dd', {}, [el('code', { text: value })])]),
    )
  })

  return stack([
    section('Busy Clawd', [
      controls.toggle({
        title: 'Show Busy Clawd',
        desc: 'Turns Clawd, the ticker and every effect on or off.',
        get: cfg => cfg.effects.enabled,
        set: (cfg, v) => { cfg.effects.enabled = v },
      }),
    ]),
    section('Installation', [el('div', { className: 't3bc-ns-field' }, [status]), facts], "Never changes T3 Code's own files, and keeps up with its updates by itself."),
  ])
}
