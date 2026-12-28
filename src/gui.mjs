import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadConfig, saveConfig } from './config.mjs'
import { CYBER_ITEM_META, registerCyberWardrobe } from './cyber-wardrobe.mjs'
import { renderGuiHtml } from './gui-html.mjs'
import { BUILTIN_BASES, THEME_PRESETS } from './palettes.mjs'
import { encodePng, parseHexColor } from './png.mjs'
import { ALL_CREWS, CUSTOM_CREWS, MAX_MINIS, SCENE_ROWS, SPRITE_FX } from './sprites.mjs'
import { buildTheme, patchThemeLiveOverride } from './theme.mjs'
import { COMPUTERS, HEIGHT, IDLES, MOST_HELPERS, THERE_IS, WARDROBE, WIDTH, computerAt, frame } from './vendor-engine.mjs'
import { mapTurnItemToScene, resolveT3Binary, resolveT3UserdataDir } from './watch.mjs'

registerCyberWardrobe()

const CYBER_CREW_CATEGORY = {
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

function configToBuildOptions(cfg) {
  return {
    name: cfg.name || 'Busy Clawd',
    base: cfg.base || 't3-code',
    fx: cfg.fx || 'none',
    computer: Number(cfg.computer) || 0,
    size: Number(cfg.size) || 100,
    position: cfg.position || 'right',
    scale: Number(cfg.scale) === 1 ? 1 : 2,
    showMinis: cfg.showMinis !== false,
    idle: cfg.idle || 'default',
    hat: cfg.him?.hat,
    clothes: cfg.him?.clothes,
    accessory: cfg.him?.accessory,
    minis: Array.isArray(cfg.minis) ? cfg.minis : [{}, {}, {}, {}, {}],
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', chunk => {
      raw += chunk
      if (raw.length > 512_000) reject(new Error('Body too large'))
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

function sendJson(res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(body)
}

function createEmbeddedWatcher(baseDir) {
  let timer = null
  let db = null
  let state = { running: false, scene: null, minis: 0, themeId: null }

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = null
    if (db) {
      try {
        db.close()
      } catch {}
      db = null
    }
    if (state.themeId) {
      try {
        const themePath = join(resolveT3UserdataDir(baseDir), 'themes', `${state.themeId}.json`)
        if (existsSync(themePath)) {
          const cur = JSON.parse(readFileSync(themePath, 'utf8'))
          const tmp = `${themePath}.t3bc-${process.pid}.tmp`
          writeFileSync(tmp, JSON.stringify(patchThemeLiveOverride(cur, null), null, 2) + '\n', 'utf8')
          renameSync(tmp, themePath)
        }
      } catch {}
    }
    state = { running: false, scene: null, minis: 0, themeId: null }
    return state
  }

  const start = async ({ themeId = 't3-busy-clawd', sleepAfterSec = 300, checkUsage = true } = {}) => {
    stop()
    const { DatabaseSync } = await import('node:sqlite')
    const userdataDir = resolveT3UserdataDir(baseDir)
    const dbPath = join(userdataDir, 'statev2.sqlite')
    const themePath = join(userdataDir, 'themes', `${themeId}.json`)
    if (!existsSync(dbPath)) throw new Error(`T3 Code DB not found at ${dbPath}`)
    if (!existsSync(themePath)) throw new Error(`Theme "${themeId}" not installed yet. Click "Apply to T3 Code" first.`)

    db = new DatabaseSync(dbPath, { readOnly: true })
    const t3Bin = checkUsage ? resolveT3Binary() : null
    const stmtRuns = db.prepare(
      `SELECT run_id, thread_id, status, requested_at FROM orchestration_v2_projection_runs WHERE status IN ('queued','preparing','starting','running','waiting')`,
    )
    const stmtLive = db.prepare(
      `SELECT type, status, payload_json FROM orchestration_v2_projection_turn_items WHERE thread_id = ? AND status IN ('pending','running','waiting') ORDER BY ordinal DESC LIMIT 1`,
    )
    const stmtLast = db.prepare(
      `SELECT type, status, payload_json FROM orchestration_v2_projection_turn_items WHERE thread_id = ? ORDER BY ordinal DESC LIMIT 1`,
    )
    const stmtReqs = db.prepare(
      `SELECT COUNT(*) AS n FROM orchestration_v2_projection_runtime_requests WHERE thread_id = ? AND status = 'pending'`,
    )
    const stmtSubs = db.prepare(
      `SELECT COUNT(*) AS n FROM orchestration_v2_projection_subagents WHERE thread_id = ? AND status = 'running'`,
    )

    let wasActive = false
    let celebrateUntil = 0
    let lastActiveAt = Date.now()
    let usageCheckedAt = 0
    let usageExhausted = false
    let lastSig = ''

    state = { running: true, scene: 'idle', minis: 0, themeId }

    const applyLive = override => {
      const sig = JSON.stringify(override)
      if (sig === lastSig) return
      lastSig = sig
      state.scene = override.scene
      state.minis = override.minis
      try {
        const cur = JSON.parse(readFileSync(themePath, 'utf8'))
        const tmp = `${themePath}.t3bc-${process.pid}.tmp`
        writeFileSync(tmp, JSON.stringify(patchThemeLiveOverride(cur, override), null, 2) + '\n', 'utf8')
        renameSync(tmp, themePath)
      } catch {}
    }

    const tick = () => {
      const now = Date.now()
      if (checkUsage && t3Bin && now - usageCheckedAt > 60_000) {
        usageCheckedAt = now
        try {
          const data = JSON.parse(execFileSync(t3Bin, ['usage', 'limits'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 4000 }))
          const wins = (data.accounts || []).flatMap(a => a?.limits?.windows ?? [])
          usageExhausted = wins.length > 0 && wins.every(w => typeof w.remainingPercent === 'number' && w.remainingPercent <= 0)
        } catch {
          usageExhausted = false
        }
      }
      let activeRuns = []
      try {
        activeRuns = stmtRuns.all().filter(r => r.status !== 'queued')
      } catch {
        return
      }
      if (activeRuns.length > 0) {
        activeRuns.sort((a, b) => String(b.requested_at || '').localeCompare(String(a.requested_at || '')))
        const top = activeRuns[0]
        wasActive = true
        lastActiveAt = now
        const reqs = stmtReqs.get(top.thread_id)?.n ?? 0
        const subs = stmtSubs.get(top.thread_id)?.n ?? 0
        const minis = Math.min(MAX_MINIS, subs)
        if (reqs > 0) return applyLive({ scene: 'shielded', minis })
        const item = stmtLive.get(top.thread_id) || stmtLast.get(top.thread_id)
        let scene = mapTurnItemToScene(item)
        if (subs > 0 && (scene === 'think' || scene === 'idle')) scene = 'team'
        return applyLive({ scene, minis })
      }
      if (wasActive) {
        wasActive = false
        celebrateUntil = now + 3600
      }
      if (now < celebrateUntil) return applyLive({ scene: 'done', minis: 0 })
      if (usageExhausted || (sleepAfterSec > 0 && now - lastActiveAt >= sleepAfterSec * 1000)) {
        return applyLive({ scene: 'sleep', minis: 0 })
      }
      return applyLive({ scene: 'idle', minis: 0 })
    }

    tick()
    timer = setInterval(tick, 450)
    return state
  }

  return { start, stop, status: () => ({ ...state }) }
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
  const watcher = createEmbeddedWatcher(baseDir)
  const html = renderGuiHtml()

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
      const url = new URL(req.url || '/', `http://${host}:${port}`)
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(html)
        return
      }
      if (req.method === 'GET' && url.pathname === '/api/catalog') {
        return sendJson(res, 200, catalog)
      }
      if (req.method === 'GET' && url.pathname === '/api/state') {
        return sendJson(res, 200, { config: loadConfig(), watcher: watcher.status() })
      }
      if (req.method === 'GET' && url.pathname.startsWith('/api/thumbs/')) {
        const key = url.pathname.slice('/api/thumbs/'.length)
        const png = getThumb(key)
        if (!png) return sendJson(res, 404, { error: 'Unknown thumb sheet' })
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' })
        res.end(png)
        return
      }
      if (req.method === 'POST' && url.pathname === '/api/preview') {
        const cfg = await readJsonBody(req)
        const { mainSheet, minisSheet, stats } = buildTheme(configToBuildOptions(cfg))
        return sendJson(res, 200, {
          mainBase64: mainSheet.png.toString('base64'),
          minisBase64: minisSheet.png.toString('base64'),
          stats,
        })
      }
      if (req.method === 'POST' && url.pathname === '/api/apply') {
        const cfg = saveConfig(await readJsonBody(req))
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
          const args = ['theme', 'set']
          if (baseDir) args.push('--base-dir', baseDir)
          args.push('t3-code')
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
        const next = body.action === 'start' ? await watcher.start(body) : watcher.stop()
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
            server.close(() => done())
          }),
      })
    })
  })
}
