import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { CYBER_ITEM_META } from '../src/cyber-wardrobe.mjs'
import { buildCatalog, startGuiServer } from '../src/gui.mjs'
import { encodePng } from '../src/png.mjs'
import { FRAME_COLS, MAX_MINIS, SCENE_ROWS, renderMainSpriteSheet, renderMinisSpriteSheet, resolveWardrobe } from '../src/sprites.mjs'
import {
  LIVE_MARKER_END,
  LIVE_MARKER_START,
  T3_THEME_CSS_MAX_CHARS,
  buildTheme,
  patchThemeLiveOverride,
} from '../src/theme.mjs'
import { classifyToolName, computeSubagentDisplay, mapTurnItemToScene } from '../src/watch.mjs'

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

test('GUI settings server serves catalog, thumbnails, live preview, and theme export', async () => {
  const catalog = buildCatalog()
  assert.equal(catalog.crews.length, 26)
  assert.equal(catalog.hat.length, 65)
  assert.equal(catalog.clothes.length, 61)
  assert.equal(catalog.accessory.length, 44)
  assert.equal(catalog.crews[0].id, 'blueTeam')
  assert.equal(catalog.crews[1].id, 'redTeam')
  assert.equal(catalog.crews[2].id, 'hacked')

  const gui = await startGuiServer({ port: 0, openBrowser: false })
  try {
    const html = await fetch(gui.url + '/').then(r => r.text())
    assert.ok(html.includes('Busy Clawd Settings'))

    const catRes = await fetch(gui.url + '/api/catalog').then(r => r.json())
    assert.equal(catRes.crews.length, 26)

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
  } finally {
    await gui.close()
  }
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
