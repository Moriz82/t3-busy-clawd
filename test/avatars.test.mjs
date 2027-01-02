import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { MODEL_FAMILIES, PROVIDERS, castFrame, dressEveryone, listAvatars, resolveAvatarId, setCustomAvatars } from '../src/avatars/index.js'
import { decodePng } from '../src/avatars/png-decode.mjs'
import { ROSTER } from '../src/avatars/roster.js'
import { drawSheet, starterSheet } from '../src/avatars/starter-sheet.mjs'
import { addSprite, createStarter, loadSprites, readSprite, removeSprite } from '../src/custom-sprites.mjs'
import { normalizeConfig } from '../src/config.mjs'
import * as engine from '../src/vendor-engine.mjs'

const CLAY = '#d97757'
const HAND = '#bf5f3e'
const nobody = { helpers: [], room: 0, most: 5 }
const read = async png => decodePng(Buffer.from(png, 'base64'))
const inTemp = async run => {
  const dir = mkdtempSync(join(tmpdir(), 't3bc-sprites-'))
  try {
    await run(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('every real model and provider gets its own avatar', () => {
  const cases = [
    ['claude-opus-5-6', 'claudeAgent', 'claudeAgent', 'opus'],
    ['claude-opus-5-5', 'antigravity', 'antigravity_2', 'opus'],
    ['claude-fable-5-2', 'claudeAgent', 'will-claude', 'fable'],
    ['claude-mythos-5-2', 'claudeAgent', 'claude_2', 'mythos'],
    ['claude-sonnet-5-5', 'claudeAgent', 'claudeAgent', 'sonnet'],
    ['gemini-4-neon-high', 'antigravity', 'antigravity', 'neon'],
    ['gemini-helium', 'antigravity', 'antigravity', 'helium'],
    ['gemini-4-hydrogen', 'antigravity', 'antigravity', 'hydrogen'],
    ['gemini-pro-orchestrator-neon', 'antigravity', 'antigravity', 'neon'],
    ['gemini-pro-orchestrator', 'antigravity', 'antigravity', 'antigravity'],
    ['gpt-6.3-astra', 'codex', 'codex', 'astra'],
    ['gpt-6.2-sol', 'codex', 'codex', 'sol'],
    ['gpt-6.1-terra', 'codex', 'codex', 'terra'],
    ['gpt-6-luna', 'codex', 'codex', 'luna'],
    ['grok-4.7', 'cursor', 'cursor', 'grok'],
    ['composer-2.5', 'cursor', 'cursor', 'grok'],
    ['["gx10-auto","gx10"]', 'acpRegistry', 'dsh-gx10', 'gx10'],
    [['openrouter-deepseek', 'deepseek/deepseek-v4.1-flash-1017'], 'remote', 'sandbase', 'deepseek'],
    ['opencode/deepseek-v4.1-flash-free', 'opencode', 'opencode', 'deepseek'],
    ['default', 'codex', 'codex', 'codex'],
    ['default', null, 'claude_2', 'clawd'],
    ['default', null, 'antigravity_2', 'antigravity'],
    [null, 'remote', 'dsh-gx10', 'gx10'],
    [null, 'acpRegistry', 'sandbase', 'generic'],
    [undefined, undefined, undefined, 'generic'],
  ]
  for (const [model, driver, provider, wanted] of cases) assert.equal(resolveAvatarId({ model, driver, provider }), wanted, `${model} on ${provider}`)
  const ids = new Set(listAvatars().map(({ id }) => id))
  for (const { avatar } of [...MODEL_FAMILIES, ...PROVIDERS]) assert.ok(ids.has(avatar), avatar)
})

test("the user's choices win in order, and one that is gone is passed over", () => {
  const who = { model: 'claude-opus-5-6', provider: 'claude_2', driver: 'claudeAgent' }
  const models = { 'claude-opus-5-6': 'sol', opus: 'luna' }
  const providers = { claude_2: 'neon', claudeAgent: 'carbon' }
  assert.equal(resolveAvatarId(who, { lead: 'fable', models, providers }), 'fable')
  assert.equal(resolveAvatarId(who, { lead: 'auto', models, providers }), 'sol')
  assert.equal(resolveAvatarId(who, { models: { opus: 'luna' }, providers }), 'luna')
  assert.equal(resolveAvatarId(who, { providers }), 'neon')
  assert.equal(resolveAvatarId(who, { providers: { claudeAgent: 'carbon' } }), 'carbon')
  assert.equal(resolveAvatarId(who, { lead: 'gone', models: { 'claude-opus-5-6': 'gone', opus: 'gone' }, providers: { claude_2: 'gone' } }), 'opus')
})

test('Clawd is drawn exactly as the engine draws him', () => {
  const args = ['command', 21, 0, { act: 'command', t: 21 }, nobody]
  const plain = engine.frame(...args)
  castFrame(engine, args, { lead: 'codex' })
  assert.deepEqual(castFrame(engine, args, { lead: 'clawd' }), plain)
  assert.deepEqual(engine.frame(...args), plain)
})

test('nobody keeps a piece of Clawd in his own colors, in any scene, arrival or idle', () => {
  const at = (extra = {}, t = 0, idle) => ['idle', t, 0, undefined, nobody, 0, idle, false, extra]
  const frames = [
    ...['command', 'code', 'read', 'web', 'team', 'stuck'].flatMap(act => [0, 1, 2, 3].map(computer => [act, 41, computer, { act, t: 41 }, nobody])),
    ...['done', 'sleep', 'spent', 'nap', 'flop', 'ponder'].map(scene => [scene, 31, 0, { act: 'code', t: 18 }, nobody]),
    ...engine.ARRIVALS.flatMap((one, which) => [0.2, 0.4, 0.6, 0.9].map(part => at({ arriving: { which, t: one.lasts * part } }))),
    ...engine.IDLES.flatMap((one, which) => [0.2, 0.5, 0.8].map(part => at({}, 0, { which, t: one.lasts * part, into: 1, free: 0 }))),
  ]
  for (const args of frames) {
    const left = castFrame(engine, args, { lead: 'codex' }).filter(([x, , w, , color]) => (color === CLAY && x < 54) || (color === HAND && w > 1))
    assert.deepEqual(left, [], `${args[0]} ${JSON.stringify(args[8] ?? args[6] ?? args[2])}`)
  }
})

test('a color stays with its performer and off the props', () => {
  const helpers = [0, 1].map(place => ({ id: place + 1, look: 0, wears: {}, age: 30, place, isBlinking: false }))
  const args = ['reply', 40, 4, { act: 'reply', t: 40 }, { helpers, room: 2, most: 5 }]
  const parts = castFrame(engine, args, { lead: 'opus', minis: ['grok', 'haiku'] })
  const bodies = Object.fromEntries(ROSTER.filter(one => one.colors).map(one => [one.id, one.colors.body]))
  const spans = color => parts.filter(part => part[4] === color).map(([x]) => x)
  assert.ok(spans(bodies.haiku).every(x => x < 38))
  assert.ok(spans(bodies.grok).every(x => x >= 38 && x < 76))
  assert.ok(spans(bodies.opus).every(x => x >= 76))
  // The spark on the lid of his laptop and the first line of his letter are not him.
  assert.deepEqual(parts.filter(([x, , , , color]) => color === CLAY && x > 76), engine.frame(...args).filter(([x, y, w, h, color]) => color === CLAY && x > 76 && !(w === 24 && h > 5)))
})

test('models look like their family, and what they drew themselves is there to pick', () => {
  const ids = listAvatars().map(one => one.id)
  for (const { id, avatar, group } of MODEL_FAMILIES.filter(one => ['Claude', 'Codex', 'Antigravity'].includes(one.group))) {
    assert.ok(!avatar.endsWith('-self-made'))
    if (id === avatar) assert.ok(ids.includes(`${id}-self-made`), `${group} ${id}`)
  }
  assert.equal(listAvatars().find(one => one.id === 'mythos-self-made').name, 'Mythos (self made)')
})

test('settings without a lead follow the model', () => {
  assert.equal(normalizeConfig({ avatars: { providers: {} } }).avatars.lead, 'auto')
  assert.equal(normalizeConfig({ avatars: { lead: 'opus' } }).avatars.lead, 'opus')
})

test('not every agent is shown unless the user wants it', () => {
  assert.equal(normalizeConfig({}).subagents.everyone, false)
  assert.equal(normalizeConfig({ subagents: { everyone: true } }).subagents.everyone, true)
})

test('the lead wears his outfit, and a built-in helper keeps its own look unless everyone is dressed', () => {
  const outfit = { hat: 'crown', clothes: Object.keys(engine.WARDROBE.clothes)[0] }
  const helpers = wears => [{ id: 3, look: 0, wears, age: 30, place: 0 }]
  const frame = (avatar, wears) => castFrame(engine, ['idle', 0, 0, undefined, { helpers: helpers(wears), room: 1, most: 5 }, 0, undefined, false, { outfit: wears }], { lead: avatar, minis: [avatar] })
  const split = parts => [parts.filter(([x]) => x < 38), parts.filter(([x]) => x >= 38)]
  assert.notDeepEqual(frame('clawd', outfit), frame('clawd', {}))
  const [[helper, lead], [bareHelper, bareLead]] = [split(frame('opus', outfit)), split(frame('opus', {}))]
  assert.deepEqual(helper, bareHelper)
  assert.notDeepEqual(lead, bareLead)
  dressEveryone(true)
  assert.notDeepEqual(split(frame('opus', outfit))[0], bareHelper)
  dressEveryone(false)
})

test('a hat goes over a head, and what is in its way makes room', () => {
  const frame = outfit => castFrame(engine, ['idle', 0, 0, undefined, nobody, 0, undefined, false, { outfit }], { lead: 'astra' })
  const isStar = ([, , , , color]) => color === '#ffd95a'
  assert.ok(frame({}).some(isStar))
  assert.ok(!frame({ hat: 'crown' }).some(isStar))
})

test('a sheet needs only an idle row, and an action goes before its scene', async () => {
  const dot = ch => [Array(8).fill(ch.repeat(8))]
  const colors = { i: '#111111', c: '#222222', t: '#333333' }
  const manifest = rows => ({ type: 'sheet', frameWidth: 8, frameHeight: 8, rows })
  const one = readSprite('one', manifest({ idle: 1 }), drawSheet([dot('i')], colors, 1))
  const three = readSprite('three', manifest({ idle: 1, command: 1, test: 1 }), drawSheet(['i', 'c', 't'].map(dot), colors, 1))
  await setCustomAvatars([one, three], read)
  const seen = (lead, action) => {
    const helpers = [{ id: 3, look: 0, wears: {}, age: 30, place: 0 }]
    const parts = castFrame(engine, ['command', 21, 0, { act: 'command', t: 21 }, { helpers, room: 1, most: 5 }], { lead, minis: [lead], action, miniActions: [action] })
    assert.ok(!parts.some(([x, , w, h, color]) => color === CLAY && (w > 12 || h > 3) && x < 90))
    return [...new Set(parts.map(part => part[4]).filter(color => Object.values(colors).includes(color)))]
  }
  assert.deepEqual(seen('one', 'test'), [colors.i])
  assert.deepEqual(seen('three', 'test'), [colors.t])
  assert.deepEqual(seen('three', 'build'), [colors.c])
  await setCustomAvatars([])
  assert.equal(resolveAvatarId({ model: 'gpt-6-luna' }, { lead: 'one' }), 'luna')
})

test('PNGs of every common kind are read back right', () => {
  // Three by two, saved with Pillow: in full color, and with two-bit numbers into a palette.
  const color = decodePng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAYAAACddGYaAAAAFklEQVR4nGP4z8DwHwxBgJOTE8QHAwBz0AsRztKQYgAAAABJRU5ErkJggg==', 'base64'))
  assert.deepEqual([color.width, color.height], [3, 2])
  assert.deepEqual([...color.data], [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 0, 0, 9, 9, 9, 255, 0, 0, 255, 255, 255, 255, 255, 255])
  const palette = decodePng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAMAAAACAgMAAADgGo6JAAAADFBMVEX/AAAA/wAAAAAJCQmCdHh3AAAAA3RSTlP//wDXyg1BAAAADElEQVR4nGOQYDgCAAEQAN0R5Q8iAAAAAElFTkSuQmCC', 'base64'))
  assert.deepEqual([...palette.data], [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 0, 0, 9, 9, 9, 255, 255, 0, 0, 255, 0, 255, 0, 255])
  const drawn = decodePng(starterSheet())
  assert.deepEqual([drawn.width, drawn.height], [96, 48])
})

test('mistakes are told in words that say what to do', () => {
  const skin = { type: 'skin', colors: { body: '#5aa9e6' } }
  const cases = [
    [{ ...skin, colors: { body: 'blue' } }, /has to look like "#ff8800"/],
    [{ ...skin, art: ['############', '####'] }, /Line 2 .*same length/],
    [{ ...skin, art: ['####zz######'] }, /uses "z", which has no color/],
    [{ ...skin, art: ['............'] }, /shows no body/],
    [{ type: 'sheet', frameWidth: 24, frameHeight: 24 }, /sheet\.png is missing/],
  ]
  for (const [manifest, message] of cases) assert.throws(() => readSprite('mine', manifest), message)
  assert.throws(() => readSprite('mine', { type: 'sheet', frameWidth: 24, frameHeight: 24, rows: { idle: 5 } }, starterSheet()), /need 120 by 24/)
  assert.throws(() => readSprite('mine', { type: 'sheet', frameWidth: 24, frameHeight: 24, rows: { walk: 4 } }, starterSheet()), /"walk" is not something a row can be for/)
  assert.throws(() => readSprite('opus', skin), /built-in/)
})

test('a sprite stays in its own folder, and removing it leaves other files alone', () =>
  inTemp(async root => {
    const dir = join(root, 'sprites')
    const manifest = { type: 'skin', name: 'Blue One', colors: { body: '#5aa9e6' } }
    for (const id of ['../out', 'a/b', '..', '.', '', 'A', '/tmp/x']) assert.throws(() => addSprite({ id, manifest }, dir), /folder name/)
    for (const id of ['..', '../sprites', '.', '', 'a/../..']) assert.throws(() => removeSprite(id, dir))
    assert.deepEqual(readdirSync(root), [])

    assert.equal(addSprite({ manifest }, dir).id, 'blue-one')
    writeFileSync(join(dir, 'blue-one', 'notes.txt'), 'mine')
    assert.ok(removeSprite('blue-one', dir))
    assert.equal(readFileSync(join(dir, 'blue-one', 'notes.txt'), 'utf8'), 'mine')
    assert.ok(!existsSync(join(dir, 'blue-one', 'sprite.json')))
  }))

test('starters and examples work, and a broken one is listed with its problem', () =>
  inTemp(async dir => {
    createStarter('my-cat', {}, dir)
    createStarter('my-ghost', { isSheet: true, picture: starterSheet() }, dir)
    mkdirSync(join(dir, 'broken'))
    writeFileSync(join(dir, 'broken', 'sprite.json'), '{ "type": "skin", }')
    const { sprites, problems } = loadSprites(dir)
    assert.deepEqual(sprites.map(({ id }) => id), ['my-cat', 'my-ghost'])
    assert.equal(problems.length, 1)
    assert.match(problems[0].message, /not written correctly/)
    assert.deepEqual(loadSprites(new URL('../examples/sprites', import.meta.url).pathname).problems, [])
  }))

test('the bridge takes sprites from this computer only and tells everyone', () =>
  inTemp(async root => {
    const before = process.env.XDG_CONFIG_HOME
    process.env.XDG_CONFIG_HOME = root
    const { startGuiServer } = await import('../src/gui.mjs')
    const gui = await startGuiServer({ port: 0 })
    const post = (path, body, origin) => fetch(gui.url + path, { method: 'POST', headers: { 'Content-Type': 'text/plain', ...(origin && { Origin: origin }) }, body: JSON.stringify(body) })
    const sprite = { id: 'blue', manifest: { type: 'skin', colors: { body: '#5aa9e6' } } }
    const stop = new AbortController()
    try {
      for (const origin of ['https://evil.example', 'null', 'http://localhost.evil.example', 'http://127.0.0.1.evil.example', 't3code://app.evil']) {
        assert.equal((await post('/api/sprites', sprite, origin)).status, 403, origin)
        assert.equal((await post('/api/sprites/delete', { id: 'blue' }, origin)).status, 403, origin)
      }
      const events = (await fetch(`${gui.url}/api/events`, { signal: stop.signal })).body.pipeThrough(new TextDecoderStream()).getReader()
      const nextSprites = async () => {
        while (!(await events.read()).value.includes('event: sprites')) {}
      }
      for (const origin of [undefined, 'http://localhost:5173', 't3code://app']) assert.equal((await post('/api/sprites', sprite, origin)).status, 200, origin)
      await nextSprites()
      assert.deepEqual((await fetch(`${gui.url}/api/sprites`).then(r => r.json())).sprites.map(({ id }) => id), ['blue'])
      assert.equal((await post('/api/sprites', { ...sprite, manifest: {} })).status, 400)

      // Wait out what the posts themselves set off, then save by hand.
      await new Promise(done => setTimeout(done, 400))
      const saved = nextSprites()
      writeFileSync(join(root, 't3-busy-clawd/sprites/blue/sprite.json'), JSON.stringify({ type: 'skin', colors: { body: '#ff0000' } }))
      await saved
    } finally {
      stop.abort()
      await gui.close()
      if (before === undefined) delete process.env.XDG_CONFIG_HOME
      else process.env.XDG_CONFIG_HOME = before
    }
  }))
