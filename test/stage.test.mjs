import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as engine from '../src/vendor-engine.mjs'
import { ACTIONS } from '../src/activity.mjs'
import { HEADROOM, ICONS } from '../src/renderer/action-art.js'
import { helperParts, leadParts, nextPose } from '../src/renderer/actions.js'
import { Crew, EventFeed, mayChange } from '../src/renderer/stage-crew.js'

const agent = (id, action = 'edit') => ({ id, title: id, action })

test('every action draws on all five desks, inside the canvas and in real colours', () => {
  for (const action of Object.keys(ACTIONS)) {
    for (let computer = 0; computer < engine.COMPUTERS; computer++) {
      for (let t = 0; t < 100; t += 3.7) {
        for (const [x, y, w, h, color] of leadParts(engine, { pose: { action, t, screen: null }, computer })) {
          const where = `${action} at desk ${computer}, t ${t}: ${[x, y, w, h, color]}`
          assert.match(color, /^#[0-9a-f]{6}$/i, where)
          assert.ok(w > 0 && h > 0 && y >= -HEADROOM && y + h <= engine.HEIGHT, where)
        }
      }
    }
  }
})

test('actions with the same engine scene still look different', () => {
  const looks = new Map()
  for (const action of Object.keys(ACTIONS)) {
    if (action === 'done') continue // stands still until the engine is given a cheer
    const look = JSON.stringify(leadParts(engine, { pose: { action, t: 40, screen: null } }))
    assert.ok(!looks.has(look), `${action} looks like ${looks.get(look)}`)
    looks.set(look, action)
  }
})

test('changing between any two actions draws at every moment', () => {
  const ids = Object.keys(ACTIONS)
  for (const before of ids) {
    for (const after of ids) {
      const from = { ...nextPose(null, before), t: 20 }
      const pose = nextPose(from, after)
      // In between he may be out of sight, on his way to his desk.
      for (const since of [80, 200, 300]) leadParts(engine, { pose, from, since })
      for (const since of [0, 400]) assert.ok(leadParts(engine, { pose, from, since }).length > 0, `${before} to ${after} at ${since}`)
    }
  }
})

test('icons are 9 by 9', () => {
  for (const [id, rows] of Object.entries(ICONS)) assert.ok(id in ACTIONS && rows.length === 9 && rows.every(row => row.length === 9), id)
})

test('a smaller helper keeps its feet on the message box', () => {
  const lowest = size => Math.max(...helperParts(engine, { colour: 2, age: 10, action: 'read' }, { size, actOut: true, showStatus: true }).map(([, y, , h]) => y + h))
  for (const size of [60, 100, 140]) assert.equal(lowest(size), engine.HEIGHT)
})

test('old events never play, new ones play once', () => {
  const opened = Date.parse('2026-01-01T10:00:00Z')
  const at = s => new Date(opened + s * 1000).toISOString()
  const feed = new EventFeed(opened)
  const old = { id: 'old', kind: 'message', agentId: 'a', ts: at(-2) }
  const one = { id: 'new', kind: 'message', agentId: 'a', ts: at(3) }
  assert.deepEqual(feed.take([old], opened + 1000), [])
  assert.deepEqual(feed.take([old, one], opened + 4000), [one])
  assert.deepEqual(feed.take([{ ...old }, { ...one }], opened + 5000), [])
  // The window was hidden for a while: what happened meanwhile is over.
  assert.deepEqual(feed.take([{ ...one, id: 'missed', ts: at(20) }], opened + 60_000), [])
})

test('a mini stays with its agent when the list is sorted anew or shrinks', () => {
  const crew = new Crew()
  crew.sync([agent('a'), agent('b'), agent('c')], 3, 0)
  const looks = Object.fromEntries(crew.minis.map(mini => [mini.agent.id, mini.look]))
  crew.sync([agent('c'), agent('b')], 3, 1000)
  crew.step(5000, 5000)
  assert.deepEqual(crew.minis.map(mini => mini.agent.id), ['b', 'c'])
  for (const mini of crew.minis) assert.equal(mini.look, looks[mini.agent.id])
  crew.sync([agent('d'), agent('c'), agent('b')], 3, 6000)
  assert.equal(new Set(crew.minis.map(mini => mini.look)).size, 3)
})

test('an agent that was only counted keeps its mini once it is known', () => {
  const crew = new Crew()
  crew.sync([null], 4, 0)
  const [mini] = crew.minis
  crew.sync([agent('a')], 4, 500)
  assert.deepEqual(crew.minis, [mini])
  assert.equal(mini.agent.id, 'a')
})

test('an action holds for a second unless the user is needed', () => {
  assert.equal(mayChange('read', 0, 400), false)
  assert.equal(mayChange('read', 0, 1000), true)
  assert.equal(mayChange('approval', 0, 100), true)
})
