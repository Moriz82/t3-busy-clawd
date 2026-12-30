import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { prepareHotloadFrontend, refreshFrontend, stripFrontend } from '../src/hotload-frontend.mjs'
import { bridgeService, isPrivateOnMac } from '../src/service.mjs'
import { frontendState, runningT3, turnOffFrontend, turnOnFrontend } from '../src/t3-app.mjs'

const CLI = fileURLToPath(new URL('../bin/t3-busy-clawd.mjs', import.meta.url))

let dir
beforeEach(() => { dir = realpathSync.native(mkdtempSync(join(tmpdir(), 't3bc-install-'))) })
afterEach(() => rmSync(dir, { recursive: true, force: true, maxRetries: 5 }))

const read = (...path) => readFileSync(join(dir, ...path), 'utf8')

/** An app.asar with only an interface in it, and one file next to it. */
function writeAsar(path, html) {
  const body = Buffer.from(html)
  const file = { files: { 'index.html': { size: body.length, offset: '0' }, 'big.wasm': { size: 5, unpacked: true } } }
  mkdirSync(join(`${path}.unpacked`, 'apps', 'server', 'dist', 'client'), { recursive: true })
  writeFileSync(join(`${path}.unpacked`, 'apps', 'server', 'dist', 'client', 'big.wasm'), 'large')
  const tree = ['client', 'dist', 'server', 'apps'].reduce((inner, name) => ({ files: { [name]: inner } }), file)
  const json = Buffer.from(JSON.stringify(tree))
  const head = Buffer.alloc(16)
  head.writeUInt32LE(4, 0)
  head.writeUInt32LE(json.length + 8, 4)
  head.writeUInt32LE(json.length + 4, 8)
  head.writeUInt32LE(json.length, 12)
  writeFileSync(path, Buffer.concat([head, json, body]))
}

test('the folder is made again only when T3 Code has changed, and can go back to the plain interface', () => {
  const asarPath = join(dir, 'app.asar')
  const outDir = join(dir, 'frontend')
  writeAsar(asarPath, '<body>one</body>')
  assert.equal(refreshFrontend({ asarPath, outDir }), true)
  assert.match(read('frontend', 'index.html'), /one[^]*4194[^]*t3-renderer-plugin\.js[^]*<\/body>/)
  assert.ok(existsSync(join(outDir, 't3bc', 't3-renderer-plugin.js')))
  assert.equal(read('frontend', 'big.wasm'), 'large')
  assert.equal(refreshFrontend({ asarPath, outDir }), false)

  writeAsar(asarPath, '<body>a new version</body>')
  assert.equal(refreshFrontend({ asarPath, outDir }), true)
  assert.match(read('frontend', 'index.html'), /a new version/)
  assert.deepEqual(readdirSync(dir).sort(), ['app.asar', 'app.asar.unpacked', 'frontend'])

  stripFrontend(outDir)
  assert.equal(read('frontend', 'index.html').replace(/\s/g, ''), '<body>anewversion</body>')
})

test("a folder with someone's files in it is never replaced", () => {
  const asarPath = join(dir, 'app.asar')
  writeAsar(asarPath, '<body></body>')
  mkdirSync(join(dir, 'mine'))
  writeFileSync(join(dir, 'mine', 'notes.txt'), 'keep')
  assert.throws(() => prepareHotloadFrontend({ asarPath, outDir: join(dir, 'mine') }), /other files/)
  assert.equal(read('mine', 'notes.txt'), 'keep')
})

test("the installer changes only its own part of T3 Code's settings", () => {
  const ours = join(dir, 'ours')
  mkdirSync(ours)
  turnOnFrontend(join(dir, 'new'), ours)
  assert.equal(frontendState(join(dir, 'new'), ours), 'on')

  writeFileSync(join(dir, 'desktop-settings.json'), '{"mainWindowMaximized":true}')
  assert.equal(frontendState(dir, ours), 'off')
  turnOnFrontend(dir, ours)
  assert.deepEqual(JSON.parse(read('desktop-settings.json')), { mainWindowMaximized: true, customFrontend: { directory: ours } })
  turnOffFrontend(dir, ours)
  assert.deepEqual(JSON.parse(read('desktop-settings.json')), { mainWindowMaximized: true })

  const theirs = '{"customFrontend":{"server":"http://localhost:5173"}}'
  writeFileSync(join(dir, 'desktop-settings.json'), theirs)
  assert.equal(frontendState(dir, ours), 'other')
  turnOnFrontend(dir, ours)
  turnOffFrontend(dir, ours)
  assert.equal(read('desktop-settings.json'), theirs)
})

test('runningT3 believes the lock only while its process lives', { skip: process.platform === 'win32' }, () => {
  assert.equal(runningT3(dir), null)
  symlinkSync(`my-computer-${process.pid}`, join(dir, 'SingletonLock'))
  assert.equal(runningT3(dir), process.pid)
  rmSync(join(dir, 'SingletonLock'))
  symlinkSync('my-computer-999999999', join(dir, 'SingletonLock'))
  assert.equal(runningT3(dir), null)
})

const filesOf = kind => bridgeService({ kind, home: join(dir, 'home'), userdataDir: '/data/100% mine' }).files

test('each system gets a file that starts the bridge', () => {
  const [[servicePath, service], [pathPath, path]] = filesOf('systemd')
  assert.match(servicePath, /t3-busy-clawd-bridge\.service$/)
  assert.match(service, /^ExecStart="[^"]+" "[^"]+t3-busy-clawd\.mjs" bridge$/m)
  assert.match(pathPath, /t3-busy-clawd-bridge\.path$/)
  assert.match(path, /^PathExists=.*SingletonSocket$/m)
  assert.match(path, /^PathChanged=.*100%% mine.*server-runtime\.json$/m)

  const [[plistPath, plist]] = filesOf('launchd')
  assert.match(plistPath, /LaunchAgents.com\.t3-busy-clawd\.bridge\.plist$/)
  assert.match(plist, /<array><string>[^<]+<\/string><string>[^<]+t3-busy-clawd\.mjs<\/string><string>bridge<\/string><\/array>/)

  const [[, script], [entryPath, entry]] = filesOf('autostart')
  assert.match(script, /' bridge --while '.*start-bridge\.sh'$/m)
  assert.match(entryPath, /autostart.t3-busy-clawd-bridge\.desktop$/)
  assert.match(entry, /^Exec=sh ".*start-bridge\.sh"$/m)

  const [[, windows]] = filesOf('windows')
  assert.match(windows, /shell\.Run\(".*bridge\\" \\"--while.*", 0, true\)/)
  assert.doesNotMatch(windows, /[^\x00-\x7f]/)
})

test('macOS keeps background programs out of some folders', () => {
  assert.equal(isPrivateOnMac('/Users/a/Documents/t3-busy-clawd/bin/x.mjs', '/Users/a'), true)
  assert.equal(isPrivateOnMac('/Volumes/Disk/t3-busy-clawd/bin/x.mjs', '/Users/a'), true)
  assert.equal(isPrivateOnMac('/Users/a/t3-busy-clawd/bin/x.mjs', '/Users/a'), false)
})

test('one command installs everything and one removes it again', { skip: process.platform !== 'linux' }, () => {
  const config = join(dir, 'config')
  const asarPath = join(dir, 'app.asar')
  writeAsar(asarPath, '<body></body>')
  mkdirSync(join(dir, 'bin'))
  writeFileSync(join(dir, 'bin', 'systemctl'), `#!/bin/sh\necho "$@" >> '${join(dir, 'calls')}'\n`, { mode: 0o755 })
  const cli = (...args) =>
    execFileSync(process.execPath, [CLI, ...args], {
      encoding: 'utf8',
      env: { ...process.env, HOME: dir, XDG_CONFIG_HOME: config, T3CODE_HOME: join(dir, 't3'), PATH: `${join(dir, 'bin')}:${process.env.PATH}` },
    })

  assert.match(cli('install-plugin', '--asar', asarPath), /starts together with T3 Code/)
  assert.match(read('calls'), /--user enable --now t3-busy-clawd-bridge\.path/)
  assert.match(read('config', 'systemd', 'user', 't3-busy-clawd-bridge.service'), /^Environment="T3CODE_HOME=/m)
  const { installed, frontend } = JSON.parse(cli('plugin-status', '--json'))
  assert.deepEqual({ installed, frontend }, { installed: true, frontend: 'on' })

  cli('uninstall-plugin')
  assert.match(read('calls'), /--user disable --now t3-busy-clawd-bridge\.path/)
  assert.deepEqual(readdirSync(join(config, 'systemd', 'user')), [])
  assert.deepEqual(readdirSync(join(config, 't3-busy-clawd')), [])
  assert.equal(read('t3', 'userdata', 'desktop-settings.json'), '{}')
})

/** What the open app leaves on the disk, and a way to take it away again. */
function openApp(home) {
  const profile = {
    win32: join(home, 'config', 't3code-v2'),
    darwin: join(home, 'Library', 'Application Support', 't3code-v2'),
  }[process.platform] ?? join(home, 'config', 't3code-v2')
  mkdirSync(profile, { recursive: true })
  if (process.platform === 'win32') {
    writeFileSync(join(profile, 'lockfile'), '')
    return () => rmSync(join(profile, 'lockfile'), { force: true })
  }
  const app = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'])
  symlinkSync(`my-computer-${app.pid}`, join(profile, 'SingletonLock'))
  return () => app.kill()
}

function startBridge(...more) {
  const config = join(dir, 'config')
  mkdirSync(join(config, 't3-busy-clawd'), { recursive: true })
  return spawn(process.execPath, [CLI, 'bridge', '--port', '0', '--base-dir', dir, ...more], {
    env: { ...process.env, HOME: dir, USERPROFILE: dir, APPDATA: config, XDG_CONFIG_HOME: config },
  })
}
const urlOf = async bridge => String((await once(bridge.stdout, 'data'))[0]).match(/http:\S+/)[0]

test('the bridge runs while T3 Code is open, and turns the interface on after it closes', async () => {
  const ours = join(dir, 'config', 't3-busy-clawd')
  const bridge = startBridge()
  let closeApp = () => {}
  try {
    assert.equal((await fetch(`${await urlOf(bridge)}/api/health`)).status, 200)
    writeFileSync(join(ours, 'turn-on'), '')
    closeApp = openApp(dir)
    await new Promise(done => setTimeout(done, 2500))
    assert.equal(bridge.exitCode, null)
    assert.equal(frontendState(join(dir, 'userdata'), join(ours, 'hotload-frontend')), 'off')

    closeApp()
    assert.deepEqual(await once(bridge, 'exit'), [0, null])
    assert.equal(frontendState(join(dir, 'userdata'), join(ours, 'hotload-frontend')), 'on')
    assert.equal(existsSync(join(ours, 'turn-on')), false)
  } finally {
    closeApp()
    bridge.kill()
  }
})

test('the bridge ends when the script that started it is removed', async () => {
  const script = join(dir, 'start-bridge')
  writeFileSync(script, '')
  const bridge = startBridge('--while', script)
  try {
    await urlOf(bridge)
    rmSync(script)
    assert.deepEqual(await once(bridge, 'exit'), [0, null])
  } finally {
    bridge.kill()
  }
})
