import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const path = name => fileURLToPath(new URL(name, import.meta.url))
const read = name => Bun.file(path(name)).text()
const bundle = await Bun.build({ entrypoints: [path('app.mjs')], target: 'browser', format: 'iife', minify: true })
if (!bundle.success) throw new AggregateError(bundle.logs, 'Night Shift build failed')
const script = (await bundle.outputs[0].text()).replaceAll(/<\/script/gi, '<\\/script')
const hash = createHash('sha256').update(script).digest('base64')
const css = await read('style.css')
const license = await read('../../LICENSE')
const page = (await read('page.html'))
  .replace('<html lang="en">', () => '<!--\n' + license.replaceAll('---', '') + '-->\n<html lang="en">')
  .replace('__HASH__', hash)
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => script)
const output = path('../../docs/night-shift.html')
await Bun.write(output, page)
console.log(`Open ${output} in a browser.`)
