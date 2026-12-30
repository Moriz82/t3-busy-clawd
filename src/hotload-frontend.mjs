import { createHash } from 'node:crypto'
import { closeSync, copyFileSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findT3Asar } from './t3-app.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))

export function getDefaultHotloadDir({ home = homedir() } = {}) {
  const xdg = process.env.XDG_CONFIG_HOME
  const root = xdg ? join(xdg, 't3-busy-clawd') : join(home, '.config', 't3-busy-clawd')
  return join(root, 'hotload-frontend')
}

/** Left by the installer when T3 Code was open: its settings can change only after it closes. */
export const turnOnMarker = () => join(getDefaultHotloadDir(), '..', 'turn-on')

export const BRIDGE_PORT = 4194
const BRIDGE_URL = `http://127.0.0.1:${BRIDGE_PORT}`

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
    const walk = (curr, outDir, path) => {
      mkdirSync(outDir, { recursive: true })
      for (const [name, entry] of Object.entries(curr.files)) {
        const target = join(outDir, name)
        const inside = join(path, name)
        if (entry.files) {
          walk(entry, target, inside)
          continue
        }
        // Some large files are not in the archive but next to it.
        if (entry.unpacked) copyFileSync(join(`${asarPath}.unpacked`, inside), target)
        else {
          const buf = Buffer.alloc(entry.size)
          if (entry.size > 0) readSync(fd, buf, 0, entry.size, baseOffset + Number(entry.offset))
          writeFileSync(target, buf)
        }
        extractedCount++
      }
    }
    walk(node, destDir, subtreeRel)
    return extractedCount
  } finally {
    closeSync(fd)
  }
}

const ENGINE = resolve(__dirname, 'vendor-engine-browser.js')
const PLUGIN = resolve(__dirname, 't3-renderer-plugin.js')
const OPENING = '<!-- t3-busy-clawd -->'
const CLOSING = '<!-- /t3-busy-clawd -->'

/** What a folder was made from. When this changes, the folder is out of date. */
function fingerprint(asarPath, bridgeUrl) {
  const { mtimeMs, size } = statSync(asarPath)
  const hash = createHash('sha256').update(JSON.stringify([mtimeMs, size, bridgeUrl]))
  return hash.update(readFileSync(ENGINE)).update(readFileSync(PLUGIN)).digest('hex')
}

function swapFolder(next, dir, old) {
  try {
    if (existsSync(dir)) renameSync(dir, old)
  } catch {
    // Windows can refuse this while T3 Code shows the folder. Then the new files go over the old ones, the page itself last.
    cpSync(next, dir, { recursive: true, filter: path => path !== join(next, 'index.html') })
    copyFileSync(join(next, 'index.html'), join(dir, 'index.html'))
    rmSync(next, REMOVE)
    return
  }
  renameSync(next, dir)
  rmSync(old, REMOVE)
}

const REMOVE = { recursive: true, force: true, maxRetries: 5 }
const isOurs = dir => existsSync(join(dir, 't3bc')) || readdirSync(dir).length === 0

/**
 * Make the folder for T3 Code's own "Custom frontend" function: a copy of its interface with our scripts in it.
 * T3 Code's files stay as they are. An open T3 Code that shows this folder loads the new one by itself.
 */
export function prepareHotloadFrontend({
  asarPath = findT3Asar(),
  outDir = getDefaultHotloadDir(),
  bridgeUrl = BRIDGE_URL,
} = {}) {
  if (!asarPath || !existsSync(asarPath)) {
    throw new Error('T3 Code was not found. Open it and try again, or add --asar and the path to its app.asar.')
  }
  if (existsSync(outDir) && !isOurs(outDir)) throw new Error(`${outDir} has other files in it. Use an empty folder.`)

  // Built next to it and then swapped, so that T3 Code never sees half a folder.
  const next = `${outDir}.new`
  const old = `${outDir}.old`
  rmSync(next, REMOVE)
  rmSync(old, REMOVE)
  const extractedFiles = extractAsarSubtree(asarPath, 'apps/server/dist/client', next)

  mkdirSync(join(next, 't3bc'))
  copyFileSync(ENGINE, join(next, 't3bc', 'vendor-engine-browser.js'))
  copyFileSync(PLUGIN, join(next, 't3bc', 't3-renderer-plugin.js'))
  writeFileSync(join(next, 't3bc', 'made-from'), fingerprint(asarPath, bridgeUrl))

  const indexPath = join(next, 'index.html')
  const snippet = [
    OPENING,
    `<script>window.__T3BC_BRIDGE_URL__=${JSON.stringify(bridgeUrl)};</script>`,
    '<script defer src="/t3bc/vendor-engine-browser.js"></script>',
    '<script defer src="/t3bc/t3-renderer-plugin.js"></script>',
    CLOSING,
  ].join('\n')
  const html = readFileSync(indexPath, 'utf8')
  if (!html.includes('</body>')) throw new Error("This version of T3 Code has an interface that the plugin does not know.")
  writeFileSync(indexPath, html.replace('</body>', () => `${snippet}\n</body>`))

  swapFolder(next, outDir, old)
  return { ok: true, outDir, indexPath: join(outDir, 'index.html'), asarPath, bridgeUrl, extractedFiles }
}

/** Make the folder again if T3 Code or the plugin has changed since. */
export function refreshFrontend({ asarPath = findT3Asar(), outDir = getDefaultHotloadDir(), bridgeUrl = BRIDGE_URL } = {}) {
  const madeFrom = join(outDir, 't3bc', 'made-from')
  if (asarPath && existsSync(madeFrom) && readFileSync(madeFrom, 'utf8') === fingerprint(asarPath, bridgeUrl)) return false
  prepareHotloadFrontend({ asarPath, outDir, bridgeUrl })
  return true
}

/** Take our scripts out of the folder. An open T3 Code then loads its plain interface. */
export function stripFrontend(outDir = getDefaultHotloadDir()) {
  const indexPath = join(outDir, 'index.html')
  const [before, rest] = readFileSync(indexPath, 'utf8').split(OPENING)
  if (rest) writeFileSync(indexPath, before + rest.split(CLOSING)[1])
}
