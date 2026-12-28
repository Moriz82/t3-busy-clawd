import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeConfig } from '../src/config.mjs'
import { agentNodes, Farewells, Packets, textDim } from '../src/renderer/hyperspace.js'

const config = normalizeConfig({ subagents: { avatarMode: 'fixed', avatar: 'clawd', outfitMode: 'none' } })
const agent = (id, extra) => ({ id, title: id, status: 'running', action: 'read', ...extra })
const CLOCK = Date.parse('2026-12-28T12:00:00Z')
const fresh = new Date(CLOCK - 1000).toISOString()

test('packets fly once for each fresh event about an agent on screen, and never on their own', () => {
  const state = { activeSubagents: [agent('a'), agent('b')], events: [] }
  const nodes = agentNodes(state, config, false)
  const packets = new Packets()
  const run = (events, nowMs, more) => {
    packets.update(nodes, { ...state, events, ...more }, nowMs, false, CLOCK)
    return packets.flying.map(p => `${p.from}>${p.to}`)
  }
  assert.deepEqual(run([], 5000), [])
  const events = [
    { id: '1', kind: 'delegate', agentId: 'a', ts: fresh },
    { id: '2', kind: 'result', agentId: 'b', ts: fresh },
    { id: '3', kind: 'message', agentId: null, ts: fresh },
    { id: '4', kind: 'message', agentId: 'a', ts: new Date(CLOCK - 60_000).toISOString() },
  ]
  assert.deepEqual(run(events, 5100), ['lead>a', 'b>lead'])
  assert.deepEqual(run(events, 9000), [])
})

test('a running workflow step is drawn once, with its agent, and gets one packet when it starts', () => {
  const state = {
    activeSubagents: [agent('sub-1', { childThreadId: 'thread-1', action: 'test' })],
    workflows: [{ runId: 'r', steps: [{ name: 'Check', status: 'running', threadId: 'thread-1', startedAt: fresh }, { name: 'Ship', status: 'completed' }] }],
    events: [],
  }
  const nodes = agentNodes(state, config, false)
  assert.deepEqual(nodes.map(n => n.id), ['lead', 'thread-1'])
  assert.equal(nodes[1].doing, 'Running tests')
  const packets = new Packets()
  packets.update(nodes, state, 0, false, CLOCK)
  packets.update(nodes, state, 100, false, CLOCK)
  assert.equal(packets.flying.length, 1)
  packets.update(nodes, { ...state, events: [{ id: 'e', kind: 'result', agentId: 'sub-1', ts: fresh }] }, 200, false, CLOCK)
  assert.deepEqual([packets.flying[1].from, packets.flying[1].to], ['thread-1', 'lead'])
})

test('an agent that finished stays long enough to send its result', () => {
  const packets = new Packets()
  const farewells = new Farewells()
  const step = (state, nowMs) => {
    const nodes = farewells.add(agentNodes(state, config, false), state, nowMs)
    packets.update(nodes, state, nowMs, false, CLOCK)
    return nodes.map(n => n.id)
  }
  const done = { activeSubagents: [], events: [{ id: 'r', kind: 'result', agentId: 'a', ts: fresh }] }
  assert.deepEqual(step({ activeSubagents: [agent('a')], events: [] }, 0), ['lead', 'a'])
  assert.deepEqual(step(done, 100), ['lead', 'a'])
  assert.deepEqual(packets.flying.map(p => `${p.from}>${p.to}`), ['a>lead'])
  assert.deepEqual(step(done, 3000), ['lead'])
})

test('stars are dimmed over the text and full beside it', () => {
  const lane = { left: 200, right: 800 }
  assert.equal(textDim(500, lane, 0.2), 0.2)
  assert.equal(textDim(200, lane, 0.2), 0.2)
  assert.equal(textDim(900, lane, 0.2), 1)
})
