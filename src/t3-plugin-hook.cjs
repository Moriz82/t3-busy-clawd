'use strict'

/**
 * Update-proof Electron startup hook for t3-busy-clawd.
 * Loaded via user-level NODE_OPTIONS="--require=/path/to/src/t3-plugin-hook.cjs".
 *
 * Safety guarantees:
 * 1. Immediately strips its own --require entry from process.env.NODE_OPTIONS so child
 *    processes (agent shells, Node servers, user terminals) NEVER inherit this hook.
 * 2. Activates strictly inside Electron's main process (process.type === 'browser').
 * 3. Never touches app.asar or T3 Code installation files; survives every T3 Code update.
 * 4. Fails open: any error is swallowed quietly so T3 Code always boots normally.
 */

;(function bootstrapBusyClawdHook() {
  try {
    // 1. Scrub our own --require flag from NODE_OPTIONS immediately before anything spawns children.
    if (typeof process !== 'undefined' && process.env && typeof process.env.NODE_OPTIONS === 'string') {
      const hookFile = __filename
      const escaped = hookFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const cleaned = process.env.NODE_OPTIONS
        .replace(new RegExp(`(?:^|\\s)(?:--require|-r)(?:=|\\s+)(?:"${escaped}"|'${escaped}'|${escaped})(?=\\s|$)`, 'g'), ' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (cleaned) process.env.NODE_OPTIONS = cleaned
      else delete process.env.NODE_OPTIONS
    }

    // 2. Only run in Electron's main browser process (never in Node backend, utility, or renderer).
    if (process.type !== 'browser') return
    if (global.__T3BC_ELECTRON_HOOK_INSTALLED__) return
    global.__T3BC_ELECTRON_HOOK_INSTALLED__ = true

    const fs = require('node:fs')
    const http = require('node:http')
    const path = require('node:path')
    const { pathToFileURL } = require('node:url')
    const electron = require('electron')
    if (!electron || !electron.app) return

    const { app, BrowserWindow } = electron
    const SRC_DIR = __dirname
    const ENGINE_BUNDLE_PATH = path.join(SRC_DIR, 'vendor-engine-browser.js')
    const RENDERER_PLUGIN_PATH = path.join(SRC_DIR, 't3-renderer-plugin.js')
    const DEFAULT_PORT = Number(process.env.T3_BUSY_CLAWD_PORT) || 4193

    let bridgeServerHandle = null
    let bridgeUrlPromise = null

    function probeHealth(port) {
      return new Promise(resolve => {
        const req = http.get(
          { hostname: '127.0.0.1', port, path: '/api/health', timeout: 450 },
          res => {
            let body = ''
            res.setEncoding('utf8')
            res.on('data', chunk => {
              body += chunk
            })
            res.on('end', () => {
              try {
                const parsed = JSON.parse(body)
                resolve(parsed && parsed.ok && parsed.service === 't3-busy-clawd' ? `http://127.0.0.1:${port}` : null)
              } catch {
                resolve(null)
              }
            })
          },
        )
        req.on('error', () => resolve(null))
        req.on('timeout', () => {
          req.destroy()
          resolve(null)
        })
      })
    }

    async function ensureBridgeUrl() {
      if (bridgeUrlPromise) return bridgeUrlPromise
      bridgeUrlPromise = (async () => {
        // Reuse an already-running Busy Clawd GUI/bridge server if present on the default port
        const existing = await probeHealth(DEFAULT_PORT)
        if (existing) return existing

        // Otherwise start an embedded localhost bridge server inside the Electron main process
        const guiMod = await import(pathToFileURL(path.join(SRC_DIR, 'gui.mjs')).href)
        try {
          bridgeServerHandle = await guiMod.startGuiServer({
            port: DEFAULT_PORT,
            host: '127.0.0.1',
            openBrowser: false,
          })
          return bridgeServerHandle.url
        } catch {
          // Port taken by another process -> bind an ephemeral localhost port
          bridgeServerHandle = await guiMod.startGuiServer({
            port: 0,
            host: '127.0.0.1',
            openBrowser: false,
          })
          return bridgeServerHandle.url
        }
      })().catch(() => null)
      return bridgeUrlPromise
    }

    function isMainT3Window(win) {
      try {
        if (!win || win.isDestroyed()) return false
        const wc = win.webContents
        if (!wc || wc.isDestroyed()) return false
        const url = wc.getURL() || ''
        if (!url) return false
        if (url.startsWith('data:') || url.startsWith('about:') || url.startsWith('devtools:') || url.startsWith('chrome-extension:')) {
          return false
        }
        const title = (win.getTitle && win.getTitle()) || ''
        if (/snapshot|picker|permission|overlay/i.test(title)) return false
        return true
      } catch {
        return false
      }
    }

    async function injectIntoWindow(win) {
      try {
        if (!isMainT3Window(win)) return
        const bridgeUrl = await ensureBridgeUrl()
        if (!bridgeUrl) return
        if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return
        if (!fs.existsSync(RENDERER_PLUGIN_PATH)) return

        const engineSrc = fs.existsSync(ENGINE_BUNDLE_PATH) ? fs.readFileSync(ENGINE_BUNDLE_PATH, 'utf8') : ''
        const pluginSrc = fs.readFileSync(RENDERER_PLUGIN_PATH, 'utf8')

        const bootstrapPayload = `
          (function() {
            if (!document.getElementById('root')) return;
            window.__T3BC_BRIDGE_URL__ = ${JSON.stringify(bridgeUrl)};
            window.__T3BC_HOOK_MODE__ = true;
            if (!window.__T3BC_ENGINE__) {
              ${engineSrc}
            }
            if (!window.__T3BC_PLUGIN_V1__) {
              ${pluginSrc}
            }
          })();
        `

        await win.webContents.executeJavaScript(bootstrapPayload, true)
      } catch {
        // Fail silently; never interfere with T3 Code rendering
      }
    }

    function attachWindow(win) {
      try {
        if (!win || win.__t3bcAttached) return
        win.__t3bcAttached = true
        const wc = win.webContents
        if (!wc) return

        const scheduleInject = () => {
          if (win.isDestroyed()) return
          setTimeout(() => {
            injectIntoWindow(win)
          }, 150)
        }

        wc.on('did-finish-load', scheduleInject)
        wc.on('did-stop-loading', scheduleInject)
        if (!wc.isLoading()) scheduleInject()
      } catch {}
    }

    app.on('browser-window-created', (_event, win) => {
      attachWindow(win)
    })

    app.whenReady().then(() => {
      ensureBridgeUrl().catch(() => {})
      try {
        for (const win of BrowserWindow.getAllWindows()) {
          attachWindow(win)
        }
      } catch {}
    })

    app.on('will-quit', () => {
      if (bridgeServerHandle && typeof bridgeServerHandle.close === 'function') {
        try {
          bridgeServerHandle.close()
        } catch {}
        bridgeServerHandle = null
      }
    })
  } catch {
    // Always fail open
  }
})()
