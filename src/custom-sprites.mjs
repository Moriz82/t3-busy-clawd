import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, rmdirSync, statSync, watch, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { ACTIONS } from './activity.mjs'
import { BUILTIN_AVATARS } from './avatars/index.js'
import { decodePng, pngSize } from './avatars/png-decode.mjs'
import { getConfigPath } from './config.mjs'

/**
 * Sprites of the user's own: a folder for each in <config dir>/sprites, with a sprite.json and, for a sheet, a sheet.png.
 * What goes in them is explained in docs/SPRITES.md. Every message here is for someone who has never written code.
 */

export const LIMITS = { sprites: 60, manifestBytes: 64 * 1024, pngBytes: 512 * 1024, frame: [8, 96], frames: 32, side: 4096, pixels: 4_000_000, artWide: 48, artHigh: 40 }
const MANIFEST = 'sprite.json'
const SHEET = 'sheet.png'
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const COLOR = /^#[0-9a-f]{6}$/i
const RESERVED = new Set(['auto', 'none', ...BUILTIN_AVATARS.map(({ id }) => id)])
/** What a row of a sheet can be for: any action, or any scene, which covers all the actions drawn on it. */
export const ROW_NAMES = [...new Set([...Object.keys(ACTIONS), ...Object.values(ACTIONS).map(({ scene }) => scene)])]

export const spritesDir = () => join(dirname(getConfigPath()), 'sprites')

class SpriteError extends Error {}
const fail = message => {
  throw new SpriteError(message)
}

export function checkId(id) {
  if (typeof id !== 'string' || !ID.test(id)) fail('The folder name may only have small letters, digits and dashes, 40 at most, such as "my-robot".')
  if (RESERVED.has(id)) fail(`"${id}" is a built-in character. Give yours another name.`)
  return id
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const wholeNumber = (value, name, [least, most]) =>
  Number.isInteger(value) && value >= least && value <= most ? value : fail(`"${name}" has to be a whole number from ${least} to ${most}. Now it is ${JSON.stringify(value) ?? 'missing'}.`)
/** The six-digit form of a color, or a message that says where the wrong one is. */
const color = (value, name) => {
  if (typeof value === 'string' && /^#[0-9a-f]{3}$/i.test(value)) return `#${[...value.slice(1)].map(ch => ch + ch).join('')}`.toLowerCase()
  if (typeof value !== 'string' || !COLOR.test(value)) fail(`The color "${name}" has to look like "#ff8800". Now it is ${JSON.stringify(value) ?? 'missing'}.`)
  return value.toLowerCase()
}
const darker = hex => `#${[1, 3, 5].map(at => Math.round(parseInt(hex.slice(at, at + 2), 16) * 0.78).toString(16).padStart(2, '0')).join('')}`

function readSkin({ colors, art = [], dot = 2 }) {
  if (!isObject(colors)) fail('"colors" is missing. It needs at least "body", such as "colors": { "body": "#5aa9e6" }.')
  if (dot !== 1 && dot !== 2) fail('"dot" has to be 1 or 2. Leave it out for 2.')
  const inks = {}
  for (const [name, value] of Object.entries(colors)) {
    if (!['body', 'hands', 'eyes'].includes(name) && !/^[a-zA-Z0-9]$/.test(name)) fail(`"${name}" is not a color that can be used. Use "body", "hands", "eyes", or a single letter or digit for the picture.`)
    inks[name] = color(value, name)
  }
  if (!inks.body) fail('"colors" needs a "body", the main color, such as "#5aa9e6".')
  inks.hands ??= darker(inks.body)

  if (!Array.isArray(art) || art.some(line => typeof line !== 'string')) fail('"art" has to be a list of lines, each in quotes, with a comma between them.')
  if (art.length > 0) {
    const wide = art[0].length
    const body = 24 / dot
    if (art.length > LIMITS.artHigh || wide > LIMITS.artWide) fail(`The picture in "art" may have ${LIMITS.artHigh} lines of ${LIMITS.artWide} characters at most.`)
    art.forEach((line, i) => {
      if (line.length !== wide) fail(`Line ${i + 1} of "art" has ${line.length} characters and the first line has ${wide}. All lines need the same length: fill up with dots.`)
      const odd = [...line].find(ch => !'.#@_-'.includes(ch) && !Object.hasOwn(inks, ch))
      if (odd !== undefined) fail(`Line ${i + 1} of "art" uses "${odd}", which has no color. Add "${odd}" to "colors", or use "." for empty.`)
    })
    if (wide < body || wide % 2 !== 0) fail(`The lines in "art" need an even number of characters, ${body} or more: the body is the middle ${body}. Now it is ${wide}.`)
    if (!art.some(line => /[#@_]/.test(line))) fail('"art" shows no body. Draw it with "#": the first line with one is the top of the head.')
  }
  return { colors: inks, art, dot }
}

function readSheet({ frameWidth, frameHeight, rows, fps = 6, dot, hat }, png) {
  if (!png) fail('sheet.png is missing. Put the picture next to sprite.json.')
  if (png.length > LIMITS.pngBytes) fail(`sheet.png is ${Math.ceil(png.length / 1024)} KB. The most is ${LIMITS.pngBytes / 1024} KB.`)
  wholeNumber(frameWidth, 'frameWidth', LIMITS.frame)
  wholeNumber(frameHeight, 'frameHeight', LIMITS.frame)
  wholeNumber(fps, 'fps', [1, 10])
  if (dot !== undefined && ![0.5, 1, 2].includes(dot)) fail('"dot" has to be 0.5, 1 or 2. Leave it out to have the size picked for you.')
  for (const spot of hat === undefined ? [] : isObject(hat) ? Object.values(hat) : [hat]) {
    const isInside = Array.isArray(spot) && spot.length === 2 && spot.every(Number.isFinite) && spot[0] >= 0 && spot[0] <= frameWidth && spot[1] >= 0 && spot[1] <= frameHeight
    if (!isInside) fail('"hat" is the middle of the top of the head in a frame, as [across, down], such as [12, 4].')
  }
  const { width, height } = pngSize(png)
  if (width > LIMITS.side || height > LIMITS.side || width * height > LIMITS.pixels) fail(`sheet.png is ${width} by ${height} pixels, which is too big. Save it at its real size, without enlarging it.`)
  if (rows === undefined) {
    if (height !== frameHeight) fail(`sheet.png is ${height} pixels high, which is more than one row of ${frameHeight}. Say what each row is for, such as "rows": { "idle": 4, "code": 4 }.`)
    rows = { idle: Math.min(LIMITS.frames, Math.floor(width / frameWidth)) }
  }
  if (!isObject(rows) || Object.keys(rows).length === 0) fail('"rows" lists the rows from top to bottom with how many frames each has, such as { "idle": 4, "code": 4 }.')
  for (const [name, frames] of Object.entries(rows)) {
    if (!ROW_NAMES.includes(name)) fail(`"${name}" is not something a row can be for. Use one of: ${ROW_NAMES.join(', ')}.`)
    wholeNumber(frames, `rows.${name}`, [1, LIMITS.frames])
  }
  if (!Object.hasOwn(rows, 'idle')) fail('"rows" needs an "idle" row. It is used for everything that has no row of its own.')
  const [wide, high] = [Math.max(...Object.values(rows)) * frameWidth, Object.keys(rows).length * frameHeight]
  if (width < wide || height < high) fail(`sheet.png is ${width} by ${height} pixels, but these rows and frames need ${wide} by ${high}. Check "frameWidth", "frameHeight" and "rows".`)
  const image = decodePng(png)
  for (let y = 0; y < frameHeight; y++) for (let x = 0; x < frameWidth; x++) if (image.data[((Object.keys(rows).indexOf('idle') * frameHeight + y) * width + x) * 4 + 3] >= 128) return { frameWidth, frameHeight, rows, fps, ...(dot && { dot }), ...(hat && { hat }) }
  return fail('The first "idle" frame is empty. Check "frameWidth" and "frameHeight", and that the background is see-through but the character is not.')
}

/** Checks a manifest and its picture, and answers the sprite as the bridge sends it. Throws a message anyone can act on. */
export function readSprite(id, manifest, png = null) {
  checkId(id)
  if (!isObject(manifest)) fail('sprite.json has to start with { and end with }.')
  const { type, name = id, about = '' } = manifest
  if (type !== 'skin' && type !== 'sheet') fail('"type" has to be "skin" (colors and a text picture) or "sheet" (a PNG).')
  if (typeof name !== 'string' || !name.trim() || name.length > 40) fail('"name" has to be text of 40 characters at most.')
  if (typeof about !== 'string' || about.length > 140) fail('"about" has to be text of 140 characters at most.')
  const clean = type === 'skin' ? readSkin(manifest) : readSheet(manifest, png)
  const sprite = { id, name: name.trim(), about: about.trim(), type, manifest: clean, png: type === 'sheet' ? png.toString('base64') : null }
  return { ...sprite, rev: createHash('sha1').update(JSON.stringify(sprite)).digest('hex').slice(0, 12) }
}

export function parseManifest(text) {
  try {
    return JSON.parse(text)
  } catch (err) {
    return fail(`sprite.json is not written correctly: ${err.message}. Look for a missing comma or quote just before that place, or a comma after the last item.`)
  }
}

/** One sprite from its folder. */
export function loadSprite(id, dir = spritesDir()) {
  checkId(id)
  const read = (name, most, what) => {
    const path = join(dir, id, name)
    if (!existsSync(path)) return null
    const { size } = statSync(path)
    return size > most ? fail(`${name} is ${Math.ceil(size / 1024)} KB. The most is ${most / 1024} KB.${what}`) : readFileSync(path)
  }
  const manifest = read(MANIFEST, LIMITS.manifestBytes, '') ?? fail(`There is no sprite.json in ${join(dir, id)}.`)
  return readSprite(id, parseManifest(manifest.toString('utf8').replace(/^\uFEFF/, '')), read(SHEET, LIMITS.pngBytes, ' Save it at its real size, without enlarging it.'))
}

/** All there are, and what is wrong with the ones that cannot be used. */
export function loadSprites(dir = spritesDir()) {
  const [sprites, problems] = [[], []]
  const ids = existsSync(dir) ? readdirSync(dir).filter(name => !name.startsWith('.') && statSync(join(dir, name), { throwIfNoEntry: false })?.isDirectory()).sort() : []
  ids.forEach((id, i) => {
    try {
      if (i >= LIMITS.sprites) fail(`There are more than ${LIMITS.sprites} sprites. Remove some to use this one.`)
      sprites.push(loadSprite(id, dir))
    } catch (err) {
      problems.push({ id, message: err instanceof SpriteError ? err.message : `This sprite could not be read: ${err.message}` })
    }
  })
  return { dir, sprites, problems }
}

const idFrom = name =>
  String(name ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '') || 'sprite'

/** Checks a sprite and then writes it, over one with the same id. Without an id it goes by its name. `png` is a Buffer, or base64 with or without its data: prefix. */
export function addSprite({ manifest, png, id = idFrom(manifest?.name) }, dir = spritesDir()) {
  const picture = typeof png === 'string' ? Buffer.from(png.replace(/^data:image\/png;base64,/, ''), 'base64') : (png ?? null)
  const sprite = readSprite(id, manifest, picture)
  const text = `${JSON.stringify(manifest, null, 2)}\n`
  if (text.length > LIMITS.manifestBytes) fail(`sprite.json is too long. The most is ${LIMITS.manifestBytes / 1024} KB.`)
  mkdirSync(join(dir, id), { recursive: true })
  if (sprite.type === 'sheet') writeFileSync(join(dir, id, SHEET), picture)
  else rmSync(join(dir, id, SHEET), { force: true })
  writeFileSync(join(dir, id, MANIFEST), text)
  return sprite
}

/** Takes away the two files a sprite is made of. Anything else in its folder stays, and so does the folder then. */
export function removeSprite(id, dir = spritesDir()) {
  // A folder with a wrong name can be cleared too, as long as it is one right in here.
  if (typeof id !== 'string' || !/^[\w-][\w. -]*$/.test(id)) fail('That is not the name of a sprite.')
  const folder = join(dir, id)
  if (!existsSync(folder)) return false
  for (const name of [MANIFEST, SHEET]) rmSync(join(folder, name), { force: true })
  if (readdirSync(folder).length === 0) rmdirSync(folder)
  return true
}

/** Calls back shortly after anything in the sprites folder changes. Answers how to stop. */
export function watchSprites(onChange, dir = spritesDir()) {
  const watchers = new Map()
  let timer = null
  const look = () => {
    const folders = existsSync(dir) ? [dir, ...readdirSync(dir, { withFileTypes: true }).filter(one => one.isDirectory()).map(one => join(dir, one.name))] : []
    const wanted = new Set([dirname(dir), ...folders].filter(existsSync))
    for (const [path, watcher] of watchers) {
      if (wanted.has(path)) continue
      watcher.close()
      watchers.delete(path)
    }
    for (const path of wanted) {
      if (watchers.has(path)) continue
      // The settings are saved in the folder above this one.
      const watcher = watch(path, { persistent: false }, (_, name) => (path !== dirname(dir) || name === 'sprites') && soon())
      watcher.on('error', () => {
        watcher.close()
        watchers.delete(path)
      })
      watchers.set(path, watcher)
    }
  }
  const soon = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      look()
      onChange()
    }, 150)
  }
  look()
  return {
    look,
    close() {
      clearTimeout(timer)
      watchers.forEach(watcher => watcher.close())
    },
  }
}

/** A sprite to start from, that looks like something at once. */
const STARTER_SKIN = {
  type: 'skin',
  name: 'My sprite',
  about: 'A mint cat with a bell.',
  colors: { body: '#6fcfb0', hands: '#48a88a', a: '#48a88a', b: '#f7c6d0', c: '#f2bd4b' },
  art: ['.a........a.', 'aaa......aaa', 'abaa....aaba', '############', '############', '##@######@##', '##@######@##', '#####bb#####', '############', '-----cc-----'],
}
const STARTER_SHEET = { type: 'sheet', name: 'My sprite', about: 'A little ghost.', frameWidth: 24, frameHeight: 24, fps: 5, rows: { idle: 4, code: 4 }, hat: [12, 3] }

/** Puts a working starter in place and answers its folder. */
export function createStarter(id, { isSheet = false, picture } = {}, dir = spritesDir()) {
  checkId(id)
  if (existsSync(join(dir, id))) fail(`There is already a folder ${join(dir, id)}. Pick another name.`)
  const name = id.split('-').filter(Boolean).map(word => word[0].toUpperCase() + word.slice(1)).join(' ')
  addSprite(isSheet ? { id, manifest: { ...STARTER_SHEET, name }, png: picture } : { id, manifest: { ...STARTER_SKIN, name } }, dir)
  return join(dir, id)
}
