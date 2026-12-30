import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { prepareHotloadFrontend, refreshFrontend, stripFrontend } from '../src/hotload-frontend.mjs'
import { serviceFiles } from '../src/plugin-install.mjs'
import { frontendState, runningT3, turnOffFrontend, turnOnFrontend } from '../src/t3-app.mjs'

const CLI = fileURLToPath(new URL('../bin/t3-busy-clawd.mjs', import.meta.url))

let dir
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 't3bc-install-')) })
afterEach(() => rmSync(dir, { recursive: true, force: true }))

const read = (...path) => readFileSync(join(dir, ...path), 'utf8')

/** An app.asar with only an interface in it. */
function writeAsar(path, html) {
  const body = Buffer.from(html)
  const file = { files: { 'index.html': { size: body.length, offset: '0' } } }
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
  assert.equal(refreshFrontend({ asarPath, outDir }), false)

  writeAsar(asarPath, '<body>a new version</body>')
  assert.equal(refreshFrontend({ asarPath, outDir }), true)
  assert.match(read('frontend', 'index.html'), /a new version/)
  assert.deepEqual(readdirSync(dir).sort(), ['app.asar', 'frontend'])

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

test('runningT3 believes the lock only while its process lives', () => {
  assert.equal(runningT3(dir), null)
  symlinkSync(`my-computer-${process.pid}`, join(dir, 'SingletonLock'))
  assert.equal(runningT3(dir), process.pid)
  rmSync(join(dir, 'SingletonLock'))
  symlinkSync('my-computer-999999999', join(dir, 'SingletonLock'))
  assert.equal(runningT3(dir), null)
})

test('the service starts the bridge when T3 Code opens', { skip: process.platform !== 'linux' }, () => {
  const [[servicePath, service], [pathPath, path]] = serviceFiles({ home: '/home/a', userdataDir: '/data/100% mine' })
  assert.match(servicePath, /systemd\/user\/t3-busy-clawd-bridge\.service$/)
  assert.match(service, /^ExecStart="[^"]+" "[^"]+bin\/t3-busy-clawd\.mjs" bridge$/m)
  assert.match(pathPath, /t3-busy-clawd-bridge\.path$/)
  assert.match(path, /^PathExists=.*t3code-v2\/SingletonSocket$/m)
  assert.match(path, /^PathChanged=\/data\/100%% mine\/server-runtime\.json$/m)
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

test('the bridge runs while T3 Code is open, and turns the interface on after it closes', { skip: process.platform === 'win32' }, async () => {
  const config = join(dir, 'config')
  mkdirSync(join(config, 't3code-v2'), { recursive: true })
  mkdirSync(join(config, 't3-busy-clawd'))
  writeFileSync(join(config, 't3-busy-clawd', 'turn-on'), '')
  const app = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'])
  const bridge = spawn(process.execPath, [CLI, 'bridge', '--port', '0', '--base-dir', dir], {
    env: { ...process.env, HOME: dir, XDG_CONFIG_HOME: config },
  })
  try {
    const url = String((await once(bridge.stdout, 'data'))[0]).match(/http:\S+/)[0]
    assert.equal((await fetch(`${url}/api/health`)).status, 200)
    symlinkSync(`my-computer-${app.pid}`, join(config, 't3code-v2', 'SingletonLock'))
    await new Promise(done => setTimeout(done, 2500))
    assert.equal(bridge.exitCode, null)
    assert.equal(frontendState(join(dir, 'userdata'), join(config, 't3-busy-clawd', 'hotload-frontend')), 'off')

    app.kill()
    assert.deepEqual(await once(bridge, 'exit'), [0, null])
    assert.equal(frontendState(join(dir, 'userdata'), join(config, 't3-busy-clawd', 'hotload-frontend')), 'on')
    assert.equal(existsSync(join(config, 't3-busy-clawd', 'turn-on')), false)
  } finally {
    app.kill()
    bridge.kill()
  }
})
