import { inflateSync } from 'node:zlib'

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }

/** The size of a PNG, read without unpacking it. */
export function pngSize(buf) {
  if (buf.length < 45 || buf.toString('latin1', 0, 8) !== '\x89PNG\r\n\x1a\n' || buf.toString('latin1', 12, 16) !== 'IHDR') throw new Error('sheet.png is not a PNG picture. Export it again as PNG.')
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

const nearest = (left, up, corner) => {
  const guess = left + up - corner
  const [a, b, c] = [Math.abs(guess - left), Math.abs(guess - up), Math.abs(guess - corner)]
  return a <= b && a <= c ? left : b <= c ? up : corner
}

/** A PNG as { width, height, data } in RGBA, for Node. Every kind but interlaced and 16-bit ones. */
export function decodePng(buf) {
  const { width, height } = pngSize(buf)
  const [depth, type, interlaced] = [buf[24], buf[25], buf[28]]
  if (interlaced || depth > 8 || !CHANNELS[type]) throw new Error('sheet.png is saved in a way that cannot be read. Export it as a normal 8-bit PNG, without interlacing.')
  let [palette, alpha] = [Buffer.alloc(0), Buffer.alloc(0)]
  const packed = []
  for (let at = 8; at + 8 <= buf.length; ) {
    const size = buf.readUInt32BE(at)
    const name = buf.toString('latin1', at + 4, at + 8)
    const data = buf.subarray(at + 8, at + 8 + size)
    if (name === 'PLTE') palette = data
    if (name === 'tRNS') alpha = data
    if (name === 'IDAT') packed.push(data)
    at += size + 12
  }
  const perPixel = CHANNELS[type]
  const step = Math.max(1, (perPixel * depth) >> 3)
  const stride = Math.ceil((width * perPixel * depth) / 8)
  let raw
  try {
    raw = inflateSync(Buffer.concat(packed), { maxOutputLength: (stride + 1) * height })
  } catch {}
  if (raw?.length !== (stride + 1) * height) throw new Error('sheet.png is damaged. Export it again.')

  const data = new Uint8Array(width * height * 4)
  let above = new Uint8Array(stride)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let i = 0; i < stride; i++) {
      const left = i >= step ? line[i - step] : 0
      const corner = i >= step ? above[i - step] : 0
      line[i] += [0, left, above[i], (left + above[i]) >> 1, nearest(left, above[i], corner)][filter] ?? 0
    }
    above = line
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4
      const sample = n => (depth === 8 ? line[x * perPixel + n] : (line[(x * depth) >> 3] >> (8 - depth - ((x * depth) & 7))) & ((1 << depth) - 1))
      if (type === 3) {
        const at = sample(0)
        data.set([palette[at * 3], palette[at * 3 + 1], palette[at * 3 + 2], alpha[at] ?? 255], o)
      } else if (perPixel >= 3) {
        const [r, g, b] = [sample(0), sample(1), sample(2)]
        const isClear = type === 2 && alpha.length === 6 && r === alpha[1] && g === alpha[3] && b === alpha[5]
        data.set([r, g, b, perPixel === 4 ? sample(3) : isClear ? 0 : 255], o)
      } else {
        const value = sample(0)
        const gray = Math.round((value * 255) / ((1 << depth) - 1))
        data.set([gray, gray, gray, perPixel === 2 ? sample(1) : alpha.length === 2 && value === alpha[1] ? 0 : 255], o)
      }
    }
  }
  return { width, height, data }
}
