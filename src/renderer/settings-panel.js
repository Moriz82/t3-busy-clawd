/**
 * Native "Busy Clawd" Settings tab injected seamlessly into T3 Code's Settings sidebar.
 * Mirrors T3 Code's native theme tokens and exposes every customization:
 * - Wardrobe & Theme Presets (including Matrix, Blue Team, Red Team, Hacked, Stock)
 * - Status Ticker & Quips (custom placement, custom entries editor, "Exclude default quips" checkbox)
 * - Purple Hyperspace Ultracode Visuals (look selector, trigger mode, opacity/speed, live preview) + Subagents
 * - Extra Animations & FX (all 6 toggles, Matrix Digital Rain mode, retro sound cues + test button)
 * - Plugin Hook Status (update-proof Electron startup hook install/uninstall + live watcher)
 */

const CLAWD_ICON_SVG = `<svg viewBox="0 0 16 16" class="size-4 shrink-0" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="1" fill="#d97757"/><rect x="0" y="7" width="2" height="3" fill="#d97757"/><rect x="14" y="7" width="2" height="3" fill="#d97757"/><rect x="3" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="6" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="9" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="11" y="12" width="2" height="2" fill="#bf5f3e"/><rect x="4" y="6" width="2" height="2" fill="#18181b"/><rect x="10" y="6" width="2" height="2" fill="#18181b"/></svg>`

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue
    if (k === 'className') node.className = v
    else if (k === 'text') node.textContent = v
    else if (k === 'html') node.innerHTML = v
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'checked' || k === 'disabled' || k === 'value') node[k] = v
    else node.setAttribute(k, String(v))
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined || c === false) continue
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c)
  }
  return node
}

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
    this.hiddenSibling = null
    this.active = false
    this.subtab = 'wardrobe'
    this.wardrobeSlot = 'hat'
    this.saveTimer = null
    this.toastMsg = ''
    this.toastTimer = null
    this.previewCanvas = null
    this.previewRaf = null
    this.pluginStatus = null
  }

  openNativeTab() {
    if (!location.pathname.startsWith('/settings')) {
      // Find T3 Code's Settings button/link if present, otherwise navigate via history
      const settingsLink =
        document.querySelector('a[href*="/settings"]') ||
        document.querySelector('button[aria-label*="Settings" i]') ||
        document.querySelector('button[title*="Settings" i]')
      if (settingsLink) {
        settingsLink.click()
        setTimeout(() => this.activateTab(), 280)
        return
      }
      history.pushState({}, '', '/settings/appearance')
      window.dispatchEvent(new PopStateEvent('popstate'))
      setTimeout(() => this.activateTab(), 280)
      return
    }
    this.activateTab()
  }

  scanAndMount() {
    if (!location.pathname.startsWith('/settings')) {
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
    // Highlight our nav button & unhighlight native active buttons
    const nav = document.querySelector('nav [data-settings-section="/settings/appearance"]')?.closest('nav')
    if (nav) {
      for (const item of nav.querySelectorAll('[data-settings-section]')) {
        if (item.getAttribute('data-settings-section') === '/settings/busy-clawd') {
          item.setAttribute('aria-current', 'page')
          item.setAttribute('data-active', 'true')
        } else {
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
        ch.dataset.t3bcPrevDisplay = ch.style.display || ''
        ch.style.display = 'none'
        this.hiddenSibling = ch
      }
    }

    if (!this.panelEl || !this.panelEl.isConnected) {
      this.panelEl = document.createElement('div')
      this.panelEl.id = 't3bc-native-settings-panel'
      this.panelEl.className = 't3bc-ns-root'
      parts.bodyWrap.appendChild(this.panelEl)
    }
    this.panelEl.style.display = 'flex'
    this.refreshPluginStatus()
    this.renderPanel()
  }

  deactivateTab() {
    this.active = false
    if (this.previewRaf) {
      cancelAnimationFrame(this.previewRaf)
      this.previewRaf = null
    }
    if (this.panelEl) this.panelEl.style.display = 'none'
    const parts = this.findSettingsContentHost()
    if (parts?.bodyWrap) {
      for (const ch of Array.from(parts.bodyWrap.children)) {
        if (ch.id !== 't3bc-native-settings-panel') {
          ch.style.display = ch.dataset.t3bcPrevDisplay || ''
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
  }

  showToast(msg) {
    this.toastMsg = msg
    const t = this.panelEl?.querySelector('.t3bc-ns-toast')
    if (t) {
      t.textContent = msg
      t.classList.add('is-show')
    }
    if (this.toastTimer) clearTimeout(this.toastTimer)
    this.toastTimer = setTimeout(() => {
      this.toastMsg = ''
      const t2 = this.panelEl?.querySelector('.t3bc-ns-toast')
      if (t2) t2.classList.remove('is-show')
    }, 2400)
  }

  async refreshPluginStatus() {
    try {
      const r = await fetch(`${this.bridgeUrl}/api/plugin-status`)
      if (r.ok) {
        this.pluginStatus = await r.json()
        if (this.active && this.subtab === 'plugin') this.renderPanel()
      }
    } catch {}
  }

  commitConfig(mutator, { immediate = false, rerender = true } = {}) {
    const next = structuredClone(this.getConfig())
    mutator(next)
    this.setConfig(next)
    if (rerender && this.active) this.renderPanel()

    const send = async () => {
      try {
        await fetch(`${this.bridgeUrl}/api/config`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.getConfig()),
        })
      } catch {}
    }
    if (this.saveTimer) clearTimeout(this.saveTimer)
    if (immediate) send()
    else this.saveTimer = setTimeout(send, 140)
  }

  async applyColorThemeAndLook(preset) {
    const catalog = this.getCatalog()
    const crewObj = catalog?.crews?.find(c => c.id === preset.crew)
    // 1. Update Clawd outfit & FX purely in plugin config (never bakes Clawd into a theme)
    this.commitConfig(
      cfg => {
        cfg.base = preset.base
        cfg.crew = preset.crew || ''
        cfg.fx = preset.fx || 'none'
        cfg.him = crewObj ? { ...crewObj.him } : {}
        cfg.minis = crewObj ? crewObj.minis.map(m => ({ ...m })) : [{}, {}, {}, {}, {}]
      },
      { immediate: true, rerender: true },
    )
    // 2. Optionally switch T3 Code's pure color theme (zero Clawd CSS inside the theme!)
    const targetThemeId = preset.id === 'default' ? 't3-code' : preset.themeId
    this.showToast(`Switching T3 color theme to "${targetThemeId}"...`)
    try {
      const r = await fetch(`${this.bridgeUrl}/api/activate-theme`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ themeId: targetThemeId, preset: preset.id }),
      })
      if (r.ok) this.showToast(`Applied "${preset.name.replace(/^Busy Clawd:\s*/i, '')}" color theme + look!`)
      else this.showToast('Updated Clawd outfit live')
    } catch {
      this.showToast('Updated Clawd outfit live')
    }
  }

  startPreviewLoop(canvas) {
    if (this.previewRaf) cancelAnimationFrame(this.previewRaf)
    this.previewCanvas = canvas
    const ctx = canvas.getContext('2d')
    let lastDraw = 0
    const tick = now => {
      if (!this.active || !canvas.isConnected) return
      if (now - lastDraw >= 65) {
        lastDraw = now
        const engine = window.__T3BC_ENGINE__
        const cfg = this.getConfig()
        if (engine && ctx) {
          const everyone = engine.everyoneFrom({ him: cfg.him || {}, minis: cfg.minis || [{}, {}, {}, {}, {}] })
          const t = Math.floor(now / 120)
          const helpers = [0, 1].map(i => ({ id: i + 1, look: i, wears: everyone.minis[i] || {}, age: 40 + t + i * 7, place: i }))
          const parts = engine.frame(
            'command',
            t,
            Number(cfg.computer) || 0,
            { act: 'command', t },
            { helpers, room: 2, most: engine.MOST_HELPERS },
            0,
            undefined,
            t % 40 === 0,
            { outfit: everyone.him },
          )
          const unitW = engine.WIDTH + 2 * engine.HELPER_WIDTH
          const scale = 2
          if (canvas.width !== unitW * scale || canvas.height !== engine.HEIGHT * scale) {
            canvas.width = unitW * scale
            canvas.height = engine.HEIGHT * scale
          }
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          for (const [x, y, w, h, c] of parts) {
            ctx.fillStyle = engine.remapSpriteColor ? engine.remapSpriteColor(c, cfg.fx || 'none') : c
            ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)))
          }
        }
      }
      this.previewRaf = requestAnimationFrame(tick)
    }
    this.previewRaf = requestAnimationFrame(tick)
  }

  renderToggleRow(title, desc, checked, onChange) {
    const input = el('input', {
      type: 'checkbox',
      checked: Boolean(checked),
      onChange: e => onChange(e.target.checked),
    })
    return el('label', { className: 't3bc-ns-row' }, [
      el('div', { className: 't3bc-ns-row-text' }, [
        el('div', { className: 't3bc-ns-row-title', text: title }),
        desc ? el('div', { className: 't3bc-ns-row-desc', text: desc }) : null,
      ]),
      el('span', { className: 't3bc-ns-switch' }, [input, el('span', { className: 't3bc-ns-slider' })]),
    ])
  }

  renderSegment(options, current, onPick) {
    return el(
      'div',
      { className: 't3bc-ns-seg' },
      options.map(opt =>
        el('button', {
          type: 'button',
          className: `t3bc-ns-seg-btn${current === opt.id ? ' is-active' : ''}`,
          text: opt.label,
          onClick: () => onPick(opt.id),
        }),
      ),
    )
  }

  renderWardrobeTab(cfg, catalog) {
    const wrap = el('div', { className: 't3bc-ns-stack' })

    // Live interactive preview banner
    const previewCanvas = el('canvas', { className: 't3bc-ns-preview-canvas' })
    const previewCard = el('div', { className: 't3bc-ns-card t3bc-ns-preview-card' }, [
      el('div', { className: 't3bc-ns-preview-info' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Live Plugin Renderer (100% Theme-Independent)' }),
        el('div', {
          className: 't3bc-ns-row-desc',
          text: 'Clawd renders directly via the Busy Clawd plugin on ANY T3 Code theme without modifying or hooking into your active theme. All outfit edits apply live.',
        }),
        el('div', { className: 't3bc-ns-btn-row' }, [
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn',
            text: 'Use Stock T3 Code Theme',
            onClick: async () => {
              const r = await fetch(`${this.bridgeUrl}/api/activate-theme`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ themeId: 't3-code' }),
              })
              if (r.ok) this.showToast('Switched to stock T3 Code theme (Clawd keeps rendering via plugin!)')
            },
          }),
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn',
            text: 'Clear Outfit',
            onClick: () => this.commitConfig(c => { c.him = {}; c.crew = '' }, { immediate: true }),
          }),
        ]),
      ]),
      previewCanvas,
    ])
    wrap.appendChild(previewCard)
    this.startPreviewLoop(previewCanvas)

    // Optional Pure Color Themes + Matching Look (zero Clawd CSS baked into themes)
    const presets = catalog?.presets || []
    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Optional T3 Color Themes + Matching Crew (No Theme Hacks)' }),
        el('div', {
          className: 't3bc-ns-row-desc',
          text: 'Switch T3 Code to a pure color palette (Matrix, Blue Team, Red Team, Hacked, or Stock) and dress Clawd to match, or keep any T3 theme you already use.',
        }),
        el(
          'div',
          { className: 't3bc-ns-preset-grid' },
          presets.map(p =>
            el(
              'button',
              {
                type: 'button',
                className: `t3bc-ns-preset${cfg.base === p.base ? ' is-active' : ''}`,
                onClick: () => this.applyColorThemeAndLook(p),
              },
              [
                el('span', { className: `t3bc-ns-swatch is-${p.id}` }),
                el('div', {}, [
                  el('div', { className: 't3bc-ns-preset-name', text: p.id === 'default' ? 'Stock T3 Code' : p.name.replace('Busy Clawd: ', '') }),
                  el('div', { className: 't3bc-ns-preset-meta', text: p.id === 'matrix' ? 'Terracotta Clawd · Matrix Coat + Shades' : `Pure color · FX: ${p.fx}` }),
                ]),
              ],
            ),
          ),
        ),
      ]),
    )

    // Wardrobe slot picker (Hat / Clothes / Accessory / Crews)
    const slots = [
      { id: 'hat', label: `Hats (${catalog?.hat?.length || 0})` },
      { id: 'clothes', label: `Clothes (${catalog?.clothes?.length || 0})` },
      { id: 'accessory', label: `Accessories (${catalog?.accessory?.length || 0})` },
      { id: 'crews', label: `Crews (${catalog?.crews?.length || 0})` },
    ]
    const itemsGrid = el('div', { className: 't3bc-ns-chip-grid' })

    if (this.wardrobeSlot === 'crews') {
      for (const crew of catalog?.crews || []) {
        itemsGrid.appendChild(
          el('button', {
            type: 'button',
            className: `t3bc-ns-chip${cfg.crew === crew.id ? ' is-active' : ''}`,
            text: crew.name,
            onClick: () =>
              this.commitConfig(
                c => {
                  c.crew = crew.id
                  c.him = { ...crew.him }
                  c.minis = crew.minis.map(m => ({ ...m }))
                },
                { immediate: true },
              ),
          }),
        )
      }
    } else {
      const slot = this.wardrobeSlot
      itemsGrid.appendChild(
        el('button', {
          type: 'button',
          className: `t3bc-ns-chip${!cfg.him?.[slot] ? ' is-active' : ''}`,
          text: 'None',
          onClick: () => this.commitConfig(c => { delete c.him[slot]; c.crew = '' }, { immediate: true }),
        }),
      )
      for (const item of catalog?.[slot] || []) {
        itemsGrid.appendChild(
          el('button', {
            type: 'button',
            className: `t3bc-ns-chip${cfg.him?.[slot] === item.id ? ' is-active' : ''}`,
            text: item.name,
            onClick: () =>
              this.commitConfig(
                c => {
                  c.him[slot] = item.id
                  c.crew = ''
                },
                { immediate: true },
              ),
          }),
        )
      }
    }

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Wardrobe & Outfits' }),
        this.renderSegment(slots, this.wardrobeSlot, id => {
          this.wardrobeSlot = id
          this.renderPanel()
        }),
        itemsGrid,
      ]),
    )

    // Placement, Size, Sprite FX, Computer Style
    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Clawd Placement, Size & Desk' }),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Composer position' }),
          this.renderSegment(
            [
              { id: 'right', label: 'Right' },
              { id: 'center', label: 'Center' },
              { id: 'left', label: 'Left' },
            ],
            cfg.position || 'right',
            v => this.commitConfig(c => { c.position = v }, { immediate: true }),
          ),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Scale: ${cfg.size || 100}%` }),
          el('input', {
            type: 'range',
            min: '60',
            max: '160',
            step: '5',
            value: String(cfg.size || 100),
            onInput: e => this.commitConfig(c => { c.size = Number(e.target.value) }, { rerender: false }),
            onChange: e => this.commitConfig(c => { c.size = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Sprite color FX' }),
          this.renderSegment(
            [
              { id: 'none', label: 'Natural (Terracotta)' },
              { id: 'blue-team', label: 'Blue Team' },
              { id: 'red-team', label: 'Red Team' },
              { id: 'hacked', label: 'Hacked Glitch' },
            ],
            cfg.fx || 'none',
            v => this.commitConfig(c => { c.fx = v }, { immediate: true }),
          ),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Desk / Computer' }),
          this.renderSegment(
            (catalog?.computers || []).map(c => ({ id: c.id, label: c.name })),
            Number(cfg.computer) || 0,
            v => this.commitConfig(c => { c.computer = v }, { immediate: true }),
          ),
        ]),
      ]),
    )

    return wrap
  }

  renderTickerTab(cfg, catalog) {
    const tk = cfg.ticker || {}
    const wrap = el('div', { className: 't3bc-ns-stack' })

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Status Ticker & Token Counter' }),
        this.renderToggleRow(
          'Enable status ticker',
          'Shows Claude-style live status quips and token usage on all T3 Code themes.',
          tk.enabled !== false,
          v => this.commitConfig(c => { c.ticker.enabled = v }, { immediate: true }),
        ),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Ticker placement (always outside the composer box)' }),
          this.renderSegment(
            [
              { id: 'top-left', label: 'Top-Left Rim (Default)' },
              { id: 'below-bar', label: 'Below Composer (Left)' },
              { id: 'floating-hud', label: 'Floating HUD' },
              { id: 'hidden', label: 'Hidden' },
            ],
            tk.placement === 'bottom-bar' ? 'below-bar' : tk.placement || 'top-left',
            v => this.commitConfig(c => { c.ticker.placement = v }, { immediate: true }),
          ),
        ]),
        this.renderToggleRow(
          'Show live tokens in / out',
          'Displays ↓ in · ↑ out token counts (or context used / max when providers omit split counts).',
          tk.showTokens !== false,
          v => this.commitConfig(c => { c.ticker.showTokens = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Show elapsed turn timer',
          'Displays a live ticking duration clock while an agent turn is active.',
          tk.showElapsed !== false,
          v => this.commitConfig(c => { c.ticker.showElapsed = v }, { immediate: true }),
        ),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Quip rotation speed: ${Number(tk.rotateSec ?? 4.5).toFixed(1)}s` }),
          el('input', {
            type: 'range',
            min: '1.5',
            max: '15',
            step: '0.5',
            value: String(tk.rotateSec ?? 4.5),
            onChange: e => this.commitConfig(c => { c.ticker.rotateSec = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
      ]),
    )

    // Custom quips editor + "Exclude default quips" checkbox
    const input = el('input', {
      type: 'text',
      className: 't3bc-ns-input',
      placeholder: 'Add a custom quip (e.g. "Megacooking...", "Pwn-compiling...")',
    })
    const addEntry = () => {
      const val = input.value.trim()
      if (!val) return
      input.value = ''
      this.commitConfig(
        c => {
          if (!c.ticker.customQuips.includes(val)) c.ticker.customQuips.unshift(val)
        },
        { immediate: true },
      )
    }
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        addEntry()
      }
    })

    const customChips = el('div', { className: 't3bc-ns-quip-list' })
    if ((tk.customQuips || []).length === 0) {
      customChips.appendChild(el('span', { className: 't3bc-ns-row-desc', text: 'No custom quips added yet. Using built-in defaults.' }))
    } else {
      for (const q of tk.customQuips) {
        customChips.appendChild(
          el('span', { className: 't3bc-ns-quip-pill' }, [
            el('span', { text: q }),
            el('button', {
              type: 'button',
              className: 't3bc-ns-quip-del',
              text: '×',
              title: 'Remove quip',
              onClick: () =>
                this.commitConfig(
                  c => {
                    c.ticker.customQuips = c.ticker.customQuips.filter(item => item !== q)
                  },
                  { immediate: true },
                ),
            }),
          ]),
        )
      }
    }

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Custom Status Quips' }),
        el('div', { className: 't3bc-ns-input-row' }, [
          input,
          el('button', { type: 'button', className: 't3bc-ns-btn is-primary', text: 'Add Entry', onClick: addEntry }),
        ]),
        customChips,
        this.renderToggleRow(
          'Exclude default quips',
          `Only cycle through your custom entries above (hides the ${catalog?.defaultQuips?.length || 32} built-in Claude-style quips).`,
          Boolean(tk.excludeDefaults),
          v => this.commitConfig(c => { c.ticker.excludeDefaults = v }, { immediate: true }),
        ),
      ]),
    )

    return wrap
  }

  renderHyperspaceTab(cfg) {
    const hyp = cfg.hyperspace || {}
    const state = this.getState() || {}
    const wrap = el('div', { className: 't3bc-ns-stack' })

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Purple Hyperspace Ultracode & Workflow Visuals' }),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Hyperspace look' }),
          this.renderSegment(
            [
              { id: 'backdrop-rail', label: 'Backdrop + Slim Rail' },
              { id: 'stage', label: 'Expandable Stage' },
              { id: 'ribbon', label: 'Compact Ribbon' },
              { id: 'off', label: 'Off' },
            ],
            hyp.style || 'backdrop-rail',
            v => this.commitConfig(c => { c.hyperspace.style = v }, { immediate: true }),
          ),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'When Hyperspace activates' }),
          this.renderSegment(
            [
              { id: 'auto', label: 'Auto (Ultracode / Workflows / 2+ Agents)' },
              { id: 'ultracode-workflow', label: 'Ultracode & Workflows Only' },
              { id: 'always', label: 'Always On' },
            ],
            hyp.trigger || 'auto',
            v => this.commitConfig(c => { c.hyperspace.trigger = v }, { immediate: true }),
          ),
        ]),
        this.renderToggleRow(
          'Show live agent-to-agent interaction beams',
          'Draws glowing neon arcs and flying data packets between collaborating agents.',
          hyp.showInteractions !== false,
          v => this.commitConfig(c => { c.hyperspace.showInteractions = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Live Megacooking Preview mode',
          'Simulates a 5-agent Ultracode hyperspace workflow on your active chat so you can preview styles immediately.',
          Boolean(hyp.previewMode),
          v => {
            this.commitConfig(c => { c.hyperspace.previewMode = v }, { immediate: true })
            if (v && this.sound) this.sound.play('hyperspace', this.getConfig())
          },
        ),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Hyperspace glow opacity: ${Math.round((hyp.opacity ?? 0.72) * 100)}%` }),
          el('input', {
            type: 'range',
            min: '0.2',
            max: '1',
            step: '0.05',
            value: String(hyp.opacity ?? 0.72),
            onChange: e => this.commitConfig(c => { c.hyperspace.opacity = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Warp starfield speed: ${Number(hyp.warpSpeed ?? 1).toFixed(1)}x` }),
          el('input', {
            type: 'range',
            min: '0.4',
            max: '2.5',
            step: '0.1',
            value: String(hyp.warpSpeed ?? 1),
            onChange: e => this.commitConfig(c => { c.hyperspace.warpSpeed = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
      ]),
    )

    // Subagent Swarm Management
    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: `Subagent Squad & Overflow (${state.totalActiveSubagents || 0} active now)` }),
        this.renderToggleRow(
          'Show helper mini Clawds',
          'Spawn animated helper minis next to Clawd for active subagents.',
          cfg.showMinis !== false,
          v => this.commitConfig(c => { c.showMinis = v }, { immediate: true }),
        ),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Max visible minis before overflow' }),
          this.renderSegment(
            [1, 2, 3, 4].map(n => ({ id: n, label: `${n} mini${n > 1 ? 's' : ''}` })),
            Number(cfg.maxMinis) || 4,
            v => this.commitConfig(c => { c.maxMinis = v }, { immediate: true }),
          ),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Overflow strategy (> max minis)' }),
          this.renderSegment(
            [
              { id: 'swarm', label: 'Swarm + Tiny Riders + Badge' },
              { id: 'compact', label: 'Compact Minis + Badge' },
              { id: 'badge', label: 'Single Mini + ×N Pill' },
            ],
            cfg.overflowMode || 'swarm',
            v => this.commitConfig(c => { c.overflowMode = v }, { immediate: true }),
          ),
        ]),
      ]),
    )

    return wrap
  }

  renderEffectsTab(cfg, catalog) {
    const fx = cfg.effects || {}
    const wrap = el('div', { className: 't3bc-ns-stack' })

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Universal Animations & Interactive FX (All Themes)' }),
        this.renderToggleRow(
          'Enable live Busy Clawd overlay on ALL themes',
          'Renders the interactive high-FPS Clawd canvas on Stock T3 Code, Ocean, Iris, Matrix, and custom themes.',
          fx.enabled !== false,
          v => this.commitConfig(c => { c.effects.enabled = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Flying paper planes & data packets',
          'Clawd throws pixel-art paper planes that land on helper minis laptops when delegating or messaging.',
          fx.paperPlanes !== false,
          v => this.commitConfig(c => { c.effects.paperPlanes = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Full idle life, silly thinking & arrival portals',
          'Rotates all 27 upstream idle antics, 6 silly thinking animations, and 9 arrival entrances.',
          fx.idleLife !== false,
          v => this.commitConfig(c => { c.effects.idleLife = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Interactive clickable Clawd & hover status card',
          'Click Clawd to pet for pixel heart/cheer reactions; hover to inspect live tokens and active subagents.',
          fx.interactive !== false,
          v => this.commitConfig(c => { c.effects.interactive = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Turn-complete pixel confetti & fireworks',
          'Celebrates finished runs and workflows with confetti bursts and Clawd cheer animations.',
          fx.celebrations !== false,
          v => this.commitConfig(c => { c.effects.celebrations = v }, { immediate: true }),
        ),
        this.renderToggleRow(
          'Live intensity scaling & typing sparks',
          'Typing sparks, animation cadence, and hyperspace warp speed scale with active tools and subagents.',
          fx.intensityScaling !== false,
          v => this.commitConfig(c => { c.effects.intensityScaling = v }, { immediate: true }),
        ),
      ]),
    )

    // Matrix Digital Rain
    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Matrix Digital-Rain Backdrop' }),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: 'Digital rain mode' }),
          this.renderSegment(
            [
              { id: 'auto', label: 'Auto (Matrix Theme)' },
              { id: 'on', label: 'Always On (All Themes)' },
              { id: 'off', label: 'Off' },
            ],
            fx.matrixRain || 'auto',
            v => this.commitConfig(c => { c.effects.matrixRain = v }, { immediate: true }),
          ),
        ]),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Digital rain opacity: ${Math.round((fx.matrixRainOpacity ?? 0.24) * 100)}%` }),
          el('input', {
            type: 'range',
            min: '0.06',
            max: '0.6',
            step: '0.02',
            value: String(fx.matrixRainOpacity ?? 0.24),
            onChange: e => this.commitConfig(c => { c.effects.matrixRainOpacity = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
      ]),
    )

    // Optional Retro Sound Cues
    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Optional Retro Sound Cues' }),
        this.renderToggleRow(
          'Enable soft chiptune sound cues',
          'Off by default. Plays gentle Web Audio retro blips on turn completion, subagent spawns, and petting.',
          Boolean(fx.sound),
          v => this.commitConfig(c => { c.effects.sound = v }, { immediate: true }),
        ),
        el('div', { className: 't3bc-ns-field' }, [
          el('span', { className: 't3bc-ns-label', text: `Volume: ${Math.round((fx.soundVolume ?? 0.25) * 100)}%` }),
          el('input', {
            type: 'range',
            min: '0.05',
            max: '1',
            step: '0.05',
            value: String(fx.soundVolume ?? 0.25),
            onChange: e => this.commitConfig(c => { c.effects.soundVolume = Number(e.target.value) }, { immediate: true }),
          }),
        ]),
        el('div', { className: 't3bc-ns-btn-row' }, [
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn',
            text: 'Test Turn-Done Chime',
            onClick: () => this.sound?.playForced('done', Number(fx.soundVolume ?? 0.25)),
          }),
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn',
            text: 'Test Spawn Blip',
            onClick: () => this.sound?.playForced('spawn', Number(fx.soundVolume ?? 0.25)),
          }),
        ]),
      ]),
    )

    // Pinned idle override selector
    const idleSelect = el(
      'select',
      {
        className: 't3bc-ns-select',
        onChange: e => this.commitConfig(c => { c.idle = e.target.value }, { immediate: true }),
      },
      [
        el('option', { value: 'default', text: 'Auto-rotate all 27 idles (Recommended)' }),
        el('option', { value: 'stand', text: 'Stand still & blink only' }),
        ...(catalog?.idles || []).map(item => el('option', { value: item.id, text: `Pin: ${item.name}` })),
      ],
    )
    idleSelect.value = cfg.idle || 'default'

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Idle Antic Behavior' }),
        idleSelect,
      ]),
    )

    return wrap
  }

  renderPluginTab() {
    const st = this.pluginStatus
    const wrap = el('div', { className: 't3bc-ns-stack' })

    wrap.appendChild(
      el('div', { className: 't3bc-ns-card' }, [
        el('div', { className: 't3bc-ns-card-title', text: 'Update-Proof Electron Startup Plugin' }),
        el('div', {
          className: 't3bc-ns-row-desc',
          text: 'Loaded via a user-level NODE_OPTIONS launcher shim. Never modifies app.asar or system packages, scrubs NODE_OPTIONS before T3 Code spawns child shells, and survives every T3 Code update.',
        }),
        el('div', { className: 't3bc-ns-kv' }, [
          el('div', { text: `Hook status: ${st ? (st.installed ? 'Installed & Active' : 'Not Installed (running via bridge/launch)') : 'Checking...'}` }),
          el('div', { text: `Local bridge: ${this.bridgeUrl}` }),
          st?.paths?.wrapperBin ? el('div', { text: `Wrapper: ${st.paths.wrapperBin}` }) : null,
          st?.paths?.desktopOverride ? el('div', { text: `Desktop entry: ${st.paths.desktopOverride}` }) : null,
        ]),
        el('div', { className: 't3bc-ns-btn-row' }, [
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn is-primary',
            text: st?.installed ? 'Reinstall Startup Hook' : 'Install Startup Hook',
            onClick: async () => {
              const r = await fetch(`${this.bridgeUrl}/api/plugin-hook`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'install' }),
              })
              if (r.ok) {
                this.showToast('Update-proof startup hook installed!')
                this.refreshPluginStatus()
              }
            },
          }),
          el('button', {
            type: 'button',
            className: 't3bc-ns-btn is-danger',
            text: 'Uninstall Hook',
            onClick: async () => {
              const r = await fetch(`${this.bridgeUrl}/api/plugin-hook`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'uninstall' }),
              })
              if (r.ok) {
                this.showToast('Startup hook removed.')
                this.refreshPluginStatus()
              }
            },
          }),
        ]),
      ]),
    )

    return wrap
  }

  renderPanel() {
    if (!this.panelEl || !this.active) return
    if (this.previewRaf) {
      cancelAnimationFrame(this.previewRaf)
      this.previewRaf = null
    }

    const cfg = this.getConfig()
    const catalog = this.getCatalog()
    const tabs = [
      { id: 'wardrobe', label: 'Wardrobe & Themes' },
      { id: 'ticker', label: 'Ticker & Quips' },
      { id: 'hyperspace', label: 'Hyperspace & Subagents' },
      { id: 'effects', label: 'Animations & FX' },
      { id: 'plugin', label: 'Plugin Status' },
    ]

    this.panelEl.textContent = ''
    const header = el('div', { className: 't3bc-ns-top' }, [
      el('div', { className: 't3bc-ns-tabs' }, tabs.map(t =>
        el('button', {
          type: 'button',
          className: `t3bc-ns-tab${this.subtab === t.id ? ' is-active' : ''}`,
          text: t.label,
          onClick: () => {
            this.subtab = t.id
            this.renderPanel()
          },
        }),
      )),
      el('div', { className: `t3bc-ns-toast${this.toastMsg ? ' is-show' : ''}`, text: this.toastMsg }),
    ])

    let body
    if (this.subtab === 'wardrobe') body = this.renderWardrobeTab(cfg, catalog)
    else if (this.subtab === 'ticker') body = this.renderTickerTab(cfg, catalog)
    else if (this.subtab === 'hyperspace') body = this.renderHyperspaceTab(cfg)
    else if (this.subtab === 'effects') body = this.renderEffectsTab(cfg, catalog)
    else body = this.renderPluginTab()

    const scroll = el('div', { className: 't3bc-ns-scroll' }, [el('div', { className: 't3bc-ns-inner' }, [body])])
    this.panelEl.append(header, scroll)
  }
}
