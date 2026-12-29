import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { BUILTIN_AVATARS } from '../src/avatars/index.js'
import { isRefusal } from '../src/classify.mjs'
import { normalizeConfig } from '../src/config.mjs'
import { helperParts, leadParts } from '../src/renderer/actions.js'
import { isFreshRefusal } from '../src/renderer/stage-crew.js'
import { tickerAction } from '../src/renderer/ticker.js'
import * as engine from '../src/vendor-engine.mjs'
import { queryLiveTelemetry } from '../src/watch.mjs'

const P = 'orchestration_v2_projection_'
const NOW = Date.parse('2026-12-28T20:00:00.000Z')
const SAFEGUARD = { class: 'provider_error', code: 'api_error', message: "API Error: Opus 5.5's safeguards flagged this session (https://www.anthropic.com/legal/aup)." }

test('only a safeguard is a refusal, not a fault or a limit', () => {
  for (const failure of [
    SAFEGUARD,
    { class: 'provider_error', code: 'cyberPolicy', message: 'This content was flagged for possible cybersecurity risk.' },
    { class: 'provider_error', message: 'The agent refused this request.' },
    { class: 'provider_error', message: "GitHub Copilot's content filter stopped this reply." },
  ]) assert.equal(isRefusal(failure), true, failure.message)
  for (const failure of [
    null,
    {},
    { class: 'provider_error', code: 'api_error', message: 'API Error: 529 Overloaded' },
    { class: 'provider_error', message: 'connect ECONNREFUSED 127.0.0.1:443: connection refused' },
    { class: 'usage_limit', message: 'The agent refused this request.' },
  ]) assert.equal(isRefusal(failure), false, failure?.message)
})

/** A thread with these runs, each { status, failure }. */
function telemetry(...runs) {
  const db = new DatabaseSync(':memory:')
  db.exec(`
    CREATE TABLE ${P}threads (thread_id TEXT, title TEXT, deleted_at TEXT, archived_at TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}runs (run_id TEXT, thread_id TEXT, provider TEXT, status TEXT, requested_at TEXT, ordinal INTEGER, payload_json TEXT);
    CREATE TABLE ${P}runtime_requests (runtime_request_id TEXT, thread_id TEXT, kind TEXT, status TEXT);
    CREATE TABLE ${P}turn_items (turn_item_id TEXT, thread_id TEXT, run_id TEXT, ordinal INTEGER, type TEXT, status TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}provider_turns (provider_thread_id TEXT, thread_id TEXT, ordinal INTEGER, status TEXT, payload_json TEXT);
    CREATE TABLE ${P}provider_threads (provider_thread_id TEXT, thread_id TEXT, provider TEXT, driver TEXT, provider_instance_id TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}subagents (subagent_id TEXT, thread_id TEXT, child_thread_id TEXT, provider TEXT, driver TEXT, origin TEXT, status TEXT, started_at TEXT, completed_at TEXT, updated_at TEXT, payload_json TEXT);
  `)
  const hourAgo = new Date(NOW - 3_600_000).toISOString()
  runs.forEach(({ status, failure }, i) => {
    db.prepare(`INSERT INTO ${P}runs VALUES (?, 't', 'claude', ?, ?, ?, '{}')`).run(`r${i}`, status, hourAgo, i)
    if (failure) db.prepare(`INSERT INTO ${P}turn_items VALUES (?, 't', ?, 1, 'error', 'failed', ?, ?)`).run(`e${i}`, `r${i}`, hourAgo, JSON.stringify({ failure }))
  })
  const { action, actionId, working, refusedAt } = queryLiveTelemetry(db, { threadId: 't', nowMs: NOW })
  return { action, actionId, working, ...(refusedAt && { refusedAt }) }
}

test('a refusal stands until the next run starts', () => {
  const refused = { status: 'failed', failure: SAFEGUARD }
  assert.deepEqual(telemetry(refused), { action: 'refused', actionId: 'e0', working: false, refusedAt: new Date(NOW - 3_600_000).toISOString() })
  assert.equal(telemetry(refused, { status: 'queued' }).action, 'refused')
  assert.equal(telemetry(refused, { status: 'running' }).action, 'think')
  assert.equal(telemetry(refused, { status: 'completed' }).action, 'idle')
  assert.equal(telemetry({ status: 'failed', failure: { ...SAFEGUARD, message: 'API Error: 529 Overloaded' } }).action, 'idle')
})

test('lightning strikes for a new refusal, not in a thread that is opened later', () => {
  const refusedAt = new Date(NOW).toISOString()
  assert.equal(isFreshRefusal({ action: 'refused', refusedAt }, NOW + 1500), true)
  assert.equal(isFreshRefusal({ action: 'refused', refusedAt }, NOW + 60_000), false)
  assert.equal(isFreshRefusal({ action: 'idle', refusedAt }, NOW + 1500), false)
  assert.equal(isFreshRefusal({ action: 'refused' }, NOW), false)
})

const top = parts => Math.min(...parts.map(([, y]) => y))

test('everybody grows horns, with and without a hat, and helpers do too', () => {
  for (const { id: avatar } of BUILTIN_AVATARS) {
    const at = (t, outfit = {}) => leadParts(engine, { pose: { action: 'refused', t, screen: null }, avatar, outfit })
    const colors = new Set(at(30).map(part => part[4]))
    assert.ok(colors.has('#ffd84a') && colors.has('#ffc27a'), `${avatar} has no glare or horns`)
    assert.ok(!at(0).some(part => part[4] === '#ffc27a'), `${avatar} has horns at once`)
    assert.ok(at(30, { hat: 'chef' }).some(part => part[4] === '#ffc27a'), `${avatar} loses its horns under a hat`)
    const helper = helperParts(engine, { colour: 1, age: 10, action: 'refused', avatar }, { size: 100, actOut: true })
    assert.ok(helper.some(part => part[4] === '#ffc27a'), `${avatar} has no horns as a helper`)
  }
  assert.ok(top(leadParts(engine, { pose: { action: 'refused', t: 30, screen: null } })) < top(leadParts(engine, { pose: { action: 'refused', t: 0, screen: null } })))
})

test('the ticker says it, and it can be turned off', () => {
  assert.equal(tickerAction({ action: 'refused', working: false }), 'Refused')
  assert.equal(normalizeConfig({}).effects.evilMode, true)
  assert.equal(normalizeConfig({ effects: { evilMode: false } }).effects.evilMode, false)
})
