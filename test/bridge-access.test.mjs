import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { startGuiServer } from '../src/gui.mjs'

const STRANGERS = ['https://evil.example', 'null', 'http://localhost.evil.example', 'http://127.0.0.1.evil.example', 't3code://app.evil', 't3code-evil://app', 'https://t3code']
const FRIENDS = ['t3code://app', 't3code-dev://app', 'http://localhost:5173', 'http://127.0.0.1:4193']

let gui, root, xdg
before(async () => {
  xdg = process.env.XDG_CONFIG_HOME
  root = mkdtempSync(join(tmpdir(), 't3bc-access-'))
  process.env.XDG_CONFIG_HOME = root
  gui = await startGuiServer({ port: 0 })
})
after(async () => {
  await gui.close()
  if (xdg === undefined) delete process.env.XDG_CONFIG_HOME
  else process.env.XDG_CONFIG_HOME = xdg
  rmSync(root, { recursive: true, force: true })
})

/** node:http, because fetch does not let a test set Host. */
const ask = (method, path, headers = {}, body) =>
  new Promise((resolve, reject) => {
    const req = request(gui.url + path, { method, headers: { Connection: 'close', ...headers } }, res => {
      res.resume()
      res.on('end', () => resolve({ status: res.statusCode, allowed: res.headers['access-control-allow-origin'] }))
    })
    req.on('error', reject)
    req.end(body)
  })

// '/api/nothing' has no route: a 403 there shows that the check comes before every route, also those added later.
test('websites can neither read from the bridge nor change anything', async () => {
  for (const Origin of STRANGERS) {
    for (const [method, path] of [['POST', '/api/config'], ['GET', '/api/config'], ['GET', '/api/health'], ['OPTIONS', '/api/config'], ['POST', '/api/nothing']]) {
      assert.deepEqual(await ask(method, path, { Origin }, method === 'POST' ? '{}' : undefined), { status: 403, allowed: undefined }, `${method} ${path} ${Origin}`)
    }
  }
})

test('T3 Code and pages on this computer can use the bridge', async () => {
  for (const Origin of FRIENDS) {
    assert.deepEqual(await ask('OPTIONS', '/api/config', { Origin }), { status: 204, allowed: Origin })
    assert.deepEqual(await ask('GET', '/api/config', { Origin }), { status: 200, allowed: Origin })
    assert.deepEqual(await ask('POST', '/api/config', { Origin }, '{}'), { status: 200, allowed: Origin })
  }
  assert.equal((await ask('GET', '/api/config')).status, 200)
})

test('a website that points its own name at this computer is turned away', async () => {
  for (const Host of ['evil.example', 'evil.example:4193', '127.0.0.1.evil.example']) {
    assert.equal((await ask('GET', '/api/config', { Host })).status, 403, Host)
  }
  assert.equal((await ask('GET', '/api/config', { Host: 'localhost:4193' })).status, 200)
})

test('T3 Code, which sends no Origin, may read the answers', async () => {
  assert.deepEqual(await ask('OPTIONS', '/api/config'), { status: 204, allowed: '*' })
  assert.deepEqual(await ask('GET', '/api/telemetry?threadId=x'), { status: 200, allowed: '*' })
  assert.deepEqual(await ask('POST', '/api/config', {}, '{}'), { status: 200, allowed: '*' })
})
