import { T3BC_ENGINE as engine } from '../vendor-browser-entry.mjs'
import { leadParts, paintParts, stillAt } from '../renderer/actions.js'

const HEIGHT = 156
const DESK = 128
const stroll = engine.IDLES.findIndex(idle => idle.id === 'stroll')

/** The city and the room are a single, still piece of pixel art behind the action sprites. */
function scenery(width, seats) {
  const scene = document.createElement('canvas')
  scene.width = width
  scene.height = HEIGHT
  const ctx = scene.getContext('2d')
  function box(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  // Fixed star field and windows, including after a seek or a change of thread.
  let seed = 42
  const pick = n => (seed = seed * 16807 % 2147483647) % n
  const sky = ['#171940', '#202353', '#2a2c65', '#343675', '#424082', '#584b90', '#745997', '#996899', '#c67a99']
  sky.forEach((color, i) => box(0, 11 * i, width, 11, color))
  for (let i = 0; i < width / 5; i++) {
    const x = pick(width)
    const y = pick(61)
    if (i % 11 === 0) {
      box(x - 1, y, 3, 1, '#d7d3ff')
      box(x, y - 2, 1, 5, '#d7d3ff')
    } else box(x, y, 1, 1, ['#9a94cd', '#fff1bf', '#a7bafa'][i % 3])
  }
  const moon = Math.round(width * 0.78)
  for (let y = -13; y <= 13; y++) {
    const edge = Math.round(Math.sqrt(169 - y * y))
    const cut = Math.abs(y + 5) > 12 ? edge : 7 - Math.round(Math.sqrt(144 - (y + 5) ** 2))
    box(moon - edge, 29 + y, Math.max(0, Math.min(edge, cut) + edge + 1), 1, '#ffdf94')
  }
  for (let i = 0; i < 13; i++) {
    const x = pick(width)
    const y = 42 + pick(32)
    box(x, y, 22 + pick(22), 2, '#df92b34d')
    box(x + 6, y - 2, 11 + pick(9), 2, '#df92b34d')
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -3; x < width;) {
      const w = 11 + pick(21)
      const y = 54 + layer * 12 + pick(30)
      const color = layer ? '#1a2347' : '#3b3970'
      box(x, y, w, 102 - y, color)
      box(x + 3, y - 3, w - 8, 4, color)
      if (pick(4) === 0) {
        box(x + 6, y - 14, 1, 12, color)
        box(x + 6, y - 15, 1, 2, '#ff8796')
      }
      for (let wy = y + 4; wy < 101; wy += 5) {
        for (let wx = x + 3; wx < x + w - 2; wx += 5) {
          if (pick(3)) box(wx, wy, 2, 2, ['#6964a2', '#f3b087', '#55568b', '#fcd6a0', '#7976bb'][pick(5)])
        }
      }
      x += w + pick(3)
    }
  }

  // Window frames, deep sill and wood panelling.
  const ink = '#111731'
  box(0, 0, width, 4, ink)
  for (let i = 0; i <= 6; i++) {
    const x = i * width / 6
    box(x - 3, 0, 6, 103, ink)
    box(x + 2, 4, 1, 98, '#3d4165')
    box(x - 8, 4, 5, 95, '#17193945')
  }
  box(0, 0, 8, 105, ink)
  box(width - 8, 0, 8, 105, ink)
  box(0, 99, width, 3, ink)
  box(0, 102, width, 3, '#69516b')
  box(0, 105, width, 21, '#242039')
  for (let x = 0; x < width; x += 12) box(x, 108, 1, 18, '#332a42')

  function lamp(x) {
    box(x - 1, 0, 2, 18, '#100f21')
    box(x - 5, 14, 10, 4, '#92504b')
    box(x - 9, 17, 18, 5, '#d86f4e')
    box(x - 12, 20, 24, 4, '#ea885b')
    box(x - 8, 18, 4, 2, '#ffc07a')
    box(x - 13, 23, 26, 2, '#ffcd79')
    box(x - 7, 25, 14, 2, '#fff1bb')
    for (let y = 25; y < 122; y += 3) {
      const r = 12 + Math.floor((y - 25) / 3)
      box(x - r, y, r * 2, 3, `rgba(255,180,88,${(125 - y) / 450})`)
    }
  }
  lamp(width / 6 - 17)
  lamp(width * 5 / 6 + 17)

  // Shared worktop. Cabinet fronts sit below the feet of the performers.
  box(0, 121, width, 8, '#bd7058')
  box(0, 124, width, 4, '#dd9069')
  box(0, DESK, width, 3, '#ffbf84')
  box(0, 131, width, 5, '#995346')
  box(0, 136, width, 20, '#17172b')
  for (let i = 0; i < seats; i++) {
    const center = width * (i + 0.5) / seats
    box(center - 50, 125, 100, 3, '#82474d')
    box(center - 49, 136, 98, 20, '#3b2b40')
    box(center - 48, 139, 96, 2, '#77505a')
    box(center - 48, 141, 96, 11, '#503345')
    box(center - 12, 144, 24, 4, '#241d34')
    box(center - 11, 144, 22, 2, '#c38265')
  }
  function plant(x, y) {
    box(x - 1, y - 26, 2, 21, '#44876f')
    for (const [i, direction] of [-1, 1, -1, 1, -1].entries()) {
      const leaf = y - 11 - i * 4
      const reach = 10 - i
      for (let j = 0; j < reach; j++) box(x + j * direction - 1, leaf - (j >> 1), 3, j > reach - 3 ? 2 : 4,
        i % 2 ? '#54bd91' : '#388976')
      box(x + (reach - 2) * direction, leaf - (reach >> 1), 2, 2, '#84e2ab')
    }
    box(x - 7, y - 10, 14, 3, '#ff996b')
    box(x - 6, y - 7, 12, 7, '#b5554e')
    box(x - 5, y - 7, 4, 6, '#e77b58')
  }
  plant(15, DESK)
  plant(width - 15, DESK)
  for (let i = 1; i < seats; i++) {
    const x = width * i / seats
    if (i % 2) {
      box(x + 3, 118, 6, 7, '#efd3a3')
      box(x + 4, 120, 3, 3, '#38273a')
      box(x - 6, 116, 11, 12, '#ca7765')
      box(x - 6, 116, 9, 11, '#ffe3b5')
      box(x - 5, 117, 8, 2, '#543139')
    } else {
      for (const [j, color] of ['#5988ae', '#db736b', '#93b79d'].entries()) {
        box(x - 10 + j, 124 - j * 4, 20, 4, color)
        box(x - 6 + j, 125 - j * 4, 15, 2, '#f6d8aa')
      }
    }
  }
  return scene
}

export function office(workers) {
  const width = Math.max(3, workers.length) * 144
  const room = scenery(width, workers.length)
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = width * 2
  canvas.height = HEIGHT * 2
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  function draw(events, at, reduced) {
    ctx.drawImage(room, 0, 0, canvas.width, canvas.height)
    workers.forEach(({ avatar }, index) => {
      const event = events[index]
      if (!event) return
      const { action, start } = event
      const age = at - start
      // Start on a recognizable drawing when jumping straight to the plan or the approval wait.
      const phase = action === 'approval' ? stillAt(action) : action === 'plan' ? stillAt(action) / 2 : 0
      const t = reduced ? stillAt(action) : phase + Math.floor(age / 12)
      const idle = action === 'idle' && !reduced
        ? { which: stroll, t: Math.floor(age / 6) % engine.IDLES[stroll].lasts, into: 1, free: 0 }
        : undefined
      const parts = leadParts(engine, {
        avatar, idle, pose: { action, t: action === 'done' ? t % 40 : t },
        isBlinking: !reduced && (t + 13 * index) % 61 === 47,
      })
      const center = width * (index + 0.5) / workers.length
      const origin = ['idle', 'done', 'refused'].includes(action) ? 36 : 55
      paintParts(ctx, engine, parts, { left: (center - origin) * 2, top: (DESK - engine.HEIGHT) * 2, scale: 2 })
    })
  }
  return { canvas, draw }
}
