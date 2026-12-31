/**
 * Installs the plugin into the real T3 Code app, looks at its window, and removes the plugin again.
 *   node test/real-app.mjs <T3 Code program> <statev2.sqlite with a thread> [folder for pictures]
 * It uses the T3 Code settings of the account it runs in, so it is for test computers. Set T3CODE_HOME to an empty folder.
 */
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDefaultHotloadDir } from '../src/hotload-frontend.mjs'
import { serviceKind } from '../src/service.mjs'
import { frontendState, runningT3 } from '../src/t3-app.mjs'

const [program, database, pictures = 'pictures'] = process.argv.slice(2)
const userdata = join(process.env.T3CODE_HOME, 'userdata')
const ours = getDefaultHotloadDir()
const cli = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../bin/t3-busy-clawd.mjs', import.meta.url)), ...args], { encoding: 'utf8' }).trim()
const sleep = ms => new Promise(done => setTimeout(done, ms))

async function until(what, check, seconds = 60) {
  const start = Date.now()
  for (;;) {
    const answer = await Promise.resolve().then(check).catch(() => null)
    if (answer) {
      console.log(`  ok: ${what} (${((Date.now() - start) / 1000).toFixed(1)} s)`)
      return answer
    }
    if (Date.now() - start > seconds * 1000) throw new Error(`Not in ${seconds} s: ${what}`)
    await sleep(250)
  }
}

const bridgeAnswers = () => fetch('http://127.0.0.1:4194/api/health').then(res => res.ok, () => false)

async function openT3() {
  const app = spawn(program, ['--no-sandbox', '--remote-debugging-port=0'], {
    env: { ...process.env, T3CODE_TELEMETRY_ENABLED: 'false', T3CODE_DISABLE_AUTO_UPDATE: 'true' },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let log = ''
  app.stderr.on('data', chunk => (log += chunk))
  const port = await until('T3 Code opens', () => log.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/)?.[1])
  const call = async (method, params, target) => {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    const url = target ?? targets.find(one => one.type === 'page' && one.url.startsWith('t3code'))?.webSocketDebuggerUrl
    const socket = new WebSocket(url)
    await new Promise((done, failed) => ((socket.onopen = done), (socket.onerror = failed)))
    const answer = new Promise(done => (socket.onmessage = event => done(JSON.parse(event.data))))
    socket.send(JSON.stringify({ id: 1, method, params }))
    const { result } = await Promise.race([answer, sleep(10_000).then(() => ({}))])
    socket.close()
    return result
  }
  const look = async expression => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))?.result?.value
  return {
    look,
    async picture(name) {
      mkdirSync(pictures, { recursive: true })
      const shot = await call('Page.captureScreenshot', { format: 'png' })
      if (shot?.data) writeFileSync(join(pictures, `${name}.png`), Buffer.from(shot.data, 'base64'))
    },
    /** The page keeps a copy of the threads. Without it, T3 Code reads them from the database again. */
    async reload() {
      await call('Storage.clearDataForOrigin', { origin: 't3code://app', storageTypes: 'indexeddb' })
      await call('Page.reload', {})
    },
    async close() {
      const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
      call('Browser.close', {}, webSocketDebuggerUrl).catch(() => {})
      await until('T3 Code closes', () => !runningT3())
    },
  }
}

/** Gives the open thread 5 rows for 4 subagents: one has a second message in its queue. */
function addSubagents(threadId) {
  const db = new DatabaseSync(join(userdata, 'statev2.sqlite'))
  const at = new Date().toISOString()
  const put = (table, row) =>
    db.prepare(`INSERT INTO orchestration_v2_projection_${table} (${Object.keys(row)}) VALUES (${Object.keys(row).fill('?')})`).run(...Object.values(row))
  const runId = `run:${threadId}:1`
  const instance = { providerInstanceId: 'claudeAgent', modelSelection: { instanceId: 'claudeAgent', model: 'claude-opus-5-6' } }
  const run = { id: runId, threadId, ordinal: 1, ...instance, providerThreadId: null, userMessageId: 'm', rootNodeId: null, activeAttemptId: null, status: 'completed', queuePosition: null, requestedAt: at, startedAt: at, completedAt: at, checkpointId: null, contextHandoffId: null }
  put('runs', { run_id: runId, thread_id: threadId, ordinal: 1, provider: 'claudeAgent', provider_instance_id: 'claudeAgent', status: 'completed', requested_at: at, completed_at: at, payload_json: JSON.stringify(run) })
  for (const [n, child] of ['a', 'b', 'c', 'd', 'a'].entries()) {
    const id = `node:test-${n}`
    const itemId = `turn-item:test-${n}`
    const both = { threadId, runId, origin: 'app_owned', driver: 'remote', ...instance, childThreadId: null, remoteChild: { environmentId: 'other-pc', threadId: child, label: 'other-pc' }, prompt: 'x', title: `Helper ${child}`, status: 'running', result: null, startedAt: at, completedAt: null, updatedAt: at }
    put('subagents', { subagent_id: id, thread_id: threadId, run_id: runId, parent_node_id: 'node:test', provider: 'claudeAgent', driver: 'remote', origin: 'app_owned', status: 'running', started_at: at, updated_at: at, payload_json: JSON.stringify({ id, parentNodeId: 'node:test', createdBy: 'agent', providerThreadId: null, nativeTaskRef: null, model: 'claude-opus-5-6', ...both }) })
    put('turn_items', { turn_item_id: itemId, thread_id: threadId, run_id: runId, node_id: id, ordinal: 1_000_010 + n, type: 'subagent', status: 'running', updated_at: at, payload_json: JSON.stringify({ id: itemId, type: 'subagent', subagentId: id, nodeId: id, providerTurnId: null, nativeItemRef: null, parentItemId: null, ordinal: 1_000_010 + n, providerThreadId: null, ...both }) })
  }
  db.close()
}

const PLUGIN = 'Boolean(window.__T3BC_RUNTIME__?.getState().available)'

console.log(`Service: ${serviceKind()}`)
assert.equal(runningT3(), null, 'Close T3 Code first.')
mkdirSync(userdata, { recursive: true })
copyFileSync(database, join(userdata, 'statev2.sqlite'))

console.log('1. Install, then open T3 Code')
console.log(cli('install-plugin'))
assert.equal(frontendState(userdata, ours), 'on')
if (process.platform === 'win32') {
  const entry = execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', 't3-busy-clawd-bridge'], { encoding: 'utf8' })
  assert.match(entry, /wscript\.exe \/\/B \/\/E:JScript "[A-Z]:\\[^"]+\\start-bridge\.js"/)
}
let t3 = await openT3()
process.on('uncaughtException', async error => {
  console.error(error)
  await t3.picture(`${process.platform}-failed`).catch(() => {})
  process.exit(1)
})
await until('the bridge answers', bridgeAnswers)
await until('the plugin is in the window and has its data', () => t3.look(PLUGIN))
const threadId = await until('a thread opens', () => t3.look(`(document.querySelector('[data-sidebar-row]')?.click(), window.__T3BC_RUNTIME__.getState().threadId)`))
await until('Clawd is on the message box', () => t3.look(`Boolean(document.querySelector('.t3bc-live-canvas'))`))
await sleep(1500)
await t3.picture(`${process.platform}-thread`)
console.log('  model:', await t3.look('window.__T3BC_RUNTIME__.getState().model'))

const AGENTS = 'window.__T3BC_RUNTIME__?.getState().activeSubagentCount'
addSubagents(threadId)
await t3.reload()
await until('T3 Code shows 4 subagents on the thread', () => t3.look(`[...document.querySelectorAll('li[data-thread-item] [role="img"]')].some(one => one.textContent === '4')`))
await until('Clawd has the same 4', () => t3.look(`${AGENTS} === 4 && window.__T3BC_RUNTIME__.getState().activeSubagents.length === 4`))
await t3.picture(`${process.platform}-subagents`)
// As for a thread on a linked computer, which the bridge does not know
await t3.look(`{ const real = window.fetch; window.fetch = (url, ...rest) => real(String(url).replace(/(telemetry\\?threadId=).*/, '$1unknown'), ...rest) }`)
await until('without the bridge he reads the 4 from the page', () => t3.look(`${AGENTS} === 4 && window.__T3BC_RUNTIME__.getState().activeSubagents.length === 0`))
await t3.close()

console.log('2. T3 Code has an update')
const madeFrom = join(ours, 't3bc', 'made-from')
writeFileSync(madeFrom, 'an older T3 Code')
t3 = await openT3()
const first = await until('the window is there', () => t3.look('performance.timeOrigin'))
await until('the bridge makes the interface again', () => readFileSync(madeFrom, 'utf8') !== 'an older T3 Code')
await until('the plugin is in the window', () => t3.look(PLUGIN))
console.log('  the window loaded again by itself:', (await t3.look('performance.timeOrigin')) !== first)

console.log('3. Remove it while T3 Code is open')
console.log(cli('uninstall-plugin'))
await until('the window goes back to plain T3 Code', () => t3.look(`!window.__T3BC_PLUGIN_V1__ && document.getElementById('root')?.childElementCount > 0`))
await until('the bridge has stopped', async () => !(await bridgeAnswers()))
await t3.close()

console.log('4. Remove what is left')
cli('uninstall-plugin')
assert.equal(frontendState(userdata, ours), 'off')
assert.equal(existsSync(ours), false)
await sleep(3000)
assert.equal(await bridgeAnswers(), false)
console.log('All good.')
process.exit()
