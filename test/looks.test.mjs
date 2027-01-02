import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { castFrame } from '../src/avatars/index.js'
import { understand } from '../src/avatars/choose.js'
import { facesFor, MOOD_IDS } from '../src/avatars/faces.js'
import { ACTIONS } from '../src/activity.mjs'
import { leadParts } from '../src/renderer/actions.js'
import { classifyItem } from '../src/classify.mjs'
import { normalizeConfig } from '../src/config.mjs'
import { startGuiServer } from '../src/gui.mjs'
import { answerMcp, createLookbook, LOOK_TOOL } from '../src/lookbook.mjs'
import * as engine from '../src/vendor-engine.mjs'

const helperAs = (name, look, { avatar = 'opus', action = 'edit', mood } = {}) => {
  const helper = { id: 2, place: 0, age: 40, isBlinking: false, wears: {} }
  return JSON.stringify(
    castFrame(engine, ['idle', 0, 0, undefined, { helpers: [helper], room: 1 }, engine.HEIGHT], {
      lead: 'clawd', minis: [avatar], miniActions: [action], selves: { minis: [{ name, look }] }, faces: { minis: [{ seed: 7, t: 40, mood }] },
    }),
  )
}

test('agents of one model all look different, and each of them always the same', () => {
  for (const avatar of ['opus', 'sonnet', 'haiku', 'clawd', 'codex']) {
    const names = Array.from({ length: 40 }, (_, i) => `agent-${i}`)
    const drawn = names.map(name => helperAs(name, undefined, { avatar }))
    assert.ok(new Set(drawn).size >= 38, `${avatar}: ${new Set(drawn).size} of 40`)
    assert.deepEqual(names.map(name => helperAs(name, undefined, { avatar })), drawn)
  }
})

test('what an agent picked is what it gets, and the rest stays as it was', () => {
  const look = { hair: 'mohawk', hairColor: 'pink', clothes: 'hoodie', clothesColor: 'green', hat: null, accessory: null }
  assert.equal(helperAs('a', { ...look }), helperAs('a', look))
  assert.notEqual(helperAs('a', look), helperAs('a'))
  assert.notEqual(helperAs('a', { ...look, clothesColor: 'teal' }), helperAs('a', look))
  assert.notEqual(helperAs('a', look, { mood: 'sad' }), helperAs('a', look, { mood: 'happy' }))
  // A name nobody knows, such as one from an older version, changes nothing.
  assert.equal(helperAs('a', { clothes: 'nothing-like-it', hat: null }).includes('undefined'), false)
})

test('someone with an eyepatch has one eye, and a face of the same size as anyone', () => {
  const drawn = (accessory, mood) => leadParts(engine, { pose: { action: 'idle', t: 30, screen: null }, avatar: 'opus', self: { name: 'a', look: { hair: null, clothes: null, hat: null, accessory } }, face: { seed: 7, t: 30, mood } })
  const has = (parts, one) => parts.some(part => part.every((value, i) => value === one[i]))
  // Glasses keep his eyes in the same place as a patch does. All that differs between two moods is his face.
  for (const mood of ['angry', 'sad', 'tired', 'surprised']) {
    const faceWith = accessory => drawn(accessory, mood).filter(part => !has(drawn(accessory, 'plain'), part))
    const right = faceWith('glasses').filter(([x]) => x >= 39)
    assert.ok(right.length > 0, mood)
    assert.deepEqual(faceWith('patch').filter(([x]) => x >= 39), right, mood)
    assert.deepEqual(faceWith('patch').filter(([x]) => x < 32), [], mood)
  }
})

test('every action has a face', () => {
  // After a refusal he is evil, and that has its own.
  for (const action of Object.keys(ACTIONS).filter(action => action !== 'refused')) assert.ok(facesFor(action).length > 0, action)
})

test('the config takes the new options and keeps its old defaults', () => {
  assert.equal(normalizeConfig({}).subagents.outfitMode, 'squad')
  assert.equal(normalizeConfig({}).effects.faces, true)
  assert.equal(normalizeConfig({ subagents: { outfitMode: 'own' } }).subagents.outfitMode, 'own')
  assert.equal(normalizeConfig({ effects: { faces: false } }).effects.faces, false)
})

test('agents may say what they want in their own words', () => {
  const wishes = [
    [{ hair: 'pink mohawk' }, { hair: 'mohawk', hairColor: 'pink' }],
    [{ hair: 'Messy brown hair' }, { hair: 'bedhead', hairColor: 'brown' }],
    [{ hair: 'purple twin tails' }, { hair: 'pigtails', hairColor: 'purple' }],
    [{ hair: 'bald' }, { hair: null }],
    [{ hair: 'blue' }, { hairColor: 'blue' }],
    [{ clothes: 'navy suit' }, { clothes: 'navySuit', clothesColor: 'navy' }],
    [{ clothes: 'green hoodie' }, { clothes: 'hoodie', clothesColor: 'green' }],
    [{ clothes: 'lab coat' }, { clothes: 'lab' }],
    [{ clothes: 'brown trench coat' }, { clothes: 'raincoat', clothesColor: 'brown' }],
    [{ hair: 'slicked-back violet with a white streak' }, { hair: 'quiff', hairColor: 'purple' }],
    [{ extra: 'top hat, moustache' }, { hat: 'top', accessory: 'moustache' }],
    [{ extra: 'bow tie' }, { accessory: 'bowTie' }],
    [{ extra: 'no hat, round glasses' }, { hat: null, accessory: 'glasses' }],
    [{ extra: 'none' }, { hat: null, accessory: null }],
    [{ face: 'a bit confused' }, { mood: 'confused' }],
    [{ face: 'auto' }, { mood: null }],
    // Too little to go by, or nothing that is there.
    [{ clothes: 'jacket', extra: 'hat', hair: 'zzz' }, {}],
    [{}, {}],
  ]
  for (const [wish, look] of wishes) assert.deepEqual(understand(wish), look, JSON.stringify(wish))
  const { mood } = understand({ face: 'constructor toString' })
  assert.ok(mood === null || MOOD_IDS.includes(mood))
})

const inTemp = async run => {
  const root = mkdtempSync(join(tmpdir(), 't3bc-looks-'))
  const before = process.env.XDG_CONFIG_HOME
  process.env.XDG_CONFIG_HOME = root
  mkdirSync(join(root, 'userdata'))
  const db = new DatabaseSync(join(root, 'userdata/statev2.sqlite'))
  db.exec(`CREATE TABLE orchestration_v2_projection_turn_items (turn_item_id TEXT PRIMARY KEY, thread_id TEXT, type TEXT, updated_at TEXT, payload_json TEXT)`)
  const add = (id, threadId, toolName, input, agoMs = 0) =>
    db.prepare(`INSERT INTO orchestration_v2_projection_turn_items VALUES (?, ?, 'dynamic_tool', ?, ?)`).run(id, threadId, new Date(Date.now() - agoMs).toISOString(), JSON.stringify({ toolName, input }))
  try {
    await run({ root, add })
  } finally {
    db.close()
    if (before === undefined) delete process.env.XDG_CONFIG_HOME
    else process.env.XDG_CONFIG_HOME = before
    rmSync(root, { recursive: true, force: true })
  }
}
const until = async isDone => {
  for (let i = 0; i < 100 && !isDone(); i++) await new Promise(done => setTimeout(done, 20))
  assert.ok(isDone())
}
const call = (input, toolUseId) => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: LOOK_TOOL.name, arguments: input, ...(toolUseId && { _meta: { 'claudecode/toolUseId': toolUseId } }) } })

test('a call is traced to the thread that made it, even when that is written down later', () =>
  inTemp(async ({ root, add }) => {
    const book = createLookbook({ baseDir: root, lookups: [5, 40, 120, 300, 1500] })
    add('turn-item:provider:claudeAgent:native-item:toolu_1', 'one', 'mcp__clawd__clawd_look', { hair: 'pink mohawk' })
    add('other', 'two', 'clawd.clawd_look', { hair: 'bald', face: 'sad' })
    book.answer(call({ hair: 'pink mohawk' }, 'toolu_1'))
    book.answer(call({ hair: 'bald', face: 'sad' }))
    book.answer(call({ clothes: 'green hoodie' }))
    await until(() => book.of('one').look && book.of('two').look)
    assert.deepEqual(book.of('one'), { look: { hair: 'mohawk', hairColor: 'pink' }, mood: null })
    assert.equal(book.of('two').mood, 'sad')
    add('late', 'three', 'mcp__clawd__clawd_look', { clothes: 'green hoodie' })
    await until(() => book.of('three').look)
    assert.deepEqual(book.of('nobody'), { look: null, mood: null })
    assert.deepEqual(book.of(null), { look: null, mood: null })
    book.close()
    // It is still there after a restart, and the moods are not.
    const next = createLookbook({ baseDir: root })
    assert.deepEqual(next.of('two'), { look: { hair: null }, mood: null })
  }))

test('a call is never taken for one of another thread with the same words', () =>
  inTemp(async ({ root, add }) => {
    const book = createLookbook({ baseDir: root, lookups: [5, 60, 150, 600, 1500] })
    const input = { hair: 'bald', face: 'sad' }
    add('turn-item:provider:claudeAgent:native-item:toolu_other', 'other', 'clawd_look', input)
    add('before', 'earlier', 'clawd_look', { clothes: 'lab coat' }, 10 * 60_000)
    book.answer(call(input, 'toolu_mine'))
    book.answer(call({ clothes: 'lab coat' }))
    await new Promise(done => setTimeout(done, 30))
    add('turn-item:provider:claudeAgent:native-item:toolu_mine', 'mine', 'clawd_look', input)
    await until(() => book.of('mine').look)
    await new Promise(done => setTimeout(done, 200))
    assert.deepEqual([book.of('other'), book.of('earlier')], Array(2).fill({ look: null, mood: null }))
    book.close()
  }))

test('a file with looks that cannot be read or written does no harm', () =>
  inTemp(async ({ root }) => {
    const path = join(root, 'looks.json')
    for (const saved of ['null', '[]', '5', '{"t":null,"u":"x"}', '{']) {
      writeFileSync(path, saved)
      const book = createLookbook({ baseDir: root, path })
      assert.deepEqual([book.of('t'), book.of('u')], Array(2).fill({ look: null, mood: null }), saved)
      book.put('t', { hair: 'bob' })
      assert.equal(createLookbook({ path }).of('t').look.hair, 'bob')
    }
    const folder = join(root, 'folder')
    mkdirSync(join(folder, 'looks.json', 'x'), { recursive: true })
    const book = createLookbook({ baseDir: root, path: join(folder, 'looks.json') })
    book.put('t', { hair: 'bob' })
    assert.equal(book.of('t').look.hair, 'bob')
  }))

test('two agents that ask for the same are not mixed up', () =>
  inTemp(async ({ root, add }) => {
    const book = createLookbook({ baseDir: root, lookups: [5, 40, 120, 600, 1500] })
    add('a', 'one', 'clawd_look', { hair: 'bald' })
    add('b', 'two', 'clawd_look', { hair: 'bald' })
    book.answer(call({ hair: 'bald' }))
    book.answer(call({ hair: 'bald' }))
    await until(() => book.of('one').look && book.of('two').look)
    book.close()
  }))

test('a look is picked once, and a mood changes whenever they like and wears off', () =>
  inTemp(async ({ root }) => {
    const book = createLookbook({ baseDir: root })
    book.put('t', { hair: 'bob', hairColor: 'teal', mood: 'happy' }, 0)
    book.put('t', { hair: 'mohawk', clothes: 'lab', mood: 'tired' }, 1000)
    assert.deepEqual(book.of('t', 1000), { look: { hair: 'bob', hairColor: 'teal', clothes: 'lab' }, mood: 'tired' })
    assert.equal(book.of('t', 10 * 60_000).mood, null)
    book.put('t', { mood: 'sad' }, 0)
    book.put('t', { mood: null }, 1)
    assert.equal(book.of('t', 2).mood, null)
    const snap = book.dress({ threadId: 't', activeSubagents: [{ agentKey: 'x' }, { childThreadId: 't', agentKey: 'y' }] })
    assert.equal(snap.look.hair, 'bob')
    assert.deepEqual(snap.activeSubagents.map(agent => agent.look?.hair), [undefined, 'bob'])
  }))

test('agents that all ask for the same do not end up the same', () =>
  inTemp(async ({ root }) => {
    const book = createLookbook({ baseDir: root })
    const look = { hair: 'curls', hairColor: 'teal', clothes: 'breton', clothesColor: 'blonde', hat: null, accessory: 'glasses' }
    for (const id of ['a', 'b', 'c']) book.put(id, look)
    for (const id of ['d', 'e']) book.put(id, { hair: id === 'd' ? 'bob' : 'bun', hairColor: 'teal' })
    assert.deepEqual(book.of('a').look, look)
    assert.deepEqual(book.of('b').look, { hair: 'curls', clothes: 'breton', hat: null, accessory: 'glasses' })
    assert.deepEqual(book.of('c').look, { hat: null })
    assert.deepEqual([book.of('d').look, book.of('e').look], [{ hair: 'bob', hairColor: 'teal' }, { hair: 'bun' }])
    book.put('a', look)
    assert.deepEqual(book.of('a').look, look)
  }))

test('the tool costs an agent little, and says so', () => {
  assert.ok(JSON.stringify({ ...LOOK_TOOL, _meta: undefined, annotations: undefined }).length < 750)
  assert.deepEqual(LOOK_TOOL._meta, { 'anthropic/alwaysLoad': true })
  const asked = []
  const onLook = (...wish) => asked.push(wish)
  assert.equal(answerMcp({ jsonrpc: '2.0', method: 'notifications/initialized' }, onLook), null)
  assert.equal(answerMcp({ id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } }, onLook).result.protocolVersion, '2025-03-26')
  assert.deepEqual(answerMcp({ id: 0, method: 'ping' }, onLook), { jsonrpc: '2.0', id: 0, result: {} })
  assert.equal(answerMcp({ id: 1, method: 'resources/list' }, onLook).error.code, -32601)
  assert.equal(answerMcp({ id: 1, method: 'tools/call', params: { name: 'other' } }, onLook).error.code, -32602)
  assert.deepEqual(answerMcp(call({ face: 'happy', hair: 5, else: 'x' }, 'toolu_9'), onLook).result, { content: [{ type: 'text', text: 'ok' }] })
  assert.deepEqual(asked, [[{ face: 'happy' }, 'toolu_9']])
})

test('picking a look is not something an agent is seen doing', () => {
  for (const toolName of ['mcp__clawd__clawd_look', 'clawd.clawd_look', 'clawd_look']) assert.equal(classifyItem({ type: 'dynamic_tool', toolName, input: {} }), null)
  assert.notEqual(classifyItem({ type: 'dynamic_tool', toolName: 'mcp__clawd__other', input: {} }), null)
})

test('the bridge is the server for it, for programs on this computer only', () =>
  inTemp(async () => {
    const gui = await startGuiServer({ port: 0 })
    const post = (body, headers = {}) => fetch(`${gui.url}/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json', Connection: 'close', ...headers }, body: JSON.stringify(body) })
    try {
      const list = { jsonrpc: '2.0', id: 3, method: 'tools/list' }
      const { result } = await post(list).then(r => r.json())
      assert.deepEqual(result.tools.map(tool => tool.name), ['clawd_look'])
      assert.equal((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202)
      assert.equal((await fetch(`${gui.url}/mcp`, { headers: { Connection: 'close' } })).status, 405)
      assert.equal((await post(list, { Origin: 'https://evil.example' })).status, 403)
    } finally {
      await gui.close()
    }
  }))
