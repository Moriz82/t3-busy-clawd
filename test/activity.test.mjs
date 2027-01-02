import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { ACTIONS } from '../src/activity.mjs'
import { actionLabel, classifyCommand, classifyItem, classifyTool } from '../src/classify.mjs'
import { tickerAction } from '../src/renderer/ticker.js'
import { queryLiveTelemetry } from '../src/watch.mjs'

const NOW = Date.parse('2026-12-28T20:00:00.000Z')
const ago = ms => new Date(NOW - ms).toISOString()
const P = 'orchestration_v2_projection_'

function fixture({ runStatus = 'running' } = {}) {
  const db = new DatabaseSync(':memory:')
  db.exec(`
    CREATE TABLE ${P}threads (thread_id TEXT, title TEXT, deleted_at TEXT, archived_at TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}runs (run_id TEXT, thread_id TEXT, provider TEXT, status TEXT, requested_at TEXT, ordinal INTEGER, payload_json TEXT);
    CREATE TABLE ${P}runtime_requests (runtime_request_id TEXT, thread_id TEXT, kind TEXT, status TEXT);
    CREATE TABLE ${P}turn_items (turn_item_id TEXT, thread_id TEXT, run_id TEXT, ordinal INTEGER, type TEXT, status TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}provider_turns (provider_thread_id TEXT, thread_id TEXT, ordinal INTEGER, status TEXT, payload_json TEXT);
    CREATE TABLE ${P}provider_threads (provider_thread_id TEXT, thread_id TEXT, provider TEXT, driver TEXT, provider_instance_id TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE ${P}subagents (subagent_id TEXT, thread_id TEXT, child_thread_id TEXT, provider TEXT, driver TEXT, origin TEXT, status TEXT, started_at TEXT, completed_at TEXT, updated_at TEXT, payload_json TEXT);
    CREATE TABLE workflow_runs (run_id TEXT, workflow TEXT, title TEXT, status TEXT, detail TEXT, started_at TEXT, updated_at TEXT, ended_at TEXT);
    CREATE TABLE workflow_steps (run_id TEXT, name TEXT, kind TEXT, status TEXT, detail TEXT, thread_id TEXT, said TEXT, started_at TEXT, ended_at TEXT);
    CREATE TABLE workflow_mail (signal_id TEXT, address TEXT, value_json TEXT, sender_json TEXT);
  `)
  const put = (table, ...values) => db.prepare(`INSERT INTO ${P}${table} VALUES (${values.map(() => '?').join()})`).run(...values)
  put('provider_threads', 'p1', 't', 'work-claude', 'claudeAgent', 'work-claude', ago(0), '{}')
  put('runs', 'r', 't', 'work-claude', runStatus, ago(60_000), 2, JSON.stringify({ modelSelection: { instanceId: 'work-claude', model: 'claude-opus-5-6' } }))
  let ordinal = 0
  return {
    snap: options => queryLiveTelemetry(db, { threadId: 't', nowMs: NOW, ...options }),
    /** done = ms since it finished, or null while it runs */
    item(type, { done = null, started = 60_000, status = done === null ? 'running' : 'completed', run = 'r', thread = 't', ...payload } = {}) {
      const id = `i${++ordinal}`
      const completedAt = done === null ? null : ago(done)
      put('turn_items', id, thread, run, ordinal, type, status, completedAt ?? ago(started), JSON.stringify({ startedAt: ago(started), completedAt, ...payload }))
      return id
    },
    subagent(id, { started = 60_000, done = null, thread = 't', child = null, linked = null, status = done === null ? 'running' : 'completed' } = {}) {
      const completedAt = done === null ? null : ago(done)
      const remoteChild = linked ? { environmentId: 'other-pc', threadId: linked } : undefined
      put('subagents', id, thread, child, 'codex', 'codex', 'app_owned', status, ago(started), completedAt, ago(started), JSON.stringify({ title: 'Helper', model: 'gpt-6.3-astra', remoteChild }))
    },
    request: kind => put('runtime_requests', 'q1', 't', kind, 'pending'),
  }
}

test('a finished tool stays on show briefly, then the lead thinks', () => {
  const recent = fixture()
  const id = recent.item('file_change', { done: 1000, fileName: '/repo/src/watch.mjs', operation: 'edit' })
  recent.item('reasoning')
  const snap = recent.snap()
  assert.deepEqual([snap.action, snap.actionDetail, snap.actionId, snap.toolLabel, snap.scene], ['edit', 'watch.mjs', id, 'Editing watch.mjs', 'code'])
  assert.deepEqual([snap.driver, snap.provider, snap.model], ['claudeAgent', 'work-claude', 'claude-opus-5-6'])

  const old = fixture()
  old.item('file_change', { done: 3000, fileName: 'a.js' })
  assert.equal(old.snap().action, 'think')
})

test('a failure shows as an error only while it is fresh', () => {
  const fresh = fixture()
  fresh.item('command_execution', { done: 500, status: 'failed', input: 'false' })
  assert.equal(fresh.snap().action, 'error')
  const old = fixture()
  old.item('command_execution', { done: 5000, status: 'failed', input: 'false' })
  assert.equal(old.snap().action, 'think')
})

test('running subagents never hide what the lead does itself', () => {
  const f = fixture()
  f.subagent('s1')
  f.item('subagent', { done: null })
  f.item('command_execution', { input: 'git status' })
  assert.equal(f.snap().action, 'git')
})

test('the lead waits when it is blocked on an agent or only agents are left', () => {
  const blocked = fixture()
  blocked.subagent('s1')
  blocked.item('subagent')
  assert.equal(blocked.snap().action, 'wait')

  const alone = fixture({ runStatus: 'completed' })
  alone.subagent('s1')
  const snap = alone.snap()
  assert.deepEqual([snap.action, snap.working, snap.toolLabel], ['wait', true, 'Waiting for 1 agent'])
})

test('stale items of earlier runs and long-open to-do lists do not count', () => {
  const f = fixture()
  f.item('approval_request', { status: 'waiting', run: 'old' })
  f.item('command_execution', { input: 'npm test' })
  f.item('todo_list')
  f.item('notification', { done: 100 })
  f.item('user_message', { status: 'pending' })
  assert.equal(f.snap().action, 'test')

  const idle = fixture({ runStatus: 'completed' })
  idle.item('command_execution', { input: 'npm test' })
  assert.deepEqual([idle.snap().action, idle.snap().working], ['idle', false])
})

test('a long command is found behind many newer steps', () => {
  const f = fixture()
  f.item('command_execution', { input: 'cargo build' })
  for (let i = 0; i < 60; i++) f.item('reasoning', { done: 10_000 })
  assert.equal(f.snap().action, 'build')
})

test('a pending request tells an approval from a question', () => {
  const f = fixture()
  f.item('command_execution', { input: 'rm x' })
  f.request('command')
  assert.equal(f.snap().action, 'approval')
  const g = fixture()
  g.request('user_input')
  assert.equal(g.snap().action, 'question')
})

test('events hold only real, recent happenings', () => {
  const f = fixture()
  f.subagent('old', { started: 60_000 })
  f.subagent('new', { started: 4000, child: 'c-new' })
  f.subagent('back', { started: 90_000, done: 3000 })
  const sent = f.item('dynamic_tool', { done: 2000, toolName: 'mcp__t3-code__t3_thread_send', input: { threadId: 'c-new', message: 'hunter2' } })
  f.item('dynamic_tool', { done: 30_000, toolName: 'SendMessage', input: { to: 'old' } })
  f.item('dynamic_tool', { done: 900, status: 'failed', toolName: 't3-code.t3_thread_send', input: {} })
  f.item('dynamic_tool', { done: 800, toolName: 't3-code.t3_thread_read', input: { threadId: 'c-new' } })
  const snap = f.snap()
  assert.deepEqual(
    snap.events.map(e => [e.id, e.kind, e.agentId]),
    [['delegate:new', 'delegate', 'new'], ['result:back', 'result', 'back'], [`message:${sent}`, 'message', 'new']],
  )
  assert.deepEqual(snap.interactions.map(e => e.id), snap.events.map(e => e.id))
  assert.ok(!JSON.stringify(snap).includes('hunter2'))
})

test('an agent with messages in its queue is one agent', () => {
  const f = fixture()
  f.subagent('waits-2', { started: 20_000, child: 'c-busy', status: 'pending' })
  f.subagent('works', { started: 90_000, child: 'c-busy' })
  f.subagent('waits-1', { started: 40_000, child: 'c-busy', status: 'pending' })
  f.subagent('next', { started: 50_000, child: 'c-queued', status: 'pending' })
  f.subagent('later', { started: 30_000, child: 'c-queued', status: 'pending' })
  // Agents without a thread of their own cannot be told apart by it.
  f.subagent('native-1')
  f.subagent('native-2')
  const snap = f.snap()
  assert.deepEqual(snap.activeSubagents.map(s => s.id).sort(), ['native-1', 'native-2', 'next', 'works'])
  assert.deepEqual([snap.activeSubagentCount, snap.totalActiveSubagents], [4, 4])
  assert.deepEqual([snap.subagentCounts.running, snap.subagentCounts.pending], [3, 1])
})

test('a message to a busy agent goes to the helper that is there', () => {
  const f = fixture()
  f.subagent('works', { started: 60_000, child: 'c' })
  f.subagent('waits', { started: 2000, child: 'c', status: 'pending' })
  const sent = f.item('dynamic_tool', { done: 1900, toolName: 'mcp__t3-code__t3_thread_send', input: { threadId: 'c', message: 'hi' } })
  assert.deepEqual(f.snap().events.map(e => [e.id, e.agentId]), [['delegate:waits', 'works'], [`message:${sent}`, 'works']])
})

test('an agent on a linked computer is one agent too', () => {
  const f = fixture()
  f.subagent('first', { started: 60_000, linked: 'far' })
  f.subagent('follow-up', { started: 2000, linked: 'far' })
  f.subagent('other', { started: 50_000, linked: 'far-2' })
  const sent = f.item('dynamic_tool', { done: 1900, toolName: 'mcp__t3-code__t3_thread_send', input: { environmentId: 'other-pc', threadId: 'far', message: 'hi' } })
  const snap = f.snap()
  assert.deepEqual(snap.activeSubagents.map(s => s.id).sort(), ['first', 'other'])
  assert.equal(snap.events.find(e => e.id === `message:${sent}`).agentId, 'first')
})

test('a thread counts its own subagents and not the ones they start', () => {
  const f = fixture()
  f.subagent('s1', { child: 'c1' })
  f.subagent('s1a', { thread: 'c1' })
  f.subagent('s1b', { thread: 'c1' })
  f.item('subagent', { thread: 'c1', run: null })
  const snap = f.snap()
  assert.deepEqual(snap.activeSubagents.map(s => [s.id, s.action]), [['s1', 'wait']])
  assert.equal(snap.activeSubagentCount, 1)
})

test('with everyone shown, the agents of agents count too, each after the one that started it', () => {
  const f = fixture()
  f.subagent('s1', { started: 90_000, child: 'c1' })
  f.subagent('s2', { started: 80_000, child: 'c2' })
  f.subagent('s1a', { started: 50_000, thread: 'c1', child: 'c1a' })
  f.subagent('s1b', { started: 40_000, thread: 'c1' })
  f.subagent('s1a-deep', { started: 30_000, thread: 'c1a', child: 'c1a-deep' })
  f.subagent('s1a-deep-waits', { started: 20_000, thread: 'c1a', child: 'c1a-deep', status: 'pending' })
  f.item('subagent', { thread: 'c1', run: null })
  f.subagent('not-here', { thread: 'other', child: 'o1' })
  f.subagent('nor-here', { thread: 'o1' })
  f.item('dynamic_tool', { thread: 'c1a-deep', run: null, done: 500, toolName: 'Read', input: { file_path: '/x/brief.md' } })
  const snap = f.snap({ everyone: true })
  assert.deepEqual(
    snap.activeSubagents.map(s => [s.id, s.level, s.parentKey, s.action]),
    [['s1', 1, null, 'wait'], ['s1a', 2, 'c1', 'think'], ['s1a-deep', 3, 'c1a', 'read'], ['s1b', 2, 'c1', 'think'], ['s2', 1, null, 'think']],
  )
  assert.deepEqual([snap.activeSubagentCount, snap.totalActiveSubagents], [5, 5])
  assert.deepEqual(f.snap().activeSubagents.map(s => s.id).sort(), ['s1', 's2'])
})

test('with everyone shown, an agent is not missed when the one that started it is done', () => {
  const f = fixture({ runStatus: 'completed' })
  f.subagent('s1', { child: 'c1', done: 5000 })
  f.subagent('s1a', { thread: 'c1', child: 'c1a', done: 4000 })
  f.subagent('s1a-deep', { thread: 'c1a', child: 'deep' })
  // Threads that would lead round in a circle do not hang it.
  f.subagent('x', { thread: 'loop-1', child: 'loop-2' })
  f.subagent('y', { thread: 'loop-2', child: 'loop-1' })
  const snap = f.snap({ everyone: true })
  assert.deepEqual(snap.activeSubagents.map(s => [s.id, s.level, s.parentKey]), [['s1a-deep', 3, null]])
  // The thread itself is not at work: none of its own agents are.
  assert.equal(snap.working, f.snap().working)
})

test('each subagent shows the newest step of its own thread', () => {
  const f = fixture()
  f.subagent('s1', { child: 'c1' })
  f.item('dynamic_tool', { thread: 'c1', run: null, done: 500, toolName: 'Read', input: { file_path: '/x/brief.md' } })
  const [sub] = f.snap().activeSubagents
  assert.deepEqual([sub.action, sub.actionDetail, sub.driver, sub.model], ['read', 'brief.md', 'codex', 'gpt-6.3-astra'])
})

test('tools land on the action they are', () => {
  const cases = {
    'mcp__agent-browser__take_screenshot': 'browser',
    'mcp__cua-linux__js': 'desktop',
    'mcp__computer-use-linux__click': 'desktop',
    'mcp__t3-code__preview_open': 'browser',
    't3-code.html_render': 'preview',
    't3-code-direct.t3_thread_send': 'message',
    'mcp__t3-code__t3_thread_read': 'thread',
    'mcp__t3-code__t3_queue': 'thread',
    'mcp__t3-code__t3_background_wait': 'wait',
    'mcp__t3-code__t3_thread_handoff': 'handoff',
    'mcp__t3-code__schedule_task': 'schedule',
    'mcp__t3-code__delegate_task': 'delegate',
    'mcp__t3-code__task_cancel': 'thread',
    'mcp__t3-code__link_pull_request': 'pr',
    'mcp__t3-code__ci_logs': 'pr',
    'mcp__t3-code__comment_on_issue': 'issue',
    'codex_apps.github.search_issues': 'issue',
    'mcp__t3-code__request_secret': 'secret',
    'mcp__t3-code__send_to_user': 'reply',
    'image_gen.imagegen': 'image',
    'Run manage_task': 'command',
    ToolSearch: 'search',
    WebFetch: 'web',
    TaskCreate: 'todo',
    Task: 'delegate',
    NotebookEdit: 'edit',
    Write: 'write',
  }
  for (const [tool, action] of Object.entries(cases)) assert.equal(classifyTool(tool).action, action, tool)
  assert.deepEqual(classifyTool('Read', { file_path: '/s/lazy-patch/SKILL.md' }), { action: 'skill', detail: 'lazy-patch', known: true })
  assert.equal(classifyTool('mcp__acme__frobnicate').known, false)
})

test('commands are judged by what they really run', () => {
  const cases = [
    ['cd /repo && git -C . commit -m "npm test"', 'git', 'git commit'],
    [`/usr/bin/zsh -lc 'cd x && FOO=1 timeout 60 npm run test:unit 2>&1 | tail -5'`, 'test', 'npm test:unit'],
    ['node --test test/a.test.mjs', 'test', 'node'],
    ['python3 -m pytest -q', 'test', 'python3'],
    ['bun build src/a.js --outfile=x', 'build', 'bun build'],
    ['sudo pacman -S jq', 'install', 'pacman'],
    [`cat a/b.txt | grep x | head -3`, 'read', 'b.txt'],
    [`sed -n '1,20p' src/watch.mjs`, 'read', 'watch.mjs'],
    ['cat x.json | python3 -c "print(1)"', 'command', 'python3'],
    [`rg -n "git commit" src 2>/dev/null; ls`, 'search', null],
    [`sed -i 's/a/b/' src/x.css`, 'edit', 'x.css'],
    [`cat > /tmp/run.sh <<'EOF'\nnpm test\nEOF`, 'write', 'run.sh'],
    [`ssh -o BatchMode=yes root@host 'cd /srv && cat notes.md' </dev/null`, 'read', 'notes.md'],
    [`bash -s <<'EOF'\ncargo test\nEOF`, 'test', 'cargo test'],
    ['"set -e\\ngit push"', 'git', 'git push'],
    ['sleep 5', 'command', null],
  ]
  for (const [input, action, detail] of cases) assert.deepEqual(classifyCommand(input), { action, detail }, input)
})

test('no detail repeats arguments that may be secret', () => {
  const secret = 'do-not-show-me'
  for (const input of [
    `API_KEY=${secret} ./deploy ${secret}`,
    `curl -H "Authorization: Bearer ${secret}" https://x.dev`,
    `echo ${secret} | docker login --password-stdin`,
    `${secret}`,
    `cat <<EOF\n${secret}\nEOF`,
    `grep ${secret} .env`,
    `mysql -p${secret} "select 1"`,
    `git clone https://user:${secret}@host/r.git`,
    `printf '%s' "${secret}" > ~/token`,
  ]) {
    assert.ok(!String(classifyCommand(input).detail).includes('4f9a'), input)
  }
  assert.equal(classifyItem({ type: 'file_change', fileName: 'free text with spaces' }).detail, null)
})

test('the ticker names the action, but not a stale one', () => {
  const state = { working: true, action: 'edit', toolLabel: 'Editing a.js' }
  assert.equal(tickerAction(state), 'Editing a.js')
  assert.equal(tickerAction({ ...state, action: 'approval' }), ACTIONS.approval.label)
  assert.equal(tickerAction({ ...state, action: 'reply', toolLabel: ACTIONS.idle.label }), ACTIONS.reply.label)
  assert.equal(tickerAction({ ...state, action: 'think' }), null)
  assert.equal(tickerAction({ ...state, working: false }), null)
  assert.equal(actionLabel('git', null), ACTIONS.git.label)
})
