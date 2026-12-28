/** Building blocks for the settings page. */

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue
    if (k === 'className') node.className = v
    else if (k === 'text') node.textContent = v
    else if (k === 'html') node.innerHTML = v
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'checked' || k === 'disabled' || k === 'value' || k === 'hidden') node[k] = v
    else node.setAttribute(k, String(v))
  }
  for (const c of Array.isArray(children) ? children : [children]) if (c) node.append(c)
  return node
}

const svg = (body, attrs = '') =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attrs}>${body}</svg>`

export const ICONS = {
  prev: svg('<path d="m15 18-6-6 6-6"/>'),
  next: svg('<path d="m9 18 6-6-6-6"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  plus: svg('<path d="M5 12h14M12 5v14"/>'),
  play: svg('<path d="M6 4v16l14-8z" fill="currentColor"/>', 'style="width:12px"'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
}

/** A T3-style settings section: heading above a card whose children are divided rows. */
export function section(title, children, desc) {
  return el('section', { className: 't3bc-ns-section' }, [
    el('div', { className: 't3bc-ns-section-head' }, [
      el('h2', { className: 't3bc-ns-section-title', text: title }),
      desc && el('p', { className: 't3bc-ns-row-desc', text: desc }),
    ]),
    el('div', { className: 't3bc-ns-card' }, children),
  ])
}

export const button = (text, onClick, attrs = {}) =>
  el('button', { type: 'button', ...attrs, className: `t3bc-ns-btn ${attrs.className || ''}`, text, onClick })

export const iconButton = (icon, label, onClick) =>
  el('button', { type: 'button', className: 't3bc-ns-icon-btn', 'aria-label': label, title: label, html: ICONS[icon], onClick })

export const stack = children => el('div', { className: 't3bc-ns-stack' }, children)

/** A titled block inside a card whose control sits below the text. */
export const block = (title, desc, control) =>
  el('div', { className: 't3bc-ns-block' }, [
    el('div', {}, [
      el('div', { className: 't3bc-ns-row-title', text: title }),
      desc && el('div', { className: 't3bc-ns-row-desc', text: desc }),
    ]),
    control,
  ])

/**
 * Controls that read and write the config. Each one registers how to show the current value,
 * so a change updates the page in place: focus, scroll position and running previews survive.
 */
export class Controls {
  constructor({ getConfig, commit }) {
    this.getConfig = getConfig
    this.commit = commit
    this.syncs = []
  }

  /** Runs now and after every config change. */
  onSync(fn) {
    this.syncs.push(fn)
    fn(this.getConfig())
  }

  sync() {
    const cfg = this.getConfig()
    for (const fn of this.syncs) fn(cfg)
  }

  toggle({ title, desc, get, set, preview }) {
    const input = el('input', {
      type: 'checkbox',
      role: 'switch',
      onChange: e => this.commit(c => set(c, e.target.checked)),
    })
    this.onSync(cfg => { input.checked = Boolean(get(cfg)) })
    return el('label', { className: 't3bc-ns-row' }, [
      preview,
      el('span', { className: 't3bc-ns-row-text' }, [
        el('span', { className: 't3bc-ns-row-title', text: title }),
        desc && el('span', { className: 't3bc-ns-row-desc', text: desc }),
      ]),
      el('span', { className: 't3bc-ns-switch' }, [input, el('span', { className: 't3bc-ns-slider' })]),
    ])
  }

  pressed(node, isOn) {
    this.onSync(cfg => node.setAttribute('aria-pressed', String(Boolean(isOn(cfg)))))
    return node
  }

  segment({ title, desc, options, get, set }) {
    return el('div', { className: 't3bc-ns-field' }, [
      el('div', { className: 't3bc-ns-row-text' }, [
        el('div', { className: 't3bc-ns-row-title', text: title }),
        desc && el('div', { className: 't3bc-ns-row-desc', text: desc }),
      ]),
      el(
        'div',
        { className: 't3bc-ns-seg', role: 'group', 'aria-label': title },
        options.map(opt =>
          this.pressed(
            el('button', { type: 'button', className: 't3bc-ns-seg-btn', text: opt.label, onClick: () => this.commit(c => set(c, opt.id)) }),
            cfg => get(cfg) === opt.id,
          ),
        ),
      ),
    ])
  }

  slider({ title, desc, min, max, step, get, set, format }) {
    const value = el('span', { className: 't3bc-ns-value' })
    const input = el('input', { type: 'range', min, max, step, 'aria-label': title })
    let dragging = false
    const show = () => {
      value.textContent = format(Number(input.value))
      input.setAttribute('aria-valuetext', value.textContent)
      input.style.setProperty('--fill', `${((input.value - min) / (max - min)) * 100}%`)
    }
    input.addEventListener('input', () => {
      dragging = true
      show()
      this.commit(c => set(c, Number(input.value)), { immediate: false })
    })
    input.addEventListener('change', () => {
      dragging = false
      this.commit(c => set(c, Number(input.value)))
    })
    this.onSync(cfg => {
      if (dragging) return
      input.value = String(get(cfg))
      show()
    })
    return el('div', { className: 't3bc-ns-field' }, [
      el('div', { className: 't3bc-ns-row-text' }, [
        el('div', { className: 't3bc-ns-row-title', text: title }),
        desc && el('div', { className: 't3bc-ns-row-desc', text: desc }),
      ]),
      el('div', { className: 't3bc-ns-range' }, [input, value]),
    ])
  }

  /** A picture with a label under it that can be picked. */
  tile({ label, desc, picture, isOn, onPick, className = '' }) {
    const node = el('button', { type: 'button', className: `t3bc-ns-tile ${className}`, onClick: onPick }, [
      picture,
      el('span', { className: 't3bc-ns-tile-label', text: label }),
      desc && el('span', { className: 't3bc-ns-tile-desc', text: desc }),
    ])
    return isOn ? this.pressed(node, isOn) : node
  }
}

export const tileGrid = (tiles, size = 'm', attrs = {}) => el('div', { className: `t3bc-ns-tiles is-${size}`, role: 'group', ...attrs }, tiles)
