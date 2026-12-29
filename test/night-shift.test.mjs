import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ACTIONS } from '../src/activity.mjs'
import { compileReplay, frameAt, MAX_BYTES, readReplay, ReplayClock } from '../src/night-shift/replay.mjs'

const demo = JSON.parse(readFileSync(new URL('../examples/night-shift.json', import.meta.url)))
const [release, preview] = compileReplay(demo)
const event = (id, start, end, action, extra) => ({ id, start, end, action, ...extra })
const sample = (...events) => ({ version: 1, duration: 60, threads: [{ id: 1, workers: [{ avatar: 'astra', events }] }] })
const failed = event(1, 5, 10, 'test', { result: 'failed' })
const retry = event(2, 15, 30, 'test', { result: 'passed', retryOf: 1 })

test('one hour takes exactly 30 seconds regardless of frame cadence', () => {
  const clock = new ReplayClock(3600)
  clock.play(700)
  assert.equal(clock.read(700), 0)
  assert.equal(clock.read(30700 - 1), 3599.88)
  assert.equal(clock.read(30700), 3600)
  assert.equal(clock.read(98000), 3600)
  clock.play(98000)
  assert.equal(clock.read(98000), 0)
  assert.equal(clock.read(99000), 120)
})

test('pause, resume and rate changes preserve the playhead including fractional seconds', () => {
  const clock = new ReplayClock(3600)
  clock.play(0)
  clock.setRate(60, 1005)
  assert.equal(clock.read(2005), 180.6)
  clock.seek(clock.read(2005))
  assert.equal(clock.read(5005), 180.6)
  clock.play(5005)
  assert.equal(clock.read(6005), 240.6)
  clock.seek(-1)
  assert.equal(clock.read(9000), 0)
  clock.seek(9999)
  assert.equal(clock.read(9500), 3600)
})

test('replay, seek and switching threads reconstruct the same frame without moving helpers', () => {
  const clock = new ReplayClock(3600)
  clock.play(5000)
  for (const at of [0, 479, 480, 839, 840, 1079, 1080, 1619, 1620, 2279, 2280, 2700, 3600]) {
    const now = 5000 + at * 1000 / 120
    const before = frameAt(release, clock.read(now))
    assert.deepEqual(before, frameAt(release, at))
    const other = frameAt(preview, at)
    assert.equal(other.current.length, 2)
    assert.equal(other.retries, 0)
    assert.deepEqual(frameAt(release, at), before)
  }
  assert.deepEqual(release.workers.map(w => w.avatar), ['astra', 'fable', 'neon'])
  assert.deepEqual(preview.workers.map(w => w.avatar), ['luna', 'terra'])
  assert.equal(preview.log.some(m => m.worker.avatar === 'fable'), false)
})

test('elapsed and summed work exclude waits, errors and finished time, including parallel pauses', () => {
  assert.equal(frameAt(release, 480).work, 1440)
  assert.deepEqual([frameAt(release, 1800).work, frameAt(release, 1800).paused], [4680, 660])
  const end = frameAt(release, 3600)
  assert.deepEqual([end.at, end.work, end.paused, end.retries], [3600, 7680, 1440, 1])
  assert.deepEqual(end.current.map(e => e.action), ['done', 'done', 'done'])
  assert.equal(frameAt(preview, 3600).work, 4380)
})

test('half-open intervals exclude gaps, include exact starts and preserve unresolved waits at the end', () => {
  const [thread] = compileReplay(sample(failed, retry, event(3, 30, 60, 'read')))
  const id = at => frameAt(thread, at).current[0]?.id
  assert.deepEqual([-1, 4, 5, 9.8, 10, 14, 15, 30, 59, 60, 61].map(id),
    [undefined, undefined, 1, 1, undefined, undefined, 2, 3, 3, undefined, undefined])
  assert.equal(frameAt(thread, 60).work, 50)
  assert.equal(frameAt(preview, 3600).current[0].action, 'approval')
  assert.equal(frameAt(release, 2280).current[0].action, 'git')
})

test('approval and result at the same second retain distinct event references', () => {
  const [build, request] = release.log.filter(m => m.at === 1620)
  assert.equal(build.label, 'Build passed')
  assert.equal(request.label, 'Waiting for approval')
  assert.equal(request.event, frameAt(release, request.at).current[0])
  assert.equal(request.event, release.log.find(m => m.type === 'approved').event)
  assert.equal(request.event.end - request.at, 660)
  const pending = preview.log.find(m => m.event.action === 'approval')
  assert.equal(pending.at, 2700)
  assert.equal(pending.event.end, null)
  assert.equal(pending.outcome, false)
})

test('only explicit results produce outcomes, even when an action finishes', () => {
  const [thread] = compileReplay(sample(event(1, 0, 15, 'test'), event(2, 15, 25, 'done'),
    event(3, 25, 40, 'approval'), event(4, 40, 60, 'approval', { result: 'declined' })))
  assert.deepEqual(thread.log.filter(m => m.outcome).map(m => [m.label, m.at]), [['Approval declined', 60]])
  assert.deepEqual(release.log.filter(m => m.outcome).map(m => m.at), [480, 1080, 1620, 2280, 2580])
})

test('deduplicate shuffled events, count a retry once at its start and allow a chain of failures', () => {
  const [t] = compileReplay(sample(retry, failed, { ...retry }, { ...failed }))
  assert.deepEqual(t.log.map(m => [m.at, m.type]), [[10, 'failed'], [15, 'retry'], [30, 'passed']])
  assert.equal(frameAt(t, 14).retries, 0)
  assert.equal(frameAt(t, 15).retries, 1)
  assert.equal(frameAt(t, 60).work, 20)
  const [chain] = compileReplay(sample(failed, { ...retry, result: 'failed' },
    event(3, 30, 50, 'test', { retryOf: 2, result: 'passed' })))
  assert.equal(frameAt(chain, 50).retries, 2)
})

test('reused event IDs never allow a foreign retry, even with the same avatar', () => {
  const data = sample(failed)
  const worker = { avatar: 'astra', events: [retry] }
  data.threads.push({ id: 2, workers: [worker] })
  assert.throws(() => compileReplay(data), /retry/)
  data.threads.pop()
  data.threads[0].workers.push(worker)
  assert.throws(() => compileReplay(data), /retry/)
  worker.events.unshift({ ...failed })
  const [thread] = compileReplay(data)
  assert.equal(thread.log.find(m => m.type === 'retry').worker.role, 'Helper 1')
})

test('reject malformed times, ambiguous replays, mismatched results and duplicate retry links', () => {
  for (const events of [
    [{ ...failed, start: 1.5 }], [{ ...failed, start: -1 }], [{ ...failed, end: 5 }], [{ ...failed, end: 61 }],
    [{ ...failed, end: null }], [{ ...failed, result: 'approved' }], [{ ...failed, action: 'read' }],
    [failed, { ...failed, start: 4 }], [failed, { ...retry, start: 9 }], [failed, { ...retry, action: 'build' }],
    [failed, retry, { ...retry, id: 3, start: 31, end: 50 }], [{ ...failed, start: 40, end: 50 }, retry],
    [event(1, 0, null, 'wait'), event(2, 1, 2, 'test')],
  ]) assert.throws(() => compileReplay(sample(...events)))
})

test('all 37 built-in actions can be replayed without a synthetic pass or failure', () => {
  const actions = Object.keys(ACTIONS)
  assert.equal(actions.length, 37)
  const [thread] = compileReplay(sample(...actions.map((action, i) => event(i + 1, i, i + 1, action))))
  for (const [i, action] of actions.entries()) assert.equal(frameAt(thread, i).current[0].action, action)
  assert.equal(thread.log.some(m => m.outcome), false)
})

test('reject extra fields at every level, unknown IDs, duplicate thread IDs and oversized input', async () => {
  const data = sample(failed)
  for (let location = 0; location < 4; location++) {
    const copy = structuredClone(data)
    const record = [copy, copy.threads[0], copy.threads[0].workers[0], copy.threads[0].workers[0].events[0]][location]
    record.extra = 'not-for-display'
    await assert.rejects(readReplay(new Blob([JSON.stringify(copy)])), /only the fields/)
  }
  for (const action of ['toString', '__proto__', ['read'], 'unknown']) {
    assert.throws(() => compileReplay(sample({ ...failed, action })), /action ID/)
  }
  assert.throws(() => compileReplay({ ...data, threads: [...data.threads, ...data.threads] }), /distinct/)
  data.threads[0].workers[0].avatar = 'unknown'
  assert.throws(() => compileReplay(data), /built-in/)
  await assert.rejects(readReplay({ size: MAX_BYTES + 1, text: () => assert.fail('read oversized file') }), /1 MiB/)
  await assert.rejects(readReplay(new Blob(['not-for-display'])), { message: 'Choose a valid Night Shift JSON file.' })
  await assert.rejects(readReplay({ size: 1, text() { throw new Error('not-for-display') } }), { message: 'The local file could not be read.' })
  assert.deepEqual(await readReplay(new Blob([JSON.stringify(demo)])), [release, preview])
})
