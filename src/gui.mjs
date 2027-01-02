import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_QUIPS, HYPERSPACE_STYLES, HYPERSPACE_TRIGGERS, MATRIX_RAIN_MODES, TICKER_PLACEMENTS, loadConfig, saveConfig } from './config.mjs'
import { addSprite, loadSprites, removeSprite, watchSprites } from './custom-sprites.mjs'
import { CYBER_ITEM_META, registerCyberWardrobe } from './cyber-wardrobe.mjs'
import { renderGuiHtml } from './gui-html.mjs'
import { createLookbook } from './lookbook.mjs'
import { BUILTIN_BASES, THEME_PRESETS } from './palettes.mjs'
import { pluginStatus } from './plugin-install.mjs'
import { encodePng, parseHexColor } from './png.mjs'
import { ALL_CREWS, CUSTOM_CREWS, MAX_MINIS, MINIS_OVERFLOW_MODES, SCENE_ROWS, SPRITE_FX } from './sprites.mjs'
import { buildColorTheme, buildTheme } from './theme.mjs'
import { COMPUTERS, HEIGHT, IDLES, MOST_HELPERS, THERE_IS, WARDROBE, WIDTH, computerAt, frame } from './vendor-engine.mjs'
import {
  computeSubagentDisplay,
  createLiveWatcherController,
  readLiveTelemetrySnapshot,
  readSubagentsSnapshot,
  resolveT3Binary,
  resolveT3UserdataDir,
} from './watch.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
registerCyberWardrobe()

const CYBER_CREW_CATEGORY = {
  matrix: 'matrix',
  blueTeam: 'blue-team',
  redTeam: 'red-team',
  hacked: 'hacked',
}

/**
 * Build ordered catalog with custom cyber crews & items pinned at the top of each slot.
 */
export function buildCatalog() {
  const sortWithCyberFirst = (ids, metaMap, nameFn) => {
    const cyber = ids.filter(id => Object.hasOwn(metaMap, id))
    const rest = ids.filter(id => !Object.hasOwn(metaMap, id))
    return [...cyber, ...rest].map((id, thumbIndex) => ({
      id,
      name: nameFn(id),
      category: metaMap[id]?.category ?? null,
      thumbIndex,
    }))
  }

  const cyberCrewIds = Object.keys(CUSTOM_CREWS)
  const upstreamCrewIds = Object.keys(ALL_CREWS).filter(id => !cyberCrewIds.includes(id))
  const crews = [...cyberCrewIds, ...upstreamCrewIds].map((id, thumbIndex) => ({
    id,
    name: ALL_CREWS[id].name,
    category: CYBER_CREW_CATEGORY[id] ?? null,
    him: ALL_CREWS[id].him,
    minis: ALL_CREWS[id].minis,
    thumbIndex,
  }))

  return {
    presets: Object.entries(THEME_PRESETS).map(([id, p]) => ({
      id,
      themeId: p.id,
      name: p.name,
      base: p.base,
      crew: p.crew ?? '',
      fx: p.fx,
    })),
    crews,
    hat: sortWithCyberFirst(THERE_IS.hat, CYBER_ITEM_META.hat, id => WARDROBE.hat[id].name),
    clothes: sortWithCyberFirst(THERE_IS.clothes, CYBER_ITEM_META.clothes, id => WARDROBE.clothes[id].name),
    accessory: sortWithCyberFirst(THERE_IS.accessory, CYBER_ITEM_META.accessory, id => WARDROBE.accessory[id].name),
    idles: IDLES.map(item => ({ id: item.id, name: item.name })),
    computers: Array.from({ length: COMPUTERS }, (_, i) => ({ id: i, name: computerAt(i).name })),
    scenes: SCENE_ROWS,
    bases: Object.keys(BUILTIN_BASES),
    fx: SPRITE_FX,
    overflowModes: MINIS_OVERFLOW_MODES,
    maxMinisLimit: MAX_MINIS,
    defaultQuips: DEFAULT_QUIPS,
    tickerPlacements: TICKER_PLACEMENTS,
    hyperspaceStyles: HYPERSPACE_STYLES,
    hyperspaceTriggers: HYPERSPACE_TRIGGERS,
    matrixRainModes: MATRIX_RAIN_MODES,
  }
}

function renderItemStripPng(items, slot) {
  const scale = 2
  // Crop symmetrically around standing Clawd [8..52) x [0..48) -> 88x96 at 2x (centered cleanly in 66x72 CSS thumb)
  const cropX = 8
  const cellW = 44 * scale
  const cellH = HEIGHT * scale
  const sheetW = cellW * items.length
  const rgba = new Uint8Array(sheetW * cellH * 4)

  items.forEach((item, idx) => {
    const offsetX = idx * cellW
    const parts = frame(
      'idle',
      0,
      0,
      undefined,
      { helpers: [], room: 0, most: MOST_HELPERS },
      0,
      undefined,
      false,
      { outfit: { [slot]: item.id } },
    )
    for (const [x, y, w, h, color] of parts) {
      const [r, g, b, a] = parseHexColor(color)
      const x0 = Math.max(0, Math.round((x - cropX) * scale))
      const y0 = Math.max(0, Math.round(y * scale))
      const x1 = Math.min(cellW, Math.round((x - cropX + w) * scale))
      const y1 = Math.min(cellH, Math.round((y + h) * scale))
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          const o = (py * sheetW + offsetX + px) * 4
          rgba[o] = r
          rgba[o + 1] = g
          rgba[o + 2] = b
          rgba[o + 3] = a
        }
      }
    }
  })

  return encodePng(sheetW, cellH, rgba)
}

function renderCrewStripPng(crews) {
  const scale = 2
  const cellW = WIDTH * scale
  const cellH = HEIGHT * scale
  const sheetW = cellW * crews.length
  const rgba = new Uint8Array(sheetW * cellH * 4)

  crews.forEach((crew, idx) => {
    const offsetX = idx * cellW
    const parts = frame(
      'command',
      14,
      0,
      { act: 'command', t: 14 },
      { helpers: [], room: 0, most: MOST_HELPERS },
      0,
      undefined,
      false,
      { outfit: crew.him },
    )
    for (const [x, y, w, h, color] of parts) {
      const [r, g, b, a] = parseHexColor(color)
      const x0 = Math.max(0, Math.round(x * scale))
      const y0 = Math.max(0, Math.round(y * scale))
      const x1 = Math.min(cellW, Math.round((x + w) * scale))
      const y1 = Math.min(cellH, Math.round((y + h) * scale))
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          const o = (py * sheetW + offsetX + px) * 4
          rgba[o] = r
          rgba[o + 1] = g
          rgba[o + 2] = b
          rgba[o + 3] = a
        }
      }
    }
  })

  return encodePng(sheetW, cellH, rgba)
}

export function configToBuildOptions(cfg) {
  return {
    name: cfg.name || 'Busy Clawd',
    base: cfg.base || 't3-code',
    fx: cfg.fx || 'none',
    computer: Number(cfg.computer) || 0,
    size: Number(cfg.size) || 100,
    position: cfg.position || 'right',
    scale: Number(cfg.scale) === 1 ? 1 : 2,
    showMinis: cfg.showMinis !== false,
    maxMinis: Math.max(1, Math.min(MAX_MINIS, Number(cfg.maxMinis) || MAX_MINIS)),
    overflowMode: MINIS_OVERFLOW_MODES.includes(cfg.overflowMode) ? cfg.overflowMode : 'swarm',
    idle: cfg.idle || 'default',
    hat: cfg.him?.hat,
    clothes: cfg.him?.clothes,
    accessory: cfg.him?.accessory,
    minis: Array.isArray(cfg.minis) ? cfg.minis : [{}, {}, {}, {}, {}],
  }
}

function readJsonBody(req, most = 512_000) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', chunk => {
      raw += chunk
      if (raw.length > most) {
        reject(new Error('Body too large'))
        req.destroy()
      }
    })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

/** A 512 KB picture in base64, with its manifest around it. */
const SPRITE_BODY = 800_000

const LOOPBACK = ['127.0.0.1', 'localhost', '[::1]']

function isAllowedOrigin(origin) {
  if (/^t3code(-dev)?:\/\/app$/.test(origin)) return true
  try {
    const { protocol, hostname } = new URL(origin)
    return (protocol === 'http:' || protocol === 'https:') && LOOPBACK.includes(hostname)
  } catch {
    return false
  }
}

/**
 * Any website can send requests to this port. Browsers name the site in Origin, always so for a POST and for anything a
 * script wants to read. Host catches a site that points its own name at 127.0.0.1, whose reads carry no Origin.
 */
function isFromHere({ headers: { host, origin } }) {
  return LOOPBACK.includes(String(host).replace(/:\d+$/, '')) && (origin === undefined || isAllowedOrigin(origin))
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    ...CORS_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

function openUrlInBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open'
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url]
  try {
    const child = spawn(cmd, args, { detached: true, stdio: 'ignore' })
    child.unref()
  } catch {}
}

/**
 * Start the local T3-Code-styled Busy Clawd Settings & Wardrobe GUI server on 127.0.0.1.
 */
export function startGuiServer({ port = 4193, host = '127.0.0.1', baseDir, openBrowser = false } = {}) {
  const catalog = buildCatalog()
  const thumbCache = new Map()
  const watcher = createLiveWatcherController({ baseDir })
  const html = renderGuiHtml()
  const sseClients = new Set()

  const broadcast = (event, data) => {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    for (const client of sseClients) {
      try {
        client.write(payload)
      } catch {
        sseClients.delete(client)
      }
    }
  }

  const broadcastConfig = cfg => broadcast('config', cfg)
  const lookbook = createLookbook({ baseDir })
  const spriteWatcher = watchSprites(() => broadcast('sprites', { changed: true }))

  const getThumb = key => {
    if (thumbCache.has(key)) return thumbCache.get(key)
    let buf
    if (key === 'crews') buf = renderCrewStripPng(catalog.crews)
    else if (key === 'hat' || key === 'clothes' || key === 'accessory') buf = renderItemStripPng(catalog[key], key)
    else return null
    thumbCache.set(key, buf)
    return buf
  }

  const server = createServer(async (req, res) => {
    try {
      if (!isFromHere(req)) return sendJson(res, 403, { error: 'Only T3 Code and pages on this computer can use Busy Clawd.' })
      res.setHeader('Vary', 'Origin')
      // T3 Code's page sends no Origin but still checks this header. A website that wants to read an answer always sends one.
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*')
      const url = new URL(req.url || '/', `http://${host}:${port}`)
      if (req.method === 'OPTIONS') {
        res.writeHead(204, CORS_HEADERS)
        res.end()
        return
      }
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(html)
        return
      }
      if (req.method === 'GET' && url.pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, service: 't3-busy-clawd' })
      }
      if (req.method === 'GET' && url.pathname === '/api/catalog') {
        return sendJson(res, 200, catalog)
      }
      if (req.method === 'GET' && url.pathname === '/api/state') {
        return sendJson(res, 200, {
          config: loadConfig(),
          watcher: watcher.status(),
          plugin: pluginStatus({ baseDir }),
        })
      }
      if (req.method === 'GET' && url.pathname === '/api/config') {
        return sendJson(res, 200, loadConfig())
      }
      if (req.method === 'POST' && url.pathname === '/api/config') {
        const cfg = saveConfig(await readJsonBody(req))
        broadcastConfig(cfg)
        return sendJson(res, 200, { ok: true, config: cfg })
      }
      if (req.method === 'GET' && url.pathname === '/api/events') {
        res.writeHead(200, {
          ...CORS_HEADERS,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        })
        res.write(`event: config\ndata: ${JSON.stringify(loadConfig())}\n\n`)
        sseClients.add(res)
        req.on('close', () => sseClients.delete(res))
        return
      }
      if (req.method === 'GET' && url.pathname === '/api/sprites') {
        return sendJson(res, 200, loadSprites())
      }
      if (req.method === 'POST' && (url.pathname === '/api/sprites' || url.pathname === '/api/sprites/delete')) {
        const body = await readJsonBody(req, SPRITE_BODY)
        const result = url.pathname === '/api/sprites' ? { sprite: addSprite(body) } : { removed: removeSprite(body.id) }
        spriteWatcher.look()
        broadcast('sprites', { changed: true })
        return sendJson(res, 200, { ok: true, ...result })
      }
      if (req.method === 'GET' && url.pathname === '/api/telemetry') {
        const threadId = url.searchParams.get('threadId')
        const cfg = loadConfig()
        const snap = await readLiveTelemetrySnapshot({ baseDir, threadId, everyone: cfg.subagents.everyone })
        const display = computeSubagentDisplay({
          activeCount: snap.activeSubagentCount,
          maxMinis: cfg.maxMinis,
          overflowMode: cfg.overflowMode,
        })
        return sendJson(res, 200, { ...lookbook.dress(snap), display })
      }
      // For T3 Code to give to its agents. Every answer is whole, so there is no stream to open with a GET and no session to end.
      if (url.pathname === '/mcp') {
        if (req.method !== 'POST') {
          res.writeHead(405, { ...CORS_HEADERS, Allow: 'POST' })
          return res.end()
        }
        const body = await readJsonBody(req, 20_000)
        const answers = [body].flat().map(lookbook.answer).filter(Boolean)
        if (answers.length > 0) return sendJson(res, 200, Array.isArray(body) ? answers : answers[0])
        res.writeHead(202, CORS_HEADERS)
        return res.end()
      }
      if (req.method === 'GET' && url.pathname === '/api/plugin-status') {
        return sendJson(res, 200, pluginStatus({ baseDir }))
      }
      if (req.method === 'GET' && url.pathname === '/assets/vendor-engine-browser.js') {
        const assetPath = resolve(__dirname, 'vendor-engine-browser.js')
        if (!existsSync(assetPath)) return sendJson(res, 404, { error: 'Browser engine bundle missing' })
        res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
        res.end(readFileSync(assetPath))
        return
      }
      if (req.method === 'GET' && url.pathname === '/assets/t3-renderer-plugin.js') {
        const assetPath = resolve(__dirname, 't3-renderer-plugin.js')
        if (!existsSync(assetPath)) return sendJson(res, 404, { error: 'Renderer plugin script missing' })
        res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(readFileSync(assetPath))
        return
      }
      if (req.method === 'GET' && url.pathname === '/assets/hotload.js') {
        const enginePath = resolve(__dirname, 'vendor-engine-browser.js')
        const pluginPath = resolve(__dirname, 't3-renderer-plugin.js')
        if (!existsSync(pluginPath)) return sendJson(res, 404, { error: 'Renderer plugin script missing' })
        const origin = `http://${host}:${server.address().port}`
        const engineSrc = existsSync(enginePath) ? readFileSync(enginePath, 'utf8') : ''
        const pluginSrc = readFileSync(pluginPath, 'utf8')
        const bundle = [
          '/* t3-busy-clawd hot-load bundle */',
          `window.__T3BC_BRIDGE_URL__ = ${JSON.stringify(origin)};`,
          'if (typeof window.__T3BC_DESTROY__ === "function") { try { window.__T3BC_DESTROY__(); } catch {} }',
          `if (!window.__T3BC_ENGINE__) {\n${engineSrc}\n}`,
          pluginSrc,
          'console.log("[t3-busy-clawd] Hot-loaded live plugin via " + window.__T3BC_BRIDGE_URL__);',
        ].join('\n')
        res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(bundle)
        return
      }
      if (req.method === 'GET' && url.pathname === '/api/subagents') {
        const cfg = loadConfig()
        const snap = await readSubagentsSnapshot({ baseDir })
        const display = computeSubagentDisplay({
          activeCount: snap.activeCount,
          maxMinis: cfg.maxMinis,
          overflowMode: cfg.overflowMode,
        })
        return sendJson(res, 200, { ...snap, display })
      }
      if (req.method === 'GET' && url.pathname.startsWith('/api/thumbs/')) {
        const key = url.pathname.slice('/api/thumbs/'.length)
        const png = getThumb(key)
        if (!png) return sendJson(res, 404, { error: 'Unknown thumb sheet' })
        res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' })
        res.end(png)
        return
      }
      if (req.method === 'POST' && url.pathname === '/api/preview') {
        const cfg = await readJsonBody(req)
        const { mainSheet, minisSheet, stats } = buildTheme(configToBuildOptions(cfg))
        return sendJson(res, 200, {
          mainBase64: mainSheet.png.toString('base64'),
          minisBase64: minisSheet.png.toString('base64'),
          mainRows: mainSheet.rows,
          minisRows: minisSheet.rows,
          minisFrameWidth: minisSheet.frameWidth,
          swarmRow: minisSheet.swarmRow,
          stats,
        })
      }
      if (req.method === 'POST' && url.pathname === '/api/apply') {
        const cfg = saveConfig(await readJsonBody(req))
        broadcastConfig(cfg)
        const themeId = /^[a-z0-9][a-z0-9-]*$/.test(cfg.themeId || '') ? cfg.themeId : 't3-busy-clawd'
        const { theme, stats } = buildTheme(configToBuildOptions(cfg))
        const userdataDir = resolveT3UserdataDir(baseDir)
        const themesDir = join(userdataDir, 'themes')
        mkdirSync(themesDir, { recursive: true })
        const t3Bin = resolveT3Binary()
        if (t3Bin) {
          const staging = join(tmpdir(), `${themeId}-${process.pid}.json`)
          writeFileSync(staging, JSON.stringify(theme, null, 2) + '\n', 'utf8')
          try {
            const args = ['theme', 'set']
            if (baseDir) args.push('--base-dir', baseDir)
            args.push('--id', themeId, staging)
            execFileSync(t3Bin, args, { stdio: 'ignore' })
          } finally {
            if (existsSync(staging)) unlinkSync(staging)
          }
        } else {
          writeFileSync(join(themesDir, `${themeId}.json`), JSON.stringify(theme, null, 2) + '\n', 'utf8')
        }
        return sendJson(res, 200, { ok: true, themeId, name: theme.name, stats })
      }
      if (req.method === 'POST' && url.pathname === '/api/activate-theme') {
        const { themeId, preset } = await readJsonBody(req)
        const safeId = /^[a-z0-9][a-z0-9-]*$/.test(themeId || '') ? themeId : null
        if (!safeId) {
          return sendJson(res, 400, { error: 'Invalid themeId' })
        }
        const userdataDir = resolveT3UserdataDir(baseDir)
        const themesDir = join(userdataDir, 'themes')
        mkdirSync(themesDir, { recursive: true })
        const t3Bin = resolveT3Binary()

        if (preset && Object.hasOwn(THEME_PRESETS, preset) && preset !== 'default') {
          // Publish pure color theme (ZERO Clawd sprite CSS inside) so Busy Clawd plugin stays 100% theme-independent
          const { theme } = buildColorTheme({ preset })
          const staging = join(tmpdir(), `${safeId}-${process.pid}.json`)
          writeFileSync(staging, JSON.stringify(theme, null, 2) + '\n', 'utf8')
          try {
            if (t3Bin) {
              const args = ['theme', 'set']
              if (baseDir) args.push('--base-dir', baseDir)
              args.push('--id', safeId, staging)
              execFileSync(t3Bin, args, { stdio: 'ignore' })
            } else {
              writeFileSync(join(themesDir, `${safeId}.json`), JSON.stringify(theme, null, 2) + '\n', 'utf8')
            }
          } finally {
            if (existsSync(staging)) unlinkSync(staging)
          }
          return sendJson(res, 200, { ok: true, themeId: safeId, colorOnly: true })
        }

        if (t3Bin) {
          const args = safeId === 't3-code' ? ['theme', 'clear'] : ['theme', 'set']
          if (baseDir) args.push('--base-dir', baseDir)
          if (safeId !== 't3-code') args.push(safeId)
          execFileSync(t3Bin, args, { stdio: 'ignore' })
        }
        return sendJson(res, 200, { ok: true, themeId: safeId })
      }
      if (req.method === 'POST' && url.pathname === '/api/export') {
        const cfg = await readJsonBody(req)
        const { theme, stats } = buildTheme(configToBuildOptions(cfg))
        return sendJson(res, 200, { theme, stats })
      }
      if (req.method === 'POST' && url.pathname === '/api/uninstall') {
        const { themeId = 't3-busy-clawd' } = await readJsonBody(req)
        watcher.stop()
        const t3Bin = resolveT3Binary()
        if (t3Bin) {
          const args = ['theme', 'clear']
          if (baseDir) args.push('--base-dir', baseDir)
          try {
            execFileSync(t3Bin, args, { stdio: 'ignore' })
          } catch {}
        }
        return sendJson(res, 200, { ok: true, themeId })
      }
      if (req.method === 'POST' && url.pathname === '/api/favorites') {
        const body = await readJsonBody(req)
        const cur = loadConfig()
        let favorites = Array.isArray(cur.favorites) ? [...cur.favorites] : []
        if (body.action === 'save' && body.favorite) favorites.unshift(body.favorite)
        if (body.action === 'delete' && body.id) favorites = favorites.filter(f => f.id !== body.id)
        saveConfig({ ...cur, favorites })
        return sendJson(res, 200, { favorites })
      }
      if (req.method === 'POST' && url.pathname === '/api/watcher') {
        const body = await readJsonBody(req)
        const cfg = loadConfig()
        const next =
          body.action === 'start'
            ? await watcher.start({
                ...body,
                maxMinis: body.maxMinis ?? cfg.maxMinis,
                overflowMode: body.overflowMode ?? cfg.overflowMode,
                quiet: true,
              })
            : watcher.stop()
        return sendJson(res, 200, next)
      }
      sendJson(res, 404, { error: 'Not found' })
    } catch (err) {
      sendJson(res, 400, { error: err?.message || String(err) })
    }
  })

  return new Promise((resolvePromise, rejectPromise) => {
    server.once('error', rejectPromise)
    server.listen(port, host, () => {
      const actualPort = server.address().port
      const url = `http://${host}:${actualPort}`
      if (openBrowser) openUrlInBrowser(url)
      resolvePromise({
        server,
        url,
        port: actualPort,
        close: () =>
          new Promise(done => {
            watcher.stop()
            spriteWatcher.close()
            lookbook.close()
            for (const client of sseClients) {
              try {
                client.end()
              } catch {}
            }
            sseClients.clear()
            server.close(() => done())
          }),
      })
    })
  })
}
