import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { contactSheet } from './avatars/contact-sheet.mjs'
import { listAvatars, setCustomAvatars } from './avatars/index.js'
import { decodePng } from './avatars/png-decode.mjs'
import { starterSheet } from './avatars/starter-sheet.mjs'
import { createStarter, loadSprites } from './custom-sprites.mjs'
import { startGuiServer } from './gui.mjs'
import { prepareHotloadFrontend } from './hotload-frontend.mjs'
import { BUILTIN_BASES, THEME_PRESETS } from './palettes.mjs'
import { getPluginHookStatus, installPluginHook, launchT3WithPlugin, uninstallPluginHook } from './plugin-install.mjs'
import { renderPreviewHtml } from './preview.mjs'
import { ALL_CREWS, MAX_MINIS, MINIS_OVERFLOW_MODES, SCENE_ROWS, SPRITE_FX } from './sprites.mjs'
import { buildColorTheme, buildTheme } from './theme.mjs'
import { COMPUTERS, IDLES, THERE_IS, WARDROBE, computerAt } from './vendor-engine.mjs'
import { computeSubagentDisplay, readSubagentsSnapshot, resolveT3Binary, resolveT3UserdataDir, runWatcher } from './watch.mjs'

const HELP = `t3-busy-clawd — Busy Clawd for T3 Code (native themes + wardrobe builder + optional live watcher)

USAGE
  t3-busy-clawd <command> [options]

COMMANDS
  gui               Launch the local T3-Code-styled Settings & Wardrobe GUI (http://127.0.0.1:4193)
  install           Build and install t3-busy-clawd (or matrix / blue-team / red-team / hacked / all) into T3 Code
  install-plugin    Install the update-proof Electron startup hook (mounts native Busy Clawd tab inside T3 Settings,
                    status ticker + tokens, purple hyperspace workflows, and animations across ALL themes)
  uninstall-plugin  Remove the user-level Electron startup hook wrapper
  plugin-status     Show whether the update-proof Electron startup hook is installed
  prepare-hotload   Stage a zero-restart Custom Frontend folder for T3 Code's built-in
                    Command Palette -> "Custom frontend -> Configure..." (no restart, keeps agents running)
  launch            Launch T3 Code directly with the Busy Clawd plugin hook attached
  build             Generate a standalone T3 Code theme JSON file
  wardrobe          List all available presets, crews, hats, clothes, accessories, idles, and FX
  preview           Generate a self-contained HTML preview page
  sprite            Make your own character: new <id> [--sheet], check [id], list, preview <id> [--out file.png]
                    (docs/SPRITES.md shows how, in two minutes)
  subagents         Inspect currently tracked active & recent subagents from local statev2.sqlite
  watch             Run optional live companion watcher (reads local statev2.sqlite for exact tool,
                    exact subagent count + swarm overflow badge, turn-complete celebration, and sleep)
  uninstall         Revert T3 Code to the stock theme and remove the installed theme file

THEME & WARDROBE OPTIONS (install, build, preview)
  --preset <name>         Full preset: ${Object.keys(THEME_PRESETS).join(', ')}, or "all" (install/build)
  --id <theme-id>         Theme id in T3 Code (default: preset id or t3-busy-clawd)
  --name <label>          Display name in T3 Code Settings (default: preset name or "Busy Clawd")
  --base <theme|file>     Base palette/theme: ${Object.keys(BUILTIN_BASES).join(', ')}, or path to a theme JSON
  --crew <name>           Dress Clawd and his minis with a crew preset (e.g. blueTeam, redTeam, hacked, wizards)
  --hat <name>            Hat override for Clawd (e.g. crown, santa, wizard, headphones, beanie, none)
  --clothes <name>        Clothes override for Clawd (e.g. suit, navySuit, burgundySuit, hoodie, skeleton, none)
  --accessory <name>      Accessory override for Clawd (e.g. shades, mask, badge, glasses, none)
  --fx <name>             Sprite color/glitch FX: ${SPRITE_FX.join(', ')}
  --idle <name>           Idle animation antic (default: default; or stand, coffee, wave, moonwalk, ...)
  --computer <0-4>        Computer style: 0=Laptop, 1=Giant, 2=Big, 3=Small, 4=Behind laptop (default: 0)
  --size <50-200>         Clawd display scale percent (default: 100)
  --position <side>       right | left | center above the composer (default: right)
  --scale <1|2>           Sprite raster precision: 2=half-pixel sharp (default), 1=compact
  --max-minis <1-4>       Max visible helper minis before overflow management kicks in (default: 4)
  --overflow <mode>       How >max-minis subagents are shown: ${MINIS_OVERFLOW_MODES.join(' | ')} (default: swarm)
  --no-minis              Hide helper mini Clawds
  --color-only            Publish pure color theme JSON with zero Clawd sprite CSS (plugin renders Clawd independently)
  --out <path>            Output file or directory path (build / preview)
  --base-dir <path>       Explicit T3 Code data dir (equivalent to T3CODE_HOME)
  --no-activate           Publish theme file into T3 Code without switching active theme

WATCH OPTIONS
  --interval <ms>         Poll interval in ms (default: 450)
  --sleep-after <sec>     Idle seconds before Clawd naps (0 disables, default: 300)
  --no-usage              Disable polling "t3 usage limits"
  --quiet                 Suppress watcher status logs

GUI OPTIONS
  --port <port>           Localhost port for GUI server (default: 4193)
  --no-open               Do not automatically open the browser

EXAMPLES
  t3-busy-clawd install-plugin
  t3-busy-clawd install --preset matrix
  t3-busy-clawd install --preset all
  t3-busy-clawd gui
  t3-busy-clawd launch
  t3-busy-clawd install --crew blueTeam
  t3-busy-clawd install --hat glitchHood --clothes matrixCoat --accessory hackedMask
  t3-busy-clawd build --base ./t3-clawd.json --out ./t3-clawd-with-busy-clawd.json
  t3-busy-clawd sprite new my-cat
  t3-busy-clawd watch --id red-team
`

function parseArgs(argv) {
  const args = []
  const opts = {}
  const boolFlags = new Set(['help', 'no-minis', 'no-usage', 'quiet', 'json', 'no-activate', 'no-open', 'color-only', 'sheet'])
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith('--')) {
      if (token === '-h') opts.help = true
      else args.push(token)
      continue
    }
    const eq = token.indexOf('=')
    if (eq !== -1) {
      opts[token.slice(2, eq)] = token.slice(eq + 1)
    } else {
      const key = token.slice(2)
      if (boolFlags.has(key)) {
        opts[key] = true
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        opts[key] = argv[++i]
      } else {
        opts[key] = true
      }
    }
  }
  return { command: args[0], rest: args.slice(1), opts }
}

function buildOptionsFromCli(opts, presetOverride) {
  const presetName = presetOverride ?? opts.preset
  const presetObj = presetName ? THEME_PRESETS[presetName] : undefined
  return {
    ...(presetName ? { preset: presetName } : {}),
    name: opts.name ?? presetObj?.name ?? (opts.crew ? `Busy Clawd (${opts.crew})` : 'Busy Clawd'),
    ...(opts.base !== undefined ? { base: opts.base } : {}),
    ...(opts.computer !== undefined ? { computer: Number(opts.computer) } : {}),
    size: opts.size !== undefined ? Number(opts.size) : 100,
    position: opts.position ?? 'right',
    scale: opts.scale !== undefined ? Number(opts.scale) : undefined,
    showMinis: !opts['no-minis'],
    ...(opts['max-minis'] !== undefined ? { maxMinis: Number(opts['max-minis']) } : {}),
    ...(opts.overflow !== undefined ? { overflowMode: opts.overflow } : {}),
    ...(opts.idle !== undefined ? { idle: opts.idle } : {}),
    ...(opts.fx !== undefined ? { fx: opts.fx } : {}),
    ...(opts.crew !== undefined ? { crew: opts.crew } : {}),
    ...(opts.hat !== undefined ? { hat: opts.hat } : {}),
    ...(opts.clothes !== undefined ? { clothes: opts.clothes } : {}),
    ...(opts.accessory !== undefined ? { accessory: opts.accessory } : {}),
  }
}

function publishOneTheme({ themeId, theme, stats, baseDir, activate = true }) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const themesDir = join(userdataDir, 'themes')
  mkdirSync(themesDir, { recursive: true })
  const destPath = join(themesDir, `${themeId}.json`)

  const t3Bin = activate ? resolveT3Binary() : null
  if (t3Bin) {
    const staging = join(tmpdir(), `${themeId}-${process.pid}.json`)
    writeFileSync(staging, JSON.stringify(theme, null, 2) + '\n', 'utf8')
    try {
      const cliArgs = ['theme', 'set']
      if (baseDir) cliArgs.push('--base-dir', baseDir)
      cliArgs.push('--id', themeId, staging)
      execFileSync(t3Bin, cliArgs, { stdio: 'inherit' })
    } finally {
      if (existsSync(staging)) unlinkSync(staging)
    }
  } else {
    writeFileSync(destPath, JSON.stringify(theme, null, 2) + '\n', 'utf8')
  }
  console.log(
    stats.colorOnly
      ? `Published pure color theme "${theme.name}" as "${themeId}" (colorOnly=true, css=${stats.cssLength}/${stats.cssLimit} chars, zero Clawd CSS).`
      : `Published "${theme.name}" as "${themeId}" (scale=${stats.scale}x, fx=${stats.fx}, css=${stats.cssLength}/${stats.cssLimit} chars).`,
  )
}

function printWardrobe(asJson) {
  const computers = Array.from({ length: COMPUTERS }, (_, i) => ({
    id: i,
    name: computerAt(i).name,
  }))
  const data = {
    presets: Object.entries(THEME_PRESETS).map(([id, p]) => ({ id, themeId: p.id, name: p.name, base: p.base, crew: p.crew ?? null, fx: p.fx })),
    crews: Object.entries(ALL_CREWS).map(([id, c]) => ({ id, name: c.name, him: c.him })),
    hats: THERE_IS.hat.map(id => ({ id, name: WARDROBE.hat[id].name })),
    clothes: THERE_IS.clothes.map(id => ({ id, name: WARDROBE.clothes[id].name })),
    accessories: THERE_IS.accessory.map(id => ({ id, name: WARDROBE.accessory[id].name })),
    idles: IDLES.map(item => ({ id: item.id, name: item.name })),
    computers,
    fx: SPRITE_FX,
    scenes: SCENE_ROWS.map(s => ({ id: s.id, label: s.label })),
    bases: Object.keys(BUILTIN_BASES),
  }
  if (asJson) {
    console.log(JSON.stringify(data, null, 2))
    return
  }
  console.log(`Theme Presets (${data.presets.length}):`)
  console.log('  ' + data.presets.map(p => `${p.id} ("${p.name}")`).join(', '))
  console.log(`\nCrews (${data.crews.length}):`)
  console.log('  ' + data.crews.map(c => `${c.id} (${c.name})`).join(', '))
  console.log(`\nHats (${data.hats.length}):`)
  console.log('  ' + data.hats.map(x => x.id).join(', '))
  console.log(`\nClothes (${data.clothes.length}):`)
  console.log('  ' + data.clothes.map(x => x.id).join(', '))
  console.log(`\nAccessories (${data.accessories.length}):`)
  console.log('  ' + data.accessories.map(x => x.id).join(', '))
  console.log(`\nIdles (${data.idles.length}):`)
  console.log('  ' + data.idles.map(x => x.id).join(', '))
  console.log(`\nSprite FX (${data.fx.length}):`)
  console.log('  ' + data.fx.join(', '))
  console.log(`\nComputers (${data.computers.length}):`)
  console.log('  ' + data.computers.map(x => `${x.id}=${x.name}`).join(', '))
  console.log(`\nBase Themes:`)
  console.log('  ' + data.bases.join(', ') + ' (or any theme .json path)')
}

async function runSprite([what, id], opts) {
  if (what === 'new') {
    if (!id) throw new Error('Give it a name: t3-busy-clawd sprite new my-cat')
    const dir = createStarter(id, { isSheet: Boolean(opts.sheet), picture: opts.sheet ? starterSheet() : null })
    console.log(`Made ${dir}`)
    console.log(opts.sheet ? 'Change sheet.png in any pixel editor. sprite.json says how it is cut up.' : 'Open sprite.json in a text editor and change the colors or the picture.')
    console.log(`Look at it   : t3-busy-clawd sprite preview ${id}`)
    console.log('Use it       : T3 Code -> Settings -> Busy Clawd, and pick it as an avatar. Saved changes show at once.')
    return
  }
  const { dir, sprites, problems } = loadSprites()
  if (what === 'list') {
    if (opts.json) return console.log(JSON.stringify({ dir, sprites: sprites.map(({ id, name, type, about }) => ({ id, name, type, about })), problems }, null, 2))
    console.log(`Your sprites, in ${dir}:`)
    for (const one of sprites) console.log(`  ${one.id}  ${one.name} (${one.type})${one.about ? ` - ${one.about}` : ''}`)
    for (const one of problems) console.log(`  ${one.id}  has a problem: ${one.message}`)
    if (sprites.length + problems.length === 0) console.log('  None yet. Make one with: t3-busy-clawd sprite new my-cat')
    console.log(`Built in: ${listAvatars().map(one => one.id).join(', ')}`)
    return
  }
  if (what === 'check') {
    const isIt = one => id === undefined || one.id === id
    const [good, bad] = [sprites.filter(isIt), problems.filter(isIt)]
    if (good.length + bad.length === 0) throw new Error(id ? `There is no sprite "${id}" in ${dir}.` : `There are no sprites in ${dir}.`)
    for (const one of good) console.log(`${one.id}: fine`)
    for (const one of bad) console.log(`${one.id}: ${one.message}`)
    if (bad.length > 0) process.exitCode = 1
    return
  }
  if (what === 'preview') {
    const bad = problems.find(one => one.id === id)
    if (bad) throw new Error(`${id}: ${bad.message}`)
    await setCustomAvatars(sprites, async png => decodePng(Buffer.from(png, 'base64')))
    const avatar = listAvatars().find(one => one.id === id)
    if (!avatar) throw new Error(id ? `There is no sprite "${id}". See them all with: t3-busy-clawd sprite list` : 'Say which one: t3-busy-clawd sprite preview my-cat')
    const outPath = resolve(opts.out ?? `${id}-preview.png`)
    writeFileSync(outPath, contactSheet([avatar], { scale: 3 }))
    console.log(`Wrote ${outPath}`)
    return
  }
  throw new Error('Use one of: sprite new <id> [--sheet], sprite check [id], sprite list, sprite preview <id>')
}

export async function runCli(argv = process.argv.slice(2)) {
  const { command, rest, opts } = parseArgs(argv)
  if (!command || command === 'help' || opts.help) {
    console.log(HELP)
    return
  }

  if (command === 'gui' || command === 'settings') {
    const port = opts.port !== undefined ? Number(opts.port) : 4193
    const { url, close } = await startGuiServer({
      port,
      baseDir: opts['base-dir'],
      openBrowser: !opts['no-open'],
    })
    console.log(`Busy Clawd Settings GUI running at ${url}`)
    console.log(`Tip: Open ${url} in your browser or right inside T3 Code's side-panel Browser tab.`)
    console.log('Press Ctrl+C to stop.')
    const shutdown = () => {
      close().finally(() => process.exit(0))
    }
    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
    return
  }

  if (command === 'install-plugin') {
    const res = installPluginHook({ systemBin: opts['t3-bin'] })
    if (opts.json) {
      console.log(JSON.stringify(res, null, 2))
      return
    }
    console.log(`Installed update-proof T3 Code startup hook (app.asar untouched):`)
    console.log(`  Wrapper : ${res.wrapperBin}`)
    if (res.desktopOverride) console.log(`  Desktop : ${res.desktopOverride}`)
    console.log(`  Hook    : ${res.hookScript}`)
    console.log(`Restart T3 Code to load the native Settings -> Busy Clawd tab, ticker, purple hyperspace, and universal FX.`)
    return
  }

  if (command === 'uninstall-plugin') {
    const res = uninstallPluginHook()
    if (opts.json) {
      console.log(JSON.stringify(res, null, 2))
      return
    }
    if (res.removed.length === 0) {
      console.log('No Busy Clawd startup hook files were installed.')
    } else {
      for (const f of res.removed) console.log(`Removed ${f}`)
      console.log('Startup hook cleanly uninstalled. Restart T3 Code to revert.')
    }
    return
  }

  if (command === 'plugin-status') {
    const st = getPluginHookStatus()
    if (opts.json) {
      console.log(JSON.stringify(st, null, 2))
      return
    }
    console.log(`Busy Clawd Electron Plugin Hook: ${st.installed ? 'INSTALLED (update-proof)' : 'NOT INSTALLED'}`)
    console.log(`  Wrapper : ${st.paths.wrapperBin} (${st.wrapperInstalled ? 'active' : 'missing'})`)
    console.log(`  Desktop : ${st.paths.desktopOverride} (${st.desktopInstalled ? 'active' : 'missing'})`)
    console.log(`  Target  : ${st.systemBin || '(not detected)'}`)
    return
  }

  if (command === 'prepare-hotload') {
    const port = opts.port !== undefined ? Number(opts.port) : 4194
    const res = prepareHotloadFrontend({
      ...(opts.asar ? { asarPath: opts.asar } : {}),
      ...(opts.out ? { outDir: resolve(opts.out) } : {}),
      bridgeUrl: opts.bridge || `http://127.0.0.1:${port}`,
    })
    if (opts.json) {
      console.log(JSON.stringify(res, null, 2))
      return
    }
    console.log(`Prepared zero-restart T3 Code Custom Frontend (${res.extractedFiles} files) at:`)
    console.log(`  ${res.outDir}`)
    console.log(`In T3 Code (no restart needed, running agents stay alive):`)
    console.log(`  1. Press Ctrl+K (Command Palette) -> type "Custom frontend" -> "Configure..."`)
    console.log(`  2. Enter folder path: ${res.outDir}`)
    console.log(`  3. Switch back anytime via Command Palette -> "Custom frontend" -> "Restore bundled frontend".`)
    return
  }

  if (command === 'launch') {
    const res = launchT3WithPlugin({ systemBin: opts['t3-bin'] })
    console.log(`Launched T3 Code (pid=${res.pid}) with Busy Clawd plugin hook attached.`)
    return
  }

  if (command === 'sprite') return runSprite(rest, opts)

  if (command === 'wardrobe') {
    printWardrobe(Boolean(opts.json))
    return
  }

  if (command === 'build') {
    if (opts.preset === 'all') {
      const outDir = resolve(opts.out ?? 'themes')
      mkdirSync(outDir, { recursive: true })
      for (const [key, preset] of Object.entries(THEME_PRESETS)) {
        const { theme, stats } = buildTheme(buildOptionsFromCli(opts, key))
        const outPath = join(outDir, `${preset.id}.json`)
        writeFileSync(outPath, JSON.stringify(theme, null, 2) + '\n', 'utf8')
        console.log(
          `Built ${outPath} (scale=${stats.scale}x, fx=${stats.fx}, css=${stats.cssLength}/${stats.cssLimit} chars)`,
        )
      }
      return
    }
    const presetObj = opts.preset ? THEME_PRESETS[opts.preset] : undefined
    const defaultFile = `${opts.id ?? presetObj?.id ?? 't3-busy-clawd'}.json`
    const outPath = resolve(opts.out ?? defaultFile)
    const { theme, stats } = buildTheme(buildOptionsFromCli(opts))
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, JSON.stringify(theme, null, 2) + '\n', 'utf8')
    console.log(
      `Built ${outPath} (scale=${stats.scale}x, fx=${stats.fx}, css=${stats.cssLength}/${stats.cssLimit} chars, sprites=${stats.mainPngBytes}+${stats.minisPngBytes} bytes)`,
    )
    return
  }

  if (command === 'preview') {
    const outPath = resolve(opts.out ?? 't3-busy-clawd-preview.html')
    const buildOpts = buildOptionsFromCli(opts)
    const { mainSheet, minisSheet, stats } = buildTheme(buildOpts)
    const html = renderPreviewHtml({
      mainSheet,
      minisSheet,
      size: buildOpts.size,
      title: `${buildOpts.name} — Preview`,
    })
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, html, 'utf8')
    console.log(`Wrote preview to ${outPath} (scale=${stats.scale}x, fx=${stats.fx}, css=${stats.cssLength} chars)`)
    return
  }

  if (command === 'install') {
    if (opts.preset === 'all') {
      for (const [key, preset] of Object.entries(THEME_PRESETS)) {
        if (opts['color-only'] && key === 'default') continue
        const { theme, stats } = opts['color-only']
          ? buildColorTheme({ preset: key })
          : buildTheme(buildOptionsFromCli(opts, key))
        publishOneTheme({
          themeId: preset.id,
          theme,
          stats,
          baseDir: opts['base-dir'],
          activate: false,
        })
      }
      console.log(
        opts['color-only']
          ? `Installed pure color themes (zero Clawd sprite CSS; Busy Clawd plugin renders independently on every theme).`
          : `Installed all ${Object.keys(THEME_PRESETS).length} themes. Switch anytime in T3 Code -> Settings -> Appearance.`,
      )
      return
    }

    const presetObj = opts.preset ? THEME_PRESETS[opts.preset] : undefined
    const themeId = opts.id ?? presetObj?.id ?? 't3-busy-clawd'
    if (!/^[a-z0-9][a-z0-9-]*$/.test(themeId)) {
      throw new Error(`Invalid --id "${themeId}". Use lowercase letters, digits, and hyphens.`)
    }
    const { theme, stats } = opts['color-only']
      ? buildColorTheme(buildOptionsFromCli(opts))
      : buildTheme(buildOptionsFromCli(opts))
    publishOneTheme({
      themeId,
      theme,
      stats,
      baseDir: opts['base-dir'],
      activate: !opts['no-activate'],
    })
    return
  }

  if (command === 'uninstall') {
    const themeId = opts.id ?? 't3-busy-clawd'
    const userdataDir = resolveT3UserdataDir(opts['base-dir'])
    const destPath = join(userdataDir, 'themes', `${themeId}.json`)
    const t3Bin = resolveT3Binary()
    if (t3Bin) {
      const cliArgs = ['theme', 'clear']
      if (opts['base-dir']) cliArgs.push('--base-dir', opts['base-dir'])
      try {
        execFileSync(t3Bin, cliArgs, { stdio: 'inherit' })
      } catch {}
    }
    if (existsSync(destPath)) {
      unlinkSync(destPath)
      console.log(`Removed ${destPath}`)
    }
    console.log('Restored stock T3 Code theme.')
    return
  }

  if (command === 'subagents') {
    const snap = await readSubagentsSnapshot({ baseDir: opts['base-dir'] })
    const maxMinis = opts['max-minis'] !== undefined ? Number(opts['max-minis']) : MAX_MINIS
    const overflowMode = opts.overflow ?? 'swarm'
    const display = computeSubagentDisplay({ activeCount: snap.activeCount, maxMinis, overflowMode })
    if (opts.json) {
      console.log(JSON.stringify({ ...snap, display }, null, 2))
      return
    }
    if (!snap.available) {
      console.log(snap.reason)
      return
    }
    console.log(
      `Active subagents: ${snap.activeCount} (running=${snap.counts.running}, waiting=${snap.counts.waiting}, queued=${snap.counts.pending})`,
    )
    console.log(
      `On-screen display (${display.overflowMode}, max=${display.cap}): ${display.visibleMinis} mini(s)` +
        (display.badgeText ? ` + overflow badge "${display.badgeText}"` : '') +
        (display.useSwarmScreen ? ' + Swarm Sentinels monitor' : ''),
    )
    for (const group of snap.activeThreads) {
      console.log(`\nThread "${group.title}" (${group.activeCount} active):`)
      const visible = group.subagents.slice(0, display.cap)
      for (const s of visible) {
        const model = s.model ? ` [${s.model}]` : ''
        console.log(`  - [${s.status}] ${s.title}${model}`)
      }
      if (group.subagents.length > display.cap) {
        console.log(`  ... +${group.subagents.length - display.cap} more active subagents (run with --json to inspect all)`)
      }
    }
    return
  }

  if (command === 'watch') {
    await runWatcher({
      themeId: opts.id ?? 't3-busy-clawd',
      baseDir: opts['base-dir'],
      intervalMs: opts.interval !== undefined ? Number(opts.interval) : 450,
      sleepAfterSec: opts['sleep-after'] !== undefined ? Number(opts['sleep-after']) : 300,
      checkUsage: !opts['no-usage'],
      ...(opts['max-minis'] !== undefined ? { maxMinis: Number(opts['max-minis']) } : {}),
      ...(opts.overflow !== undefined ? { overflowMode: opts.overflow } : {}),
      quiet: Boolean(opts.quiet),
    })
    return
  }

  throw new Error(`Unknown command "${command}". Run "t3-busy-clawd --help" for usage.`)
}
