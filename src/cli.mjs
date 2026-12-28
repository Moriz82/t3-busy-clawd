import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { BUILTIN_BASES } from './palettes.mjs'
import { renderPreviewHtml } from './preview.mjs'
import { SCENE_ROWS } from './sprites.mjs'
import { buildTheme } from './theme.mjs'
import { CREWS, COMPUTERS, IDLES, THERE_IS, WARDROBE, computerAt } from './vendor-engine.mjs'
import { resolveT3Binary, resolveT3UserdataDir, runWatcher } from './watch.mjs'

const HELP = `t3-busy-clawd — Busy Clawd for T3 Code (native theme + wardrobe builder + optional live watcher)

USAGE
  t3-busy-clawd <command> [options]

COMMANDS
  install     Build and install t3-busy-clawd as an active T3 Code theme
  build       Generate a standalone T3 Code theme JSON file
  wardrobe    List all available hats, clothes, accessories, crews, idles, and computers
  preview     Generate a self-contained HTML preview page
  watch       Run optional live companion watcher (reads local statev2.sqlite for exact tool,
              subagent count, turn-complete celebration, idle sleep, and usage-limit sleep)
  uninstall   Revert T3 Code to the stock theme and remove the installed theme file

THEME & WARDROBE OPTIONS (install, build, preview)
  --id <theme-id>         Theme id in T3 Code (default: t3-busy-clawd)
  --name <label>          Display name in T3 Code Settings (default: "Busy Clawd")
  --base <theme|file>     Base palette/theme: ${Object.keys(BUILTIN_BASES).join(', ')}, or path to a theme JSON (default: t3-code)
  --crew <name>           Dress Clawd and his minis with a crew preset (e.g. wizards, pirates, court)
  --hat <name>            Hat override for Clawd (e.g. crown, santa, wizard, chef, none)
  --clothes <name>        Clothes override for Clawd (e.g. suit, hoodie, tuxedo, cape, none)
  --accessory <name>      Accessory override for Clawd (e.g. shades, monocleGlass, scarf, none)
  --idle <name>           Idle animation antic (default: default; or stand, coffee, wave, moonwalk, ...)
  --computer <0-4>        Computer style: 0=Laptop, 1=Giant, 2=Big, 3=Small, 4=Behind laptop (default: 0)
  --size <50-200>         Clawd display scale percent (default: 100)
  --position <side>       right | left | center above the composer (default: right)
  --scale <1|2>           Sprite raster precision: 2=half-pixel sharp (default), 1=compact
  --no-minis              Hide helper mini Clawds
  --out <path>            Output file path (build / preview)
  --base-dir <path>       Explicit T3 Code data dir (equivalent to T3CODE_HOME)

WATCH OPTIONS
  --interval <ms>         Poll interval in ms (default: 450)
  --sleep-after <sec>     Idle seconds before Clawd naps (0 disables, default: 300)
  --no-usage              Disable polling "t3 usage limits"
  --quiet                 Suppress watcher status logs

EXAMPLES
  t3-busy-clawd install
  t3-busy-clawd install --crew wizards --size 110
  t3-busy-clawd install --hat crown --clothes tuxedo --accessory monocleGlass --base grove
  t3-busy-clawd build --base ./t3-clawd.json --out ./t3-clawd-with-busy-clawd.json
  t3-busy-clawd watch
`

function parseArgs(argv) {
  const args = []
  const opts = {}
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
      if (key === 'help' || key === 'no-minis' || key === 'no-usage' || key === 'quiet' || key === 'json') {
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

function buildOptionsFromCli(opts) {
  return {
    name: opts.name ?? (opts.crew ? `Busy Clawd (${opts.crew})` : 'Busy Clawd'),
    base: opts.base ?? 't3-code',
    computer: opts.computer !== undefined ? Number(opts.computer) : 0,
    size: opts.size !== undefined ? Number(opts.size) : 100,
    position: opts.position ?? 'right',
    scale: opts.scale !== undefined ? Number(opts.scale) : undefined,
    showMinis: !opts['no-minis'],
    idle: opts.idle ?? 'default',
    crew: opts.crew,
    hat: opts.hat,
    clothes: opts.clothes,
    accessory: opts.accessory,
  }
}

function printWardrobe(asJson) {
  const computers = Array.from({ length: COMPUTERS }, (_, i) => ({
    id: i,
    name: computerAt(i).name,
  }))
  const data = {
    crews: Object.entries(CREWS).map(([id, c]) => ({ id, name: c.name, him: c.him })),
    hats: THERE_IS.hat.map(id => ({ id, name: WARDROBE.hat[id].name })),
    clothes: THERE_IS.clothes.map(id => ({ id, name: WARDROBE.clothes[id].name })),
    accessories: THERE_IS.accessory.map(id => ({ id, name: WARDROBE.accessory[id].name })),
    idles: IDLES.map(item => ({ id: item.id, name: item.name })),
    computers,
    scenes: SCENE_ROWS.map(s => ({ id: s.id, label: s.label })),
    bases: Object.keys(BUILTIN_BASES),
  }
  if (asJson) {
    console.log(JSON.stringify(data, null, 2))
    return
  }
  console.log(`Crews (${data.crews.length}):`)
  console.log('  ' + data.crews.map(c => `${c.id} (${c.name})`).join(', '))
  console.log(`\nHats (${data.hats.length}):`)
  console.log('  ' + data.hats.map(x => x.id).join(', '))
  console.log(`\nClothes (${data.clothes.length}):`)
  console.log('  ' + data.clothes.map(x => x.id).join(', '))
  console.log(`\nAccessories (${data.accessories.length}):`)
  console.log('  ' + data.accessories.map(x => x.id).join(', '))
  console.log(`\nIdles (${data.idles.length}):`)
  console.log('  ' + data.idles.map(x => x.id).join(', '))
  console.log(`\nComputers (${data.computers.length}):`)
  console.log('  ' + data.computers.map(x => `${x.id}=${x.name}`).join(', '))
  console.log(`\nBase Themes:`)
  console.log('  ' + data.bases.join(', ') + ' (or any theme .json path)')
}

export async function runCli(argv = process.argv.slice(2)) {
  const { command, opts } = parseArgs(argv)
  if (!command || command === 'help' || opts.help) {
    console.log(HELP)
    return
  }

  if (command === 'wardrobe') {
    printWardrobe(Boolean(opts.json))
    return
  }

  if (command === 'build') {
    const outPath = resolve(opts.out ?? 't3-busy-clawd.json')
    const { theme, stats } = buildTheme(buildOptionsFromCli(opts))
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, JSON.stringify(theme, null, 2) + '\n', 'utf8')
    console.log(
      `Built ${outPath} (scale=${stats.scale}x, css=${stats.cssLength}/${stats.cssLimit} chars, sprites=${stats.mainPngBytes}+${stats.minisPngBytes} bytes)`,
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
    console.log(`Wrote preview to ${outPath} (scale=${stats.scale}x, css=${stats.cssLength} chars)`)
    return
  }

  if (command === 'install') {
    const themeId = opts.id ?? 't3-busy-clawd'
    if (!/^[a-z0-9][a-z0-9-]*$/.test(themeId)) {
      throw new Error(`Invalid --id "${themeId}". Use lowercase letters, digits, and hyphens.`)
    }
    const { theme, stats } = buildTheme(buildOptionsFromCli(opts))
    const t3Bin = resolveT3Binary()
    if (t3Bin) {
      const staging = join(tmpdir(), `${themeId}-${process.pid}.json`)
      writeFileSync(staging, JSON.stringify(theme, null, 2) + '\n', 'utf8')
      try {
        const cliArgs = ['theme', 'set']
        if (opts['base-dir']) cliArgs.push('--base-dir', opts['base-dir'])
        cliArgs.push('--id', themeId, staging)
        execFileSync(t3Bin, cliArgs, { stdio: 'inherit' })
      } finally {
        if (existsSync(staging)) unlinkSync(staging)
      }
    } else {
      const userdataDir = resolveT3UserdataDir(opts['base-dir'])
      const themesDir = join(userdataDir, 'themes')
      mkdirSync(themesDir, { recursive: true })
      const destPath = join(themesDir, `${themeId}.json`)
      writeFileSync(destPath, JSON.stringify(theme, null, 2) + '\n', 'utf8')
      console.log(`Wrote theme file to ${destPath}`)
      console.log(`Could not find the "t3" CLI in PATH. Open T3 Code -> Settings -> Appearance -> pick "${theme.name}".`)
    }
    console.log(
      `Installed "${theme.name}" as "${themeId}" (scale=${stats.scale}x, css=${stats.cssLength}/${stats.cssLimit} chars).`,
    )
    return
  }

  if (command === 'uninstall') {
    const themeId = opts.id ?? 't3-busy-clawd'
    const userdataDir = resolveT3UserdataDir(opts['base-dir'])
    const destPath = join(userdataDir, 'themes', `${themeId}.json`)
    const t3Bin = resolveT3Binary()
    if (t3Bin) {
      const cliArgs = ['theme', 'set']
      if (opts['base-dir']) cliArgs.push('--base-dir', opts['base-dir'])
      cliArgs.push('t3-code')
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

  if (command === 'watch') {
    await runWatcher({
      themeId: opts.id ?? 't3-busy-clawd',
      baseDir: opts['base-dir'],
      intervalMs: opts.interval !== undefined ? Number(opts.interval) : 450,
      sleepAfterSec: opts['sleep-after'] !== undefined ? Number(opts['sleep-after']) : 300,
      checkUsage: !opts['no-usage'],
      quiet: Boolean(opts.quiet),
    })
    return
  }

  throw new Error(`Unknown command "${command}". Run "t3-busy-clawd --help" for usage.`)
}
