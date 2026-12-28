/**
 * The "Busy Clawd" page inside T3 Code's Settings: puts itself in the sidebar, swaps itself in for T3's page and puts that
 * back on leave. What is on the page lives in settings/.
 */
import { listAvatars } from '../avatars/index.js'
import { routeFromLocation } from './scope.js'
import { Controls, button, el, stack } from './settings/dom.js'
import { leadAvatar } from './settings/draw.js'
import { PreviewScheduler } from './settings/previews.js'
import { SettingsStage } from './settings/stage.js'
import { animationsTab } from './settings/tab-animations.js'
import { characterTab } from './settings/tab-character.js'
import { hyperspaceTab } from './settings/tab-hyperspace.js'
import { outfitTab } from './settings/tab-outfit.js'
import { pluginTab } from './settings/tab-plugin.js'
import { presetsTab } from './settings/tab-presets.js'
import { subagentsTab } from './settings/tab-subagents.js'
import { tickerTab } from './settings/tab-ticker.js'

const CLAWD_ICON_SVG = `<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg>`

const TABS = [
  { id: 'character', label: 'Character', build: characterTab },
  { id: 'outfit', label: 'Outfit', build: outfitTab },
  { id: 'subagents', label: 'Subagents', build: subagentsTab },
  { id: 'presets', label: 'Presets', build: presetsTab },
  { id: 'ticker', label: 'Ticker', build: tickerTab },
  { id: 'hyperspace', label: 'Hyperspace', build: hyperspaceTab },
  { id: 'animations', label: 'Animations', build: animationsTab },
  { id: 'plugin', label: 'Plugin', build: pluginTab },
]
/** Who the preview draws while no thread is open. */
const SOMEONE = { driver: 'claudeAgent', provider: 'claudeAgent', model: null }

const onSettingsRoute = () => routeFromLocation(location).startsWith('/settings')

export class NativeSettingsController {
  constructor({ bridgeUrl, getConfig, setConfig, getCatalog, getState, sound }) {
    this.bridgeUrl = bridgeUrl
    this.getConfig = getConfig
    this.setConfig = setConfig
    this.getCatalog = getCatalog
    this.getState = getState
    this.sound = sound

    this.navBtn = null
    this.panelEl = null
    this.nativeActive = null
    this.active = false
    this.subtab = 'character'
    this.memory = {}
    this.saveTimer = null
    this.toastTimer = null
    this.shell = null // what is on the page while it is open
  }

  openNativeTab() {
    if (!onSettingsRoute()) {
      if (location.hash.startsWith('#/')) {
        location.hash = '#/settings/appearance'
      } else {
        history.pushState({}, '', '/settings/appearance')
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
      setTimeout(() => this.activateTab(), 280)
      return
    }
    this.activateTab()
  }

  scanAndMount() {
    if (!onSettingsRoute()) {
      if (this.active) this.deactivateTab()
      return
    }

    const appearanceItem = document.querySelector('[data-settings-section="/settings/appearance"]')
    if (!appearanceItem) return
    const navGroupList = appearanceItem.parentElement?.parentElement || appearanceItem.parentElement
    if (!navGroupList) return

    if (!document.querySelector('[data-t3bc-settings-nav="true"]')) {
      const li = document.createElement(appearanceItem.parentElement?.tagName === 'LI' ? 'li' : 'div')
      li.className = appearanceItem.parentElement?.className || ''
      li.setAttribute('data-t3bc-settings-nav-item', 'true')

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = appearanceItem.className
      btn.setAttribute('data-t3bc-settings-nav', 'true')
      btn.setAttribute('data-settings-section', '/settings/busy-clawd')
      btn.innerHTML = `${CLAWD_ICON_SVG}<span class="truncate">Busy Clawd</span>`
      btn.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        this.activateTab()
      })

      li.appendChild(btn)
      if (appearanceItem.parentElement && appearanceItem.parentElement.parentNode === navGroupList) {
        appearanceItem.parentElement.insertAdjacentElement('afterend', li)
      } else {
        navGroupList.appendChild(li)
      }
      this.navBtn = btn

      // Clicking any native settings tab restores T3 Code's built-in view
      const navRoot = appearanceItem.closest('nav')
      if (navRoot && !navRoot.dataset.t3bcHooked) {
        navRoot.dataset.t3bcHooked = '1'
        navRoot.addEventListener('click', ev => {
          const target = ev.target instanceof Element ? ev.target.closest('[data-settings-section]') : null
          if (target && target.getAttribute('data-settings-section') !== '/settings/busy-clawd') {
            this.deactivateTab()
          }
        })
      }
    }

    if (this.active && (!this.panelEl || !this.panelEl.isConnected)) {
      this.activateTab()
    }
  }

  findSettingsContentHost() {
    const nav = document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest('nav')
    if (!nav) return null
    const container = nav.parentElement
    if (!container) return null
    const contentCol = Array.from(container.children).find(ch => ch !== nav)
    if (!contentCol) return null
    // Inside contentCol: [header, contentWrapper]
    const bodyWrap = Array.from(contentCol.children).find(ch => ch.tagName !== 'HEADER')
    return { contentCol, header: contentCol.querySelector('header'), bodyWrap }
  }

  activateTab() {
    const parts = this.findSettingsContentHost()
    if (!parts || !parts.bodyWrap) return

    this.active = true
    parts.contentCol.dataset.t3bcActive = ''
    // Highlight our nav button & unhighlight native active buttons
    const nav = document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest('nav')
    if (nav) {
      for (const item of nav.querySelectorAll('[data-settings-section]')) {
        if (item.getAttribute('data-settings-section') === '/settings/busy-clawd') {
          item.setAttribute('aria-current', 'page')
          item.setAttribute('data-active', 'true')
        } else if (item.hasAttribute('aria-current')) {
          this.nativeActive = { item, dataActive: item.getAttribute('data-active') }
          item.removeAttribute('aria-current')
          item.removeAttribute('data-active')
        }
      }
    }

    // Update breadcrumb label cleanly
    const currentCrumb = parts.header?.querySelector('[aria-current="page"], .truncate')
    if (currentCrumb) {
      if (!currentCrumb.dataset.t3bcOrigText) currentCrumb.dataset.t3bcOrigText = currentCrumb.textContent
      currentCrumb.textContent = 'Busy Clawd'
    }

    // Hide native inner child & show our Busy Clawd panel
    for (const ch of Array.from(parts.bodyWrap.children)) {
      if (ch.id !== 't3bc-native-settings-panel') {
        ch.dataset.t3bcPrevDisplay ??= ch.style.display
        ch.style.display = 'none'
      }
    }

    if (!this.panelEl || !this.panelEl.isConnected) {
      this.panelEl = document.createElement('div')
      this.panelEl.id = 't3bc-native-settings-panel'
      this.panelEl.className = 't3bc-ns-root'
      parts.bodyWrap.appendChild(this.panelEl)
    }
    this.panelEl.style.display = 'flex'
    this.closeShell()
    this.openShell()
  }

  deactivateTab() {
    this.active = false
    this.closeShell()
    if (this.panelEl) this.panelEl.style.display = 'none'
    const parts = this.findSettingsContentHost()
    if (parts) delete parts.contentCol.dataset.t3bcActive
    if (parts?.bodyWrap) {
      for (const ch of Array.from(parts.bodyWrap.children)) {
        if (ch.dataset.t3bcPrevDisplay !== undefined) {
          ch.style.display = ch.dataset.t3bcPrevDisplay
          delete ch.dataset.t3bcPrevDisplay
        }
      }
    }
    const currentCrumb = parts?.header?.querySelector('[data-t3bc-orig-text]')
    if (currentCrumb) {
      currentCrumb.textContent = currentCrumb.dataset.t3bcOrigText
      delete currentCrumb.dataset.t3bcOrigText
    }
    const btn = document.querySelector('[data-t3bc-settings-nav="true"]')
    if (btn) {
      btn.removeAttribute('aria-current')
      btn.removeAttribute('data-active')
    }
    if (this.nativeActive) {
      const { item, dataActive } = this.nativeActive
      item.setAttribute('aria-current', 'page')
      if (dataActive !== null) item.setAttribute('data-active', dataActive)
      this.nativeActive = null
    }
  }

  openShell() {
    const stage = new SettingsStage({
      getConfig: this.getConfig,
      getWho: () => this.who(),
      onTurnOn: () => this.commit(cfg => { cfg.effects.enabled = true }),
    })
    const previews = new PreviewScheduler()
    previews.stage = stage
    const toast = el('div', { className: 't3bc-ns-toast', role: 'status' })
    const scroll = el('div', { className: 't3bc-ns-scroll', role: 'tabpanel', id: 't3bc-ns-tabpanel', tabindex: '-1' })
    const tabs = TABS.map(tab =>
      el('button', {
        type: 'button',
        role: 'tab',
        id: `t3bc-ns-tab-${tab.id}`,
        'aria-controls': 't3bc-ns-tabpanel',
        className: 't3bc-ns-tab',
        text: tab.label,
        onClick: () => this.openTab(tab.id),
      }),
    )
    const list = el('div', { className: 't3bc-ns-tabs', role: 'tablist', 'aria-label': 'Busy Clawd settings' }, tabs)
    list.addEventListener('keydown', e => {
      const at = tabs.indexOf(document.activeElement)
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key]
      if (at < 0 || to === undefined) return
      e.preventDefault()
      const next = (to + tabs.length) % tabs.length
      this.openTab(TABS[next].id)
      tabs[next].focus()
    })
    this.shell = { stage, previews, toast, scroll, tabs, controls: null, leave: [], builtFor: null }
    this.panelEl.replaceChildren(list, el('div', { className: 't3bc-ns-pinned' }, [stage.node, toast]), scroll)
    this.openTab(this.subtab)
    previews.start()
  }

  closeShell() {
    if (!this.shell) return
    for (const fn of this.shell.leave) fn()
    this.shell.previews.stop()
    this.shell.stage.destroy()
    this.shell = null
    this.panelEl.replaceChildren()
  }

  openTab(id) {
    this.subtab = id
    this.shell.stage.who = null
    this.buildTab()
    this.shell.scroll.scrollTop = 0
  }

  buildTab() {
    const { shell } = this
    for (const fn of shell.leave) fn()
    shell.leave = []
    TABS.forEach((tab, i) => {
      const isOn = tab.id === this.subtab
      shell.tabs[i].setAttribute('aria-selected', String(isOn))
      shell.tabs[i].tabIndex = isOn ? 0 : -1
      if (isOn) {
        shell.scroll.setAttribute('aria-labelledby', shell.tabs[i].id)
        shell.tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    })
    shell.previews.reset(shell.scroll)
    shell.controls = new Controls({ getConfig: this.getConfig, commit: (mutator, options) => this.commit(mutator, options) })
    shell.builtFor = this.contentKey()
    const catalog = this.getCatalog()
    const body = catalog
      ? TABS.find(tab => tab.id === this.subtab).build(this.page(catalog))
      : stack([el('p', { className: 't3bc-ns-row-desc', text: `Waiting for the Busy Clawd bridge at ${this.bridgeUrl}. Start it with "t3-busy-clawd gui".` })])
    shell.scroll.replaceChildren(el('div', { className: 't3bc-ns-inner' }, [body]))
  }

  /** What the tabs are built from. Anything else that changes is shown in place. */
  contentKey() {
    return JSON.stringify([Boolean(this.getCatalog()), listAvatars()])
  }

  /** The config, the catalog or the sprites changed. */
  renderPanel() {
    const { shell } = this
    if (!shell || !this.active) return
    if (shell.builtFor === this.contentKey()) {
      shell.controls.sync()
      shell.previews.invalidate()
      return
    }
    const { scrollTop } = shell.scroll
    const labelOf = node => node.getAttribute('aria-label') || node.textContent
    const focused = shell.scroll.contains(document.activeElement) ? labelOf(document.activeElement) : null
    this.buildTab()
    shell.scroll.scrollTop = scrollTop
    if (focused) [...shell.scroll.querySelectorAll('button, input')].find(node => labelOf(node) === focused)?.focus({ preventScroll: true })
  }

  /** What a tab gets to work with. */
  page(catalog) {
    const { shell } = this
    return {
      catalog,
      controls: shell.controls,
      stage: shell.stage,
      memory: this.memory,
      sound: this.sound,
      bridgeUrl: this.bridgeUrl,
      config: this.getConfig,
      state: this.getState,
      who: () => shell.stage.who || this.who(),
      leadAvatar: () => leadAvatar(this.getConfig(), shell.stage.who || this.who()),
      canvas: (draw, mode, className) => shell.previews.add(el('canvas', { className, 'aria-hidden': 'true' }), draw, mode),
      onLeave: fn => shell.leave.push(fn),
      toast: text => this.showToast(text),
      api: (path, body) => this.api(path, body),
      confirmButton: (text, label, onConfirm) => this.confirmButton(text, label, onConfirm),
    }
  }

  who() {
    const { driver, provider, model } = this.getState() || {}
    return driver || provider || model ? { driver, provider, model } : SOMEONE
  }

  commit(mutator, { immediate = true } = {}) {
    const next = structuredClone(this.getConfig())
    mutator(next)
    this.setConfig(next)
    this.renderPanel()
    clearTimeout(this.saveTimer)
    // Sends this config, not the current one: the bridge's echo of an earlier change may arrive in between.
    this.saveTimer = setTimeout(() => this.api('/api/config', next), immediate ? 0 : 140)
  }

  /** GET without a body, POST with one. Never throws: { ok, data }. */
  async api(path, body) {
    try {
      const r = await fetch(this.bridgeUrl + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      return { ok: r.ok, data: await r.json() }
    } catch {
      return { ok: false, data: null }
    }
  }

  showToast(text) {
    const toast = this.shell?.toast
    if (!toast) return
    toast.textContent = text
    toast.classList.add('is-show')
    clearTimeout(this.toastTimer)
    this.toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2600)
  }

  /** Asks once more on the same button before it does something that cannot be undone. */
  confirmButton(text, label, onConfirm) {
    let isAsking = false
    const node = button(text, () => {
      if (isAsking) return onConfirm()
      isAsking = true
      node.textContent = `${text}?`
      node.setAttribute('aria-label', `${label}? Press again to confirm`)
      node.classList.add('is-danger')
    }, { 'aria-label': label })
    node.addEventListener('blur', () => {
      isAsking = false
      node.textContent = text
      node.setAttribute('aria-label', label)
      node.classList.remove('is-danger')
    })
    return node
  }
}
