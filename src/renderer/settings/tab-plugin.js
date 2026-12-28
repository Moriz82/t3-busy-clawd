import { button, el, section, stack } from './dom.js'

export function pluginTab(page) {
  const { controls } = page
  const status = el('div', { className: 't3bc-ns-row-title', role: 'status' })
  const paths = el('dl', { className: 't3bc-ns-paths' })
  const install = button('Install', () => change('install'), { className: 'is-primary' })
  const remove = page.confirmButton('Remove', 'Remove the startup hook', () => change('uninstall'))

  async function change(action) {
    const { ok } = await page.api('/api/plugin-hook', { action })
    page.toast(!ok ? 'That did not work. Is the bridge running?' : action === 'install' ? 'Startup hook installed' : 'Startup hook removed')
    show()
  }

  async function show() {
    const { data: st } = await page.api('/api/plugin-status')
    status.textContent = !st ? 'Cannot reach the bridge' : st.installed ? 'Startup hook installed' : 'Startup hook not installed'
    install.textContent = st?.installed ? 'Install again' : 'Install'
    remove.hidden = !st?.installed
    paths.replaceChildren(
      ...[['Bridge', page.bridgeUrl], ['Launcher', st?.paths?.wrapperBin], ['Desktop entry', st?.paths?.desktopOverride]]
        .filter(([, value]) => value)
        .flatMap(([name, value]) => [el('dt', { text: name }), el('dd', {}, [el('code', { text: value })])]),
    )
  }
  status.textContent = 'Checking the startup hook'
  show()

  return stack([
    section('Busy Clawd', [
      controls.toggle({
        title: 'Show Busy Clawd',
        desc: 'Turns Clawd, the ticker and every effect on or off.',
        get: cfg => cfg.effects.enabled,
        set: (cfg, v) => { cfg.effects.enabled = v },
      }),
    ]),
    section('Startup hook', [
      el('div', { className: 't3bc-ns-field' }, [status, el('div', { className: 't3bc-ns-btn-row' }, [remove, install])]),
      paths,
    ], "Loads the plugin whenever T3 Code starts. It uses a launcher in your user folder, never changes T3 Code's own files, and keeps working after updates."),
  ])
}
