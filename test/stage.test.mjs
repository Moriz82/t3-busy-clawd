import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as engine from '../src/vendor-engine.mjs'
import { ACTIONS } from '../src/activity.mjs'
import { HEADROOM, ICONS } from '../src/renderer/action-art.js'
import { helperParts, leadParts, nextPose } from '../src/renderer/actions.js'
import { Crew, EventFeed, mayChange } from '../src/renderer/stage-crew.js'
import { Crowd, seatAll } from '../src/renderer/stage-crowd.js'
import { sampleState } from '../src/renderer/settings/stage.js'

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

const ROOM = { width: 440, height: 80, most: 1 }
/** `families` are how many agents each of the lead's own has started. */
const everyone = families =>
  families.flatMap((workers, i) => [
    { ...agent(`lead-${i}`), level: 1, parentKey: null },
    ...Array.from({ length: workers }, (_, j) => ({ ...agent(`lead-${i}-${j}`), level: 2, parentKey: `lead-${i}` })),
  ])
const asked = agents => agents.map(({ id, level, parentKey }) => ({ key: id, level, parentKey }))

test('everyone gets a place of their own in the room there is', () => {
  for (const families of [[0], [2, 1, 0], [3, 4, 5, 6, 1, 5, 6, 4, 0, 0], Array(14).fill(4)]) {
    const agents = asked(everyone(families))
    const { seats, left, width, height } = seatAll(agents, ROOM)
    assert.equal(left, 0, `${agents.length} agents`)
    assert.deepEqual(seats.map(seat => seat.key), agents.map(one => one.key))
    assert.ok(width <= ROOM.width && height <= ROOM.height)
    for (const row of Object.values(Object.groupBy(seats, seat => seat.y))) {
      row.sort((a, b) => a.x - b.x)
      for (let i = 1; i < row.length; i++) assert.ok(row[i].x >= row[i - 1].x + 38 * row[i - 1].s - 0.001)
    }
  }
})

test('a few stand at full size, and an agent is bigger than the ones it started', () => {
  const { seats } = seatAll(asked(everyone([2, 1])), ROOM)
  assert.equal(seats[0].s, 1)
  assert.ok(seats[1].s < seats[0].s)
  assert.equal(seatAll(asked(everyone([2, 1])), { ...ROOM, most: 0.6 }).seats[0].s, 0.6)
})

test('a family stands together in one row', () => {
  const { seats, lines } = seatAll(asked(everyone([3, 4, 5, 6, 1, 5, 6, 4])), ROOM)
  assert.equal(lines.length, 8)
  for (const family of Object.values(Object.groupBy(seats, seat => seat.key.split('-')[1]))) assert.equal(new Set(family.map(seat => seat.y)).size, 1)
})

test('who does not fit at the smallest size is counted', () => {
  const agents = asked(everyone(Array(40).fill(6)))
  const { seats, left } = seatAll(agents, { ...ROOM, width: 100 })
  assert.ok(left > 0)
  assert.equal(seats.length + left, agents.length)
})

test('in a crowd everyone keeps their look, and a family wears the same one', () => {
  const crowd = new Crowd()
  const all = everyone([2, 1, 0])
  crowd.sync(all, ROOM, 0, true)
  const looks = new Map(crowd.minis.map(mini => [mini.key, mini.look]))
  assert.equal(new Set(looks.values()).size, 3)
  assert.equal(looks.get('lead-0-1'), looks.get('lead-0'))

  // The first family is done. Those who stay close up once it has waved goodbye.
  const stay = all.filter(one => !one.id.startsWith('lead-0'))
  crowd.sync(stay, ROOM, 1000)
  assert.equal(crowd.minis.length, all.length)
  assert.equal(crowd.at(1, 1), undefined)
  crowd.step(3000, 2000)
  assert.ok(crowd.isStale)
  crowd.sync(stay, ROOM, 3000)
  crowd.step(9000, 6000)
  assert.deepEqual(crowd.minis.map(mini => mini.key), ['lead-1', 'lead-1-0', 'lead-2'])
  for (const mini of crowd.minis) assert.equal(mini.look, looks.get(mini.key))
  assert.equal(crowd.at(1, 1).key, 'lead-1')
  assert.equal(crowd.isMoving(9000), false)
})

test('a new agent in a crowd stands with its family', () => {
  const crowd = new Crowd()
  crowd.sync(everyone([1, 1]), ROOM, 0, true)
  crowd.sync([...everyone([1, 1]), { ...agent('new'), level: 2, parentKey: 'lead-0' }], ROOM, 1000)
  assert.deepEqual(crowd.minis.map(mini => mini.key), ['lead-0', 'lead-0-0', 'new', 'lead-1', 'lead-1-0'])
  assert.ok(crowd.minis[2].s < 0.05)
  crowd.step(4000, 3000)
  assert.equal(crowd.minis[2].s, crowd.minis[1].s)
})

test('the sample agents in the settings have real parents at every count', () => {
  for (let agents = 0; agents <= 60; agents++) {
    const { activeSubagents } = sampleState({ action: 'edit', agents, everyone: true })
    const level = new Map(activeSubagents.map(one => [one.id, one.level]))
    for (const one of activeSubagents) assert.equal(one.level, one.parentKey === null ? 1 : level.get(one.parentKey) + 1)
  }
  assert.equal(sampleState({ action: 'edit', agents: 3 }).activeSubagents[0].level, undefined)
})
