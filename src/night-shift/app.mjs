import { ACTIONS } from '../activity.mjs'
import demo from '../../examples/night-shift.json' with { type: 'json' }
import { category, compileReplay, frameAt, readReplay, ReplayClock } from './replay.mjs'
import { office } from './office.mjs'

const $ = id => document.getElementById(id)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const compact = matchMedia('(max-width: 660px)')
const filters = [...$('filters').children]
const pad = n => String(n).padStart(2, '0')
const time = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60)
const percent = n => 100 * n / thread.duration + '%'

function element(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

let clock, thread, animation, selected, active, previous, next
let rooms, desks, entries
let filter = 'all'

function load(threads, isDemo) {
  clock = new ReplayClock(threads[0].duration)
  $('restore').hidden = isDemo
  $('source').textContent = isDemo ? 'Synthetic demo' : 'Local file'
  $('scrub').max = clock.duration
  $('duration').textContent = time(clock.duration)
  $('rate').value = clock.rate
  $('threads').replaceChildren()
  threads.forEach((one, i) => {
    const label = element('label')
    const input = element('input')
    input.type = 'radio'
    input.name = 'thread'
    input.checked = i === 0
    input.onchange = () => {
      label.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      selectThread(one)
    }
    const name = isDemo ? ['Release checks', 'Site preview'][i] : 'Thread ' + one.id
    label.append(input, icon('branch'), name)
    $('threads').append(label)
  })
  filter = 'all'
  selectThread(threads[0])
}

function selectThread(one) {
  thread = one
  $('count').textContent = thread.workers.length + (thread.workers.length === 1 ? ' worker' : ' workers')
  $('tip').hidden = true
  $('tip').textContent = ''
  $('status').textContent = ''
  buildOffice()
  buildTimeline()
  buildLog()
}

function buildOffice() {
  $('office').replaceChildren()
  rooms = []
  desks = []
  const limit = compact.matches ? (thread.workers.length === 4 ? 2 : 3) : 5
  for (let i = 0; i < thread.workers.length; i += limit) {
    const workers = thread.workers.slice(i, i + limit)
    const room = office(workers)
    rooms.push({ ...room, offset: i, size: workers.length })
    const names = element('div', 'desks')
    for (const worker of workers) {
      const desk = element('div')
      const name = element('strong', '', worker.name)
      const action = element('span')
      desk.append(name, ' ', element('small', '', worker.role), action)
      names.append(desk)
      desks.push(action)
    }
    $('office').append(room.canvas, names)
  }
}

function buildTimeline() {
  $('tracks').replaceChildren()
  for (const worker of thread.workers) {
    const track = element('div', 'track')
    for (const event of worker.events) {
      const bar = element('i', category(event))
      bar.style.left = percent(event.start)
      bar.style.width = percent((event.end ?? thread.duration) - event.start)
      track.append(bar)
    }
    $('tracks').append(track)
  }
  $('ruler').replaceChildren()
  const divisions = Math.min(thread.duration, 4)
  for (let i = 0; i <= divisions; i++) {
    const at = Math.round(i * thread.duration / divisions)
    $('ruler').append(element('span', '', time(at)))
  }
}

function detail({ worker, event, type }) {
  let text = worker.name + ' · ' + worker.role
  if (type === 'pause') {
    const end = event.end ?? thread.duration
    const length = end - event.start
    const duration = length % 3600 === 0 ? length / 3600 + 'h' : length % 60 === 0 ? length / 60 + 'm' : time(length)
    text += ' · ' + duration + (event.end === null ? ' open' : ' pause')
  } else if (type === 'retry') {
    const failure = worker.events.find(e => e.id === event.retryOf)
    text += ' · From ' + time(failure.end)
  } else if (event.retryOf !== undefined) text += ' · Retry ' + time(event.start)
  return text
}

function buildLog() {
  active = selected = null
  $('entries').replaceChildren()
  $('entries').scrollTop = 0
  const matches = {
    all: thread.log,
    outcome: thread.log.filter(m => m.outcome),
    pause: thread.log.filter(m => m.type === 'pause'),
  }
  const names = { all: 'All', outcome: 'Outcomes', pause: 'Pauses' }
  for (const button of filters) {
    const key = button.value
    button.setAttribute('aria-pressed', key === filter)
    button.textContent = names[key] + ' ' + matches[key].length
  }
  entries = matches[filter]
  $('empty').hidden = entries.length > 0
  $('empty').textContent = {
    all: 'No highlights in this thread.',
    outcome: 'No explicit results in this thread.',
    pause: 'No recorded pauses in this thread.',
  }[filter]
  for (const entry of entries) {
    const li = element('li')
    const button = element('button', entry.type)
    const label = element('span')
    label.append(element('strong', '', entry.label), element('small', '', detail(entry)))
    const symbol = { approved: 'passed', declined: 'failed', pause: 'pause-icon', retry: 'reset' }[entry.type] ?? entry.type
    const waiting = entry.type === 'pause' && entry.event.action === 'approval'
    button.append(icon(waiting ? 'approval' : symbol), label, element('time', '', time(entry.at)))
    button.onclick = () => {
      seek(entry.at, entry)
      if (matchMedia('(max-width: 905px)').matches || $('player').getBoundingClientRect().bottom < 0) {
        $('scrub').focus({ preventScroll: true })
        $('player').scrollIntoView({ block: 'start' })
      }
    }
    li.append(button)
    $('entries').append(li)
  }
  update()
}

function markLog(at) {
  const index = selected?.at === at ? entries.indexOf(selected) : entries.findLastIndex(e => e.at <= at)
  const current = entries[index]
  previous = entries[current?.at === at ? index - 1 : index]
  next = entries[index + 1]
  $('previous').disabled = !previous
  $('next-event').disabled = !next
  if (active === current) return
  const list = $('entries')
  list.querySelector('[aria-current]')?.removeAttribute('aria-current')
  active = current
  if (!current) {
    list.scrollTop = 0
    return
  }
  const row = list.children[index]
  row.firstChild.setAttribute('aria-current', 'true')
  if (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = row.offsetTop - 10
  }
}

function draw({ at, current, work, paused, retries }) {
  for (const room of rooms) room.draw(current.slice(room.offset, room.offset + room.size), at, motion.matches)
  desks.forEach((desk, index) => {
    const event = current[index]
    const label = event ? ACTIONS[event.action].label : 'No record'
    desk.className = event ? category(event) : 'absent'
    desk.textContent = event?.retryOf ? 'Retry · ' + label : label
  })
  $('elapsed').textContent = time(at)
  $('work').textContent = time(work)
  $('paused').textContent = time(paused)
  $('retries').textContent = retries
  $('scrub').value = at
  $('scrub').setAttribute('aria-valuetext', time(at) + ' of ' + time(thread.duration))
  $('head').style.left = percent(at)
  markLog(at)
}

function update() {
  cancelAnimationFrame(animation)
  const position = clock.read(performance.now())
  const ended = position >= thread.duration
  if (ended) clock.seek(thread.duration)
  const playing = clock.started !== null
  const label = playing ? 'Pause' : ended ? 'Replay' : 'Play'
  const play = $('play')
  if (play.lastElementChild.textContent !== label) {
    play.lastElementChild.textContent = label
    play.querySelector('use').setAttribute('href', playing ? '#pause-icon' : ended ? '#reset' : '#play-icon')
  }
  const seconds = Math.ceil(thread.duration / clock.rate)
  $('length').textContent = (seconds < 60 ? seconds + 's' : time(seconds)) + ' replay'
  draw(frameAt(thread, position))
  if (playing) animation = requestAnimationFrame(update)
}

function seek(at, entry = null) {
  selected = entry
  clock.seek(at)
  update()
  if (entry) $('status').textContent = time(entry.at) + ' · ' + entry.label + ' · ' + detail(entry)
}

function toggle() {
  if (clock.started !== null) seek(clock.read(performance.now()))
  else {
    selected = null
    clock.play(performance.now())
    update()
  }
}

$('play').onclick = toggle
$('previous').onclick = () => seek(previous.at, previous)
$('next-event').onclick = () => seek(next.at, next)
$('restart').onclick = () => seek(0)
$('rate').onchange = () => {
  clock.setRate(Number($('rate').value), performance.now())
  update()
}
$('scrub').oninput = () => seek($('scrub').valueAsNumber)
$('scrub').onpointermove = e => {
  const bounds = $('tracks').getBoundingClientRect()
  const at = Math.min(thread.duration, Math.max(0, Math.round((e.clientX - bounds.left) / bounds.width * thread.duration)))
  const i = Math.max(0, Math.min(desks.length - 1, Math.floor((e.clientY - bounds.top) * desks.length / bounds.height)))
  const event = frameAt(thread, at).current[i]
  const tip = $('tip')
  tip.hidden = false
  tip.textContent = time(at) + ' · ' + thread.workers[i].name + ' · ' + (event ? ACTIONS[event.action].label : 'No record')
  tip.style.left = `clamp(0px, calc(${percent(at)} - ${tip.offsetWidth / 2}px), 100% - ${tip.offsetWidth}px)`
}
$('scrub').onpointerleave = () => { $('tip').hidden = true }
for (const button of filters) button.onclick = () => {
  filter = button.value
  buildLog()
}
document.addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.querySelector('dialog[open]')) return
  if (e.target.closest('button,select,input:not([type=range])')) return
  e.preventDefault()
  toggle()
})
compact.onchange = () => { buildOffice(); update() }
motion.onchange = update

function show(id) {
  if (clock.started !== null) toggle()
  $(id).showModal()
}

$('help').onclick = () => show('guide')
$('load').onclick = () => show('importer')
for (const close of document.querySelectorAll('.close')) close.onclick = () => close.closest('dialog').close()
$('choose').onclick = () => $('file').click()
$('importer').onclose = () => {
  $('file').value = ''
  $('problem').textContent = ''
  $('choose').disabled = false
}
$('file').onchange = async () => {
  const file = $('file').files[0]
  if (!file) return
  $('choose').disabled = true
  try {
    const threads = await readReplay(file)
    if (!$('importer').open || $('file').files[0] !== file) return
    load(threads, false)
    $('importer').close()
    $('status').textContent = 'Loaded a local replay.'
    $('play').focus()
  } catch (error) {
    if (!$('importer').open || $('file').files[0] !== file) return
    $('problem').textContent = error.message
    $('file').value = ''
    $('choose').disabled = false
    $('choose').focus()
  }
}
function loadDemo() { load(compileReplay(demo), true) }
$('restore').onclick = () => { loadDemo(); $('play').focus() }
loadDemo()
