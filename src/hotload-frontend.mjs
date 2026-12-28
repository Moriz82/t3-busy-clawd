import { closeSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const ASAR_CANDIDATES = [
  '/opt/t3code-nightly-bin/resources/app.asar',
  '/opt/t3code/resources/app.asar',
  '/usr/lib/t3code/resources/app.asar',
  '/Applications/T3 Code.app/Contents/Resources/app.asar',
  '/Applications/T3 Code (Nightly).app/Contents/Resources/app.asar',
]

export function detectT3AsarPath() {
  for (const p of ASAR_CANDIDATES) {
    if (existsSync(p)) return p
  }
  return null
}

export function getDefaultHotloadDir({ home = homedir() } = {}) {
  const xdg = process.env.XDG_CONFIG_HOME
  const root = xdg ? join(xdg, 't3-busy-clawd') : join(home, '.config', 't3-busy-clawd')
  return join(root, 'hotload-frontend')
}

/**
 * Extract a subtree (e.g., apps/server/dist/client) from an Electron app.asar archive using Node built-ins only.
 */
export function extractAsarSubtree(asarPath, subtreeRel, destDir) {
  const fd = openSync(asarPath, 'r')
  try {
    const hdr = Buffer.alloc(16)
    readSync(fd, hdr, 0, 16, 0)
    const headerPayloadSize = hdr.readUInt32LE(4)
    const jsonLen = hdr.readUInt32LE(12)
    const jsonBuf = Buffer.alloc(jsonLen)
    readSync(fd, jsonBuf, 0, jsonLen, 16)
    const header = JSON.parse(jsonBuf.toString('utf8'))
    const baseOffset = 16 + headerPayloadSize - 8

    let node = header
    for (const seg of subtreeRel.split('/').filter(Boolean)) {
      if (!node.files || !node.files[seg]) {
        throw new Error(`Path "${subtreeRel}" not found inside ${asarPath}`)
      }
      node = node.files[seg]
    }

    let extractedCount = 0
    const walk = (curr, outDir) => {
      if (!curr.files) return
      mkdirSync(outDir, { recursive: true })
      for (const [name, entry] of Object.entries(curr.files)) {
        const target = join(outDir, name)
        if (entry.files) {
          walk(entry, target)
        } else if (entry.size != null && entry.offset != null && !entry.unpacked) {
          const buf = Buffer.alloc(entry.size)
          if (entry.size > 0) {
            readSync(fd, buf, 0, entry.size, baseOffset + Number(entry.offset))
          }
          writeFileSync(target, buf)
          extractedCount++
        }
      }
    }
    walk(node, destDir)
    return extractedCount
  } finally {
    closeSync(fd)
  }
}

/**
 * Stage a zero-restart Custom Frontend directory compatible with T3 Code's built-in
 * "Command Palette -> Custom frontend -> Configure..." action.
 * Never modifies app.asar and never restarts T3 Code or running agents.
 */
export function prepareHotloadFrontend({
  asarPath = detectT3AsarPath(),
  outDir = getDefaultHotloadDir(),
  bridgeUrl = 'http://127.0.0.1:4194',
} = {}) {
  if (!asarPath || !existsSync(asarPath)) {
    throw new Error('Could not locate T3 Code app.asar automatically. Pass --asar <path>.')
  }
  const engineSrc = resolve(__dirname, 'vendor-engine-browser.js')
  const pluginSrc = resolve(__dirname, 't3-renderer-plugin.js')
  if (!existsSync(engineSrc) || !existsSync(pluginSrc)) {
    throw new Error('Browser bundles missing. Run "npm run bundle-engine" first.')
  }

  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const extractedFiles = extractAsarSubtree(asarPath, 'apps/server/dist/client', outDir)
  const indexPath = join(outDir, 'index.html')
  if (!existsSync(indexPath)) {
    throw new Error(`Extracted frontend is missing index.html at ${indexPath}`)
  }

  const t3bcDir = join(outDir, 't3bc')
  mkdirSync(t3bcDir, { recursive: true })
  copyFileSync(engineSrc, join(t3bcDir, 'vendor-engine-browser.js'))
  copyFileSync(pluginSrc, join(t3bcDir, 't3-renderer-plugin.js'))

  const snippet = [
    '<!-- t3-busy-clawd hotload plugin -->',
    `<script>window.__T3BC_BRIDGE_URL__=${JSON.stringify(bridgeUrl)};</script>`,
    '<script defer src="/t3bc/vendor-engine-browser.js"></script>',
    '<script defer src="/t3bc/t3-renderer-plugin.js"></script>',
  ].join('\n    ')

  const origHtml = readFileSync(indexPath, 'utf8')
  const patchedHtml = origHtml.includes('</body>')
    ? origHtml.replace('</body>', `    ${snippet}\n  </body>`)
    : `${origHtml}\n${snippet}\n`
  writeFileSync(indexPath, patchedHtml, 'utf8')

  return {
    ok: true,
    outDir,
    indexPath,
    asarPath,
    bridgeUrl,
    extractedFiles,
  }
}
