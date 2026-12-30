import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'

import { DEFAULT_QUIPS, normalizeConfig, resolveQuipPool } from '../src/config.mjs'
import { CYBER_ITEM_META } from '../src/cyber-wardrobe.mjs'
import { buildCatalog, startGuiServer } from '../src/gui.mjs'
import { detectT3AsarPath, prepareHotloadFrontend } from '../src/hotload-frontend.mjs'
import { HOOK_SCRIPT_PATH, getPluginHookStatus, installPluginHook, uninstallPluginHook } from '../src/plugin-install.mjs'
import { encodePng } from '../src/png.mjs'
import { FRAME_COLS, MAX_MINIS, SCENE_ROWS, renderMainSpriteSheet, renderMinisSpriteSheet, resolveWardrobe } from '../src/sprites.mjs'
import {
  LIVE_MARKER_END,
  LIVE_MARKER_START,
  T3_THEME_CSS_MAX_CHARS,
  buildColorTheme,
  buildTheme,
  patchThemeLiveOverride,
} from '../src/theme.mjs'
import { resolveAvatarId } from '../src/avatars/index.js'
import { hyperspaceShouldRun, hyperspaceTitle, modelOnScreen, routeFromLocation, threadIdFromLocation } from '../src/renderer/scope.js'
import { classifyToolName, computeSubagentDisplay, mapTurnItemToScene, queryLiveTelemetry } from '../src/watch.mjs'

// T3 Code server's exact remote-CSS rejection regexes (from environmentTheme.mjs)
const FORBIDDEN_IMAGE_SET = /image-set\(|\bsrc\(/i
const FORBIDDEN_REMOTE_URL = /url\((?![ \t\n\f\r]*["']?(?:data:|#))/i
const FORBIDDEN_IMPORT = /@import/i

test('encodePng emits valid indexed PNG header and chunks', () => {
  const rgba = new Uint8Array(4 * 2 * 4)
  // Pixel (0,0): opaque terracotta; pixel (1,0): transparent
  rgba.set([0xd9, 0x77, 0x57, 255], 0)
  const buf = encodePng(4, 2, rgba)
  assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  assert.equal(buf.toString('ascii', 12, 16), 'IHDR')
  assert.equal(buf.readUInt32BE(16), 4)
  assert.equal(buf.readUInt32BE(20), 2)
  assert.equal(buf[25], 3) // indexed colorType
  assert.ok(buf.includes(Buffer.from('PLTE', 'ascii')))
  assert.ok(buf.includes(Buffer.from('tRNS', 'ascii')))
  assert.ok(buf.includes(Buffer.from('IEND', 'ascii')))
})

test('sprite renderer generates expected sheet dimensions for all scenes and minis', () => {
  const main = renderMainSpriteSheet({ scale: 2 })
  assert.equal(main.cols, FRAME_COLS)
  assert.equal(main.rows, SCENE_ROWS.length)
  assert.equal(main.pixelWidth, 96 * 2 * FRAME_COLS)
  assert.equal(main.pixelHeight, 48 * 2 * SCENE_ROWS.length)
  assert.ok(main.png.length > 5000 && main.png.length < 40000)

  const minis = renderMinisSpriteSheet({ scale: 2 })
  assert.equal(minis.rows, MAX_MINIS + 1)
  assert.equal(minis.swarmRow, MAX_MINIS)
  assert.equal(minis.pixelWidth, 38 * MAX_MINIS * 2 * FRAME_COLS)
  assert.ok(minis.png.length > 2000 && minis.png.length < 25000)
})

test('buildTheme satisfies all T3 Code theme schema and CSS sandbox constraints', () => {
  const { theme, stats } = buildTheme()
  assert.equal(theme.version, 1)
  assert.ok(theme.name.length > 0 && theme.name.length <= 48)
  assert.equal(theme.appearance, 'dark')
  assert.ok(theme.colors && Object.keys(theme.colors).length > 40)
  assert.ok(theme.variants?.light && Object.keys(theme.variants.light).length > 40)
  assert.ok(theme.css.length <= T3_THEME_CSS_MAX_CHARS)
  assert.equal(stats.scale, 2)
  assert.equal(FORBIDDEN_IMAGE_SET.test(theme.css), false)
  assert.equal(FORBIDDEN_REMOTE_URL.test(theme.css), false)
  assert.equal(FORBIDDEN_IMPORT.test(theme.css), false)
})

test('buildTheme merges custom base theme and auto-falls back to scale=1 when base CSS is large', () => {
  const dir = mkdtempSync(join(tmpdir(), 't3bc-test-'))
  try {
    const customPath = join(dir, 'custom.json')
    const bigCss = '/* pad */' + 'a{color:inherit}'.repeat(2800) // ~45KB (overflows scale=2, fits scale=1)
    writeFileSync(
      customPath,
      JSON.stringify({
        version: 1,
        name: 'Custom',
        appearance: 'dark',
        canvas: '#121212',
        accent: '#d97757',
        css: bigCss,
      }),
    )
    const { theme, stats } = buildTheme({ base: customPath, crew: 'wizards' })
    assert.equal(stats.scale, 1)
    assert.ok(theme.css.startsWith('/* pad */'))
    assert.ok(theme.css.length <= T3_THEME_CSS_MAX_CHARS)
    assert.equal(theme.canvas, '#121212')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('resolveWardrobe accepts crews and overrides and rejects unknown items', () => {
  const w = resolveWardrobe({ crew: 'court', hat: 'wizard', accessory: 'none' })
  assert.equal(w.him.hat, 'wizard')
  assert.equal(w.him.clothes, 'robe')
  assert.equal(w.him.accessory, undefined)
  assert.equal(w.minis.length, 5)
  assert.equal(w.minis[0].hat, 'jester')

  assert.throws(() => resolveWardrobe({ hat: 'nonexistent_hat' }), /Unknown hat/)
  assert.throws(() => resolveWardrobe({ crew: 'nonexistent_crew' }), /Unknown crew/)
})

test('patchThemeLiveOverride cleanly injects and clears live watcher overrides', () => {
  const { theme } = buildTheme({ scale: 1 })
  const patched = patchThemeLiveOverride(theme, { scene: 'command', minis: 2 })
  assert.ok(patched.css.includes('--t3bc-row:2!important'))
  assert.ok(patched.css.includes('--t3bc-mrow:1!important'))
  assert.ok(patched.css.includes('--t3bc-badge:0!important'))
  assert.ok(patched.css.includes(LIVE_MARKER_START))
  assert.ok(patched.css.includes(LIVE_MARKER_END))

  const swarmPatched = patchThemeLiveOverride(theme, {
    scene: 'swarm',
    activeSubagents: 9,
    maxMinis: 4,
    swarmRow: true,
    badgeText: '+5 (9)',
  })
  assert.ok(swarmPatched.css.includes('--t3bc-mrow:4!important'))
  assert.ok(swarmPatched.css.includes('--t3bc-badge:1!important'))
  assert.ok(swarmPatched.css.includes('--t3bc-badge-text:"+5 (9)"!important'))

  const restored = patchThemeLiveOverride(swarmPatched, null)
  assert.equal(restored.css.includes('--t3bc-row:2!important'), false)
  assert.equal(restored.css.includes('+5 (9)'), false)
  assert.equal(restored.css, theme.css)
})

test('watch classifiers map T3 Code items and tool names to expected Busy Clawd scenes', () => {
  assert.equal(classifyToolName('run_command'), 'command')
  assert.equal(classifyToolName('edit_file'), 'code')
  assert.equal(classifyToolName('read_file'), 'read')
  assert.equal(classifyToolName('search_web'), 'web')
  assert.equal(classifyToolName('mcp__cua-linux__js'), 'mouse')
  assert.equal(classifyToolName('invoke_subagent'), 'team')

  assert.equal(mapTurnItemToScene({ type: 'command_execution', status: 'running' }), 'command')
  assert.equal(mapTurnItemToScene({ type: 'file_change', status: 'running' }), 'code')
  assert.equal(mapTurnItemToScene({ type: 'compaction', status: 'running' }), 'compact')
  assert.equal(mapTurnItemToScene({ type: 'approval_request', status: 'pending' }), 'shielded')
  assert.equal(mapTurnItemToScene({ type: 'error', status: 'failed' }), 'stuck')
  assert.equal(
    mapTurnItemToScene({ type: 'dynamic_tool', status: 'running', payload_json: JSON.stringify({ toolName: 'web_search' }) }),
    'web',
  )
})

test('cyber theme presets (blue-team, red-team, hacked) build valid themes within T3 Code limits', () => {
  for (const preset of ['blue-team', 'red-team', 'hacked']) {
    const { theme, stats, mainSheet } = buildTheme({ preset })
    assert.equal(theme.version, 1)
    assert.ok(theme.name.length > 0 && theme.name.length <= 48)
    assert.equal(theme.appearance, 'dark')
    assert.ok(theme.colors && Object.keys(theme.colors).length >= 50)
    assert.ok(theme.variants?.light && Object.keys(theme.variants.light).length >= 50)
    assert.ok(theme.css.length <= T3_THEME_CSS_MAX_CHARS, `${preset} CSS too large: ${theme.css.length}`)
    assert.equal(stats.fx, preset)
    assert.equal(FORBIDDEN_IMAGE_SET.test(theme.css), false)
    assert.equal(FORBIDDEN_REMOTE_URL.test(theme.css), false)
    assert.equal(FORBIDDEN_IMPORT.test(theme.css), false)
    assert.ok(mainSheet.png.length > 5000)
  }

  // Verify hacked glitch CSS keyframes are included only for hacked fx
  const hackedTheme = buildTheme({ preset: 'hacked' }).theme
  const blueTheme = buildTheme({ preset: 'blue-team' }).theme
  assert.ok(hackedTheme.css.includes('@keyframes t3bc-glitch'))
  assert.equal(blueTheme.css.includes('@keyframes t3bc-glitch'), false)
})

test('custom cyber crews and all 18 cyber wardrobe items resolve and render cleanly', () => {
  for (const crew of ['blueTeam', 'redTeam', 'hacked']) {
    const w = resolveWardrobe({ crew })
    assert.ok(w.him.hat && w.him.clothes && w.him.accessory)
    assert.equal(w.minis.length, 5)
  }

  let totalCyberItems = 0
  for (const [slot, map] of Object.entries(CYBER_ITEM_META)) {
    for (const id of Object.keys(map)) {
      totalCyberItems += 1
      const w = resolveWardrobe({ [slot]: id })
      assert.equal(w.him[slot], id)
    }
  }
  assert.equal(totalCyberItems, 18)
})

test('GUI settings server serves catalog, thumbnails, live preview, telemetry, plugin assets, and CORS', async () => {
  const catalog = buildCatalog()
  assert.equal(catalog.crews.length, 27)
  assert.equal(catalog.hat.length, 65)
  assert.equal(catalog.clothes.length, 61)
  assert.equal(catalog.accessory.length, 44)
  assert.equal(catalog.crews[0].id, 'matrix')
  assert.equal(catalog.crews[1].id, 'blueTeam')
  assert.equal(catalog.crews[2].id, 'redTeam')
  assert.equal(catalog.crews[3].id, 'hacked')

  const gui = await startGuiServer({ port: 0, openBrowser: false })
  try {
    const html = await fetch(gui.url + '/').then(r => r.text())
    assert.ok(html.includes('Busy Clawd Settings'))

    const healthRes = await fetch(gui.url + '/api/health')
    const health = await healthRes.json()
    assert.equal(health.ok, true)

    const catRes = await fetch(gui.url + '/api/catalog').then(r => r.json())
    assert.equal(catRes.crews.length, 27)
    assert.ok(catRes.presets.some(p => p.id === 'matrix'))

    const hatThumb = Buffer.from(await fetch(gui.url + '/api/thumbs/hat').then(r => r.arrayBuffer()))
    assert.deepEqual([...hatThumb.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])

    const prevRes = await fetch(gui.url + '/api/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base: 't3-code',
        fx: 'none',
        him: { hat: 'glitchHood', clothes: 'matrixCoat', accessory: 'hackedMask' },
        minis: [{}, {}, {}, {}, {}],
      }),
    }).then(r => r.json())
    assert.ok(prevRes.mainBase64.length > 1000)
    assert.equal(prevRes.mainRows, SCENE_ROWS.length)
    assert.equal(prevRes.minisRows, MAX_MINIS + 1)
    assert.equal(prevRes.swarmRow, MAX_MINIS)
    assert.ok(prevRes.stats.cssLength <= T3_THEME_CSS_MAX_CHARS)

    const subRes = await fetch(gui.url + '/api/subagents').then(r => r.json())
    assert.equal(typeof subRes.activeCount, 'number')
    assert.ok(subRes.display && typeof subRes.display.cap === 'number')

    const telRes = await fetch(gui.url + '/api/telemetry').then(r => r.json())
    assert.equal(typeof telRes.scene, 'string')
    assert.ok(telRes.tokens && typeof telRes.tokens === 'object')

    const engineAsset = await fetch(gui.url + '/assets/vendor-engine-browser.js')
    assert.equal(engineAsset.status, 200)
    assert.ok((await engineAsset.text()).includes('__T3BC_ENGINE__'))

    const pluginAsset = await fetch(gui.url + '/assets/t3-renderer-plugin.js')
    assert.equal(pluginAsset.status, 200)
    assert.ok((await pluginAsset.text()).includes('__T3BC_PLUGIN_V1__'))

    const hotloadAsset = await fetch(gui.url + '/assets/hotload.js')
    assert.equal(hotloadAsset.status, 200)
    const hotloadJs = await hotloadAsset.text()
    assert.ok(hotloadJs.includes('__T3BC_DESTROY__'))
    assert.ok(hotloadJs.includes(gui.url))
  } finally {
    await gui.close()
  }
})

test('matrix preset builds pitch-black phosphor theme with classic terracotta Clawd in matrixCoat + matrixShades', () => {
  const { theme, stats, mainSheet } = buildTheme({ preset: 'matrix' })
  assert.equal(theme.name, 'Busy Clawd: Matrix')
  assert.equal(theme.colors.canvas, '#000000')
  assert.equal(theme.colors.focus, '#00ff66')
  assert.equal(stats.fx, 'none')
  assert.equal(stats.scale, 2)
  assert.ok(theme.css.includes('--t3bc-theme-tag:"matrix"'))
  assert.equal(theme.css.includes('@keyframes t3bc-glitch'), false)
  assert.ok(theme.css.includes(':root[data-t3bc-plugin="1"]'))
  assert.ok(theme.css.length <= T3_THEME_CSS_MAX_CHARS)

  // Verify the indexed PNG palette preserves classic terracotta (#d97757 -> 0xd9, 0x77, 0x57)
  const plteIdx = mainSheet.png.indexOf(Buffer.from('PLTE', 'ascii'))
  assert.ok(plteIdx > 0)
  const plteLen = mainSheet.png.readUInt32BE(plteIdx - 4)
  const plte = mainSheet.png.subarray(plteIdx + 4, plteIdx + 4 + plteLen)
  let hasTerracotta = false
  let hasNeonGreen = false
  for (let i = 0; i + 2 < plte.length; i += 3) {
    if (plte[i] === 0xd9 && plte[i + 1] === 0x77 && plte[i + 2] === 0x57) hasTerracotta = true
    if (plte[i] === 0x00 && plte[i + 1] === 0xff && plte[i + 2] === 0x66) hasNeonGreen = true
  }
  assert.equal(hasTerracotta, true, 'Matrix Clawd must keep classic terracotta body (#d97757)')
  assert.equal(hasNeonGreen, true, 'Matrix Clawd must include neon green coat/shades pixels (#00ff66)')

  const w = resolveWardrobe({ crew: 'matrix' })
  assert.equal(w.him.hat, undefined)
  assert.equal(w.him.clothes, 'matrixCoat')
  assert.equal(w.him.accessory, 'matrixShades')

  // Pure color theme (zero Clawd sprite CSS inside — plugin renders Clawd independently on any theme)
  for (const preset of ['matrix', 'blue-team', 'red-team', 'hacked']) {
    const { theme: colorTheme, stats: cStats } = buildColorTheme({ preset })
    assert.equal(cStats.colorOnly, true)
    assert.equal(colorTheme.css?.includes('data:image/png'), false)
    assert.equal(colorTheme.css?.includes('--t3bc-row'), false)
    assert.ok((colorTheme.css || '').length < 2000)
  }
})

test('config normalization and custom quips resolution respect excludeDefaults and customizable placements', () => {
  const cfg = normalizeConfig({
    ticker: {
      placement: 'below-bar',
      customQuips: ['  Megacooking... ', 'Ship it!'],
      excludeDefaults: false,
    },
    hyperspace: {
      style: 'stage',
      trigger: 'always',
      opacity: 0.9,
      warpSpeed: 1.8,
    },
    effects: {
      matrixRain: 'on',
      sound: true,
    },
  })
  assert.equal(normalizeConfig({}).ticker.placement, 'top-left')
  assert.equal(normalizeConfig({ ticker: { placement: 'bottom-bar' } }).ticker.placement, 'below-bar')
  assert.equal(cfg.ticker.placement, 'below-bar')
  assert.equal(cfg.hyperspace.style, 'stage')
  assert.equal(cfg.hyperspace.trigger, 'always')
  assert.equal(cfg.effects.matrixRain, 'on')
  assert.equal(cfg.effects.sound, true)

  const combined = resolveQuipPool(cfg.ticker)
  assert.equal(combined[0], 'Megacooking...')
  assert.equal(combined.length, 2 + DEFAULT_QUIPS.length)

  const customOnly = resolveQuipPool({ customQuips: ['Only mine'], excludeDefaults: true })
  assert.deepEqual(customOnly, ['Only mine'])

  const fallbackEmpty = resolveQuipPool({ customQuips: [], excludeDefaults: true })
  assert.deepEqual(fallbackEmpty, ['Working...'])
})

test('plugin-install creates update-proof user wrapper without touching system files and uninstalls cleanly', () => {
  const fakeHome = mkdtempSync(join(tmpdir(), 't3bc-home-'))
  try {
    const fakeBin = join(fakeHome, 'fake-t3code')
    writeFileSync(fakeBin, '#!/bin/sh\necho ok\n', { mode: 0o755 })

    const before = getPluginHookStatus({ home: fakeHome })
    assert.equal(before.installed, false)

    const res = installPluginHook({ home: fakeHome, systemBin: fakeBin })
    assert.equal(res.ok, true)
    assert.equal(res.status.installed, true)
    assert.ok(existsSync(res.wrapperBin))
    assert.ok((statSync(res.wrapperBin).mode & 0o111) !== 0)

    const removed = uninstallPluginHook({ home: fakeHome })
    assert.equal(removed.ok, true)
    assert.equal(removed.status.installed, false)
    assert.equal(existsSync(res.wrapperBin), false)
  } finally {
    rmSync(fakeHome, { recursive: true, force: true })
  }
})

test('t3-plugin-hook.cjs immediately scrubs its own --require from NODE_OPTIONS and preserves unrelated flags', () => {
  const output = execFileSync(
    process.execPath,
    ['-e', 'console.log(JSON.stringify(process.env.NODE_OPTIONS || ""))'],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_OPTIONS: `--require=${HOOK_SCRIPT_PATH} --max-old-space-size=4096`,
      },
    },
  ).trim()
  assert.equal(JSON.parse(output), '--max-old-space-size=4096')
})

test('prepareHotloadFrontend stages T3 client assets + same-origin Busy Clawd scripts when app.asar exists', () => {
  const asar = detectT3AsarPath()
  if (!asar) return
  const outDir = mkdtempSync(join(tmpdir(), 't3bc-hotload-'))
  try {
    const res = prepareHotloadFrontend({ asarPath: asar, outDir, bridgeUrl: 'http://127.0.0.1:4194' })
    assert.equal(res.ok, true)
    assert.ok(res.extractedFiles > 10)
    assert.ok(existsSync(join(outDir, 'index.html')))
    assert.ok(existsSync(join(outDir, 't3bc', 'vendor-engine-browser.js')))
    assert.ok(existsSync(join(outDir, 't3bc', 't3-renderer-plugin.js')))
  } finally {
    rmSync(outDir, { recursive: true, force: true })
  }
})

function telemetryDb() {
  const db = new DatabaseSync(':memory:')
  db.exec(`
    CREATE TABLE orchestration_v2_projection_threads (thread_id TEXT, title TEXT, deleted_at TEXT, archived_at TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE orchestration_v2_projection_runs (run_id TEXT, thread_id TEXT, provider TEXT, status TEXT, requested_at TEXT, ordinal INTEGER, payload_json TEXT);
    CREATE TABLE orchestration_v2_projection_runtime_requests (runtime_request_id TEXT, thread_id TEXT, kind TEXT, status TEXT);
    CREATE TABLE orchestration_v2_projection_turn_items (turn_item_id TEXT, thread_id TEXT, run_id TEXT, ordinal INTEGER, type TEXT, status TEXT, payload_json TEXT, updated_at TEXT);
    CREATE TABLE orchestration_v2_projection_provider_turns (provider_thread_id TEXT, thread_id TEXT, ordinal INTEGER, status TEXT, payload_json TEXT);
    CREATE TABLE orchestration_v2_projection_provider_threads (provider_thread_id TEXT, thread_id TEXT, provider TEXT, driver TEXT, provider_instance_id TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE orchestration_v2_projection_subagents (subagent_id TEXT, thread_id TEXT, child_thread_id TEXT, provider TEXT, driver TEXT, origin TEXT, status TEXT, started_at TEXT, completed_at TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE workflow_runs (run_id TEXT, workflow TEXT, title TEXT, status TEXT, detail TEXT, started_at TEXT, updated_at TEXT, ended_at TEXT);
    CREATE TABLE workflow_steps (run_id TEXT, name TEXT, kind TEXT, status TEXT, detail TEXT, thread_id TEXT, said TEXT, started_at TEXT, ended_at TEXT);
    CREATE TABLE workflow_mail (signal_id TEXT, address TEXT, value_json TEXT, sender_json TEXT);
  `)
  return db
}

test('queryLiveTelemetry extracts split input/output tokens, workflows, subagents, and interactions from SQLite', () => {
  const db = telemetryDb()
  db.prepare(`INSERT INTO orchestration_v2_projection_threads VALUES ('t1','Main Thread',NULL,NULL,'2026-12-28T20:00:00Z','{}')`).run()
  db.prepare(`INSERT INTO orchestration_v2_projection_runs VALUES ('r1','t1','claude','running','2026-12-28T20:00:00Z',1,'{}')`).run()
  db.prepare(`INSERT INTO orchestration_v2_projection_turn_items VALUES ('i1','t1','r1',1,'file_change','running','{}','2026-12-28T20:00:01Z')`).run()
  db.prepare(`INSERT INTO orchestration_v2_projection_provider_threads VALUES ('p1','t1','claude','claudeAgent','claude','2026-12-28T20:00:00Z','{}')`).run()
  db.prepare(
    `INSERT INTO orchestration_v2_projection_provider_turns VALUES ('p1','t1',1,'completed',?)`,
  ).run(JSON.stringify({ model: 'claude-opus', tokenUsage: { inputTokens: 84200, outputTokens: 1940, cachedInputTokens: 60000, usedTokens: 86140, maxTokens: 1000000 } }))
  db.prepare(
    `INSERT INTO orchestration_v2_projection_subagents VALUES ('s1','t1','ct1','claude','claude','app_owned','running','2026-12-28T20:00:00Z',NULL,'2026-12-28T20:00:02Z',?)`,
  ).run(JSON.stringify({ title: 'Audit shaders', model: 'sonnet' }))
  db.prepare(
    `INSERT INTO workflow_runs VALUES ('wf1','ultracode','Mega Build','running','5 steps','2026-12-28T20:00:00Z','2026-12-28T20:00:02Z',NULL)`,
  ).run()
  db.prepare(
    `INSERT INTO workflow_steps VALUES ('wf1','planner','agent','running','Designing','ct1','Split into 3 tasks','2026-12-28T20:00:01Z',NULL)`,
  ).run()
  db.prepare(
    `INSERT INTO workflow_mail VALUES ('m1','ct1','{"ok":true}','{"name":"coordinator"}')`,
  ).run()

  const snap = queryLiveTelemetry(db, { threadId: 't1', nowMs: Date.parse('2026-12-28T20:00:03Z') })
  assert.equal(snap.working, true)
  assert.equal(snap.scene, 'code')
  assert.equal(snap.tokens.inputTokens, 84200)
  assert.equal(snap.tokens.outputTokens, 1940)
  assert.equal(snap.tokens.cachedInputTokens, 60000)
  assert.equal(snap.activeSubagentCount, 1)
  assert.equal(snap.workflows.length, 1)
  assert.equal(snap.workflows[0].steps.length, 1)
  assert.ok(snap.interactions.some(e => e.kind === 'mail'))
  assert.ok(snap.interactions.some(e => e.kind === 'delegate'))
  assert.ok(snap.activityIntensity > 0.5)
  db.close()
})

test('modelOnScreen reads the label on the message box, and it is enough to draw the right character', () => {
  const box = text => ({ querySelector: q => (q === '[data-chat-provider-model-picker-label]' && text !== null ? { textContent: text } : null) })
  assert.equal(modelOnScreen(box(' Opus 5.6 ')), 'Opus 5.6')
  assert.equal(modelOnScreen(box('')), null)
  assert.equal(modelOnScreen(box(null)), null)
  assert.equal(modelOnScreen(null), null)
  const drawn = label => resolveAvatarId({ driver: null, provider: null, model: modelOnScreen(box(label)) }, {})
  assert.equal(drawn('Opus 5.6'), 'opus')
  assert.equal(drawn('GPT-6.3 Astra'), 'astra')
  assert.equal(drawn('Gemini 4 Neon'), 'neon')
})

test('threadIdFromLocation reads the thread from hash routes (desktop) and path routes (web)', () => {
  const uuid = '323ff300-bf2f-4823-8537-2e95aaa84f8d'
  const launched = 'mcp:launch:4cff05a272a260b8'
  const delegated = 'thread:delegated-task:command%3Amcp%3Aabc'
  const desktop = (env, id) => ({ pathname: '/', hash: `#/${env}/${encodeURIComponent(id)}` })
  assert.equal(threadIdFromLocation(desktop('env-1', uuid)), uuid)
  assert.equal(threadIdFromLocation(desktop('env-1', launched)), launched)
  assert.equal(threadIdFromLocation(desktop('env-1', delegated)), delegated)
  assert.equal(threadIdFromLocation({ pathname: '/', hash: `#/env-1/${uuid}?panel=diff` }), uuid)
  assert.equal(threadIdFromLocation({ pathname: '/', hash: `#/linked/via/env-2/${uuid}` }), uuid)
  assert.equal(threadIdFromLocation({ pathname: `/env-1/${uuid}`, hash: '' }), uuid)
  assert.equal(threadIdFromLocation({ pathname: '/', hash: '#/' }), null)
  assert.equal(threadIdFromLocation({ pathname: '/', hash: '#/draft/d1' }), null)
  assert.equal(threadIdFromLocation({ pathname: '/', hash: '#/settings/appearance' }), null)
})

test('routeFromLocation finds the settings route on desktop and web', () => {
  assert.equal(routeFromLocation({ pathname: '/', hash: '#/settings/appearance?x=1' }), '/settings/appearance')
  assert.equal(routeFromLocation({ pathname: '/settings/appearance', hash: '#theme' }), '/settings/appearance')
})

test('queryLiveTelemetry never leaks other threads into the thread on screen', () => {
  const db = telemetryDb()
  const run = db.prepare(`INSERT INTO orchestration_v2_projection_runs VALUES (?,?,'claude',?,?,1,?)`)
  const ultra = value => JSON.stringify({ modelSelection: { options: [{ id: 'effort', value: 'xhigh' }, { id: 'ultracode', value }] } })
  run.run('r1', 'quiet', 'completed', '2026-12-28T20:00:00Z', ultra(false))
  run.run('r2', 'busy', 'running', '2026-12-28T21:00:00Z', ultra(true))
  const sub = db.prepare(`INSERT INTO orchestration_v2_projection_subagents VALUES (?,'busy',?,'claude','claude','app_owned','running','2026-12-28T21:00:00Z',NULL,'2026-12-28T21:00:00Z','{}')`)
  sub.run('s1', 'c1')
  sub.run('s2', 'c2')
  db.exec(`
    INSERT INTO workflow_runs VALUES ('wf1','build','Build','running',NULL,'2026-12-28T21:00:00Z','2026-12-28T21:00:00Z',NULL);
    INSERT INTO workflow_steps VALUES ('wf1','plan','agent','running',NULL,'c1',NULL,'2026-12-28T21:00:00Z',NULL);
    INSERT INTO workflow_mail VALUES ('m1','c1','{}','{"name":"x"}');
  `)

  // '' = the UI is on a page with no thread (home, settings, draft).
  for (const threadId of ['quiet', '']) {
    const snap = queryLiveTelemetry(db, { threadId })
    assert.equal(snap.threadId, threadId)
    assert.equal(snap.working, false)
    assert.equal(snap.activeSubagentCount, 0)
    assert.deepEqual(snap.activeSubagents, [])
    assert.deepEqual(snap.workflows, [])
    assert.deepEqual(snap.interactions, [])
    assert.equal(snap.ultracode, false)
  }

  const busy = queryLiveTelemetry(db, { threadId: 'busy' })
  assert.equal(busy.working, true)
  assert.equal(busy.activeSubagents.length, 2)
  assert.equal(busy.workflows.length, 1)
  assert.equal(busy.ultracode, true)
  db.close()
})

test('hyperspace only claims Ultracode when the thread really runs Ultracode', () => {
  const swarm = { working: true, activeSubagentCount: 9, workflows: [], ultracode: false }
  const ultracode = { ...swarm, ultracode: true }
  const defaults = normalizeConfig({}).hyperspace

  assert.equal(hyperspaceShouldRun(defaults, swarm), false)
  assert.equal(hyperspaceShouldRun(defaults, ultracode), true)
  assert.equal(hyperspaceShouldRun(defaults, { ...ultracode, working: false }), false)
  assert.equal(hyperspaceShouldRun(defaults, { ...swarm, workflows: [{}] }), true)
  assert.equal(hyperspaceShouldRun({ ...defaults, trigger: 'auto' }, swarm), true)
  assert.equal(hyperspaceShouldRun({ ...defaults, trigger: 'always', style: 'off' }, ultracode), false)

  assert.equal(hyperspaceTitle(swarm), 'Agents at work')
  assert.equal(hyperspaceTitle(ultracode), 'Ultracode')
  assert.equal(hyperspaceTitle({ ...ultracode, workflows: [{}] }), 'Workflow')
})

test('computeSubagentDisplay manages 1-4 minis and >4 swarm/compact/badge overflow cleanly', () => {
  const d0 = computeSubagentDisplay({ activeCount: 0, maxMinis: 4, overflowMode: 'swarm' })
  assert.equal(d0.visibleMinis, 0)
  assert.equal(d0.isOverflow, false)
  assert.equal(d0.badgeText, '')

  const d4 = computeSubagentDisplay({ activeCount: 4, maxMinis: 4, overflowMode: 'swarm' })
  assert.equal(d4.visibleMinis, 4)
  assert.equal(d4.isOverflow, false)
  assert.equal(d4.swarmRow, false)
  assert.equal(d4.badgeText, '')

  const d9 = computeSubagentDisplay({ activeCount: 9, maxMinis: 4, overflowMode: 'swarm' })
  assert.equal(d9.visibleMinis, 4)
  assert.equal(d9.overflowCount, 5)
  assert.equal(d9.isOverflow, true)
  assert.equal(d9.swarmRow, true)
  assert.equal(d9.useSwarmScreen, true)
  assert.equal(d9.badgeText, '+5 (9)')

  const dCompact = computeSubagentDisplay({ activeCount: 12, maxMinis: 4, overflowMode: 'compact' })
  assert.equal(dCompact.swarmRow, true)
  assert.equal(dCompact.useSwarmScreen, false)
  assert.equal(dCompact.badgeText, '+8 (12)')

  const dBadge = computeSubagentDisplay({ activeCount: 7, maxMinis: 4, overflowMode: 'badge' })
  assert.equal(dBadge.cap, 1)
  assert.equal(dBadge.visibleMinis, 1)
  assert.equal(dBadge.swarmRow, false)
  assert.equal(dBadge.badgeText, '×7')
})

test('reactive CSS targets [data-chat-canvas] with equal-specificity :where() state rules and zero nested :has()', () => {
  const { theme } = buildTheme({ scale: 1 })
  assert.ok(theme.css.includes(':where([data-chat-canvas],[data-side-chat-pane]):where('))
  assert.equal(theme.css.includes(':is([data-workspace-area="conversation"],[data-side-chat-pane])'), false)
  assert.ok(theme.css.includes('[data-streaming]'))
  assert.ok(theme.css.includes('svg.lucide-code-xml'))
  assert.ok(theme.css.includes('[data-timeline-row-kind="work-live"] .live-tool-shine'))
  assert.ok(theme.css.includes('[data-timeline-row-kind="working"] .live-activity-focus'))
  assert.ok(theme.css.includes('[data-testid="thread-subagents-panel"]'))
  assert.ok(theme.css.includes('[data-thread-now-line="true"] svg.lucide-circle-dashed'))
  assert.ok(theme.css.includes('[role="region"][aria-label="Background work"]'))
  // Ensure no broken virtualizer :last-child / :last-of-type selectors on timeline rows
  assert.equal(theme.css.includes('[data-timeline-row-kind="message"][data-message-role="assistant"]:last-child'), false)
  assert.equal(theme.css.includes('[data-timeline-row-kind="work"]:last-of-type'), false)
  assert.equal(theme.css.includes('[data-timeline-row-kind="context-compaction"]:last-child'), false)

  // CSS Selectors Level 4 forbids :has() nested inside :has()
  let idx = 0
  while ((idx = theme.css.indexOf(':has(', idx)) !== -1) {
    let depth = 0
    let inner = ''
    let j = idx + 4
    for (; j < theme.css.length; j++) {
      const ch = theme.css[j]
      if (ch === '(') depth++
      else if (ch === ')') {
        depth--
        if (depth === 0) break
      }
      inner += ch
    }
    assert.equal(inner.includes(':has('), false, `Found invalid nested :has(): ${inner.slice(0, 120)}`)
    idx = j + 1
  }
})
