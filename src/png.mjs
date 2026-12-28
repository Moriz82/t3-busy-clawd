import { deflateSync } from 'node:zlib'

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

const CRC_TABLE = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
  let c = i
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  }
  CRC_TABLE[i] = c >>> 0
}

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.allocUnsafe(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const body = Buffer.concat([typeBuf, data])
  const crcBuf = Buffer.allocUnsafe(4)
  crcBuf.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([lenBuf, body, crcBuf])
}

/**
 * Parse a CSS hex color (#rgb, #rrggbb, #rrggbbaa) into [r, g, b, a].
 */
export function parseHexColor(color) {
  let hex = color.trim()
  if (hex.startsWith('#')) hex = hex.slice(1)
  if (hex.length === 3) {
    return [
      parseInt(hex[0] + hex[0], 16),
      parseInt(hex[1] + hex[1], 16),
      parseInt(hex[2] + hex[2], 16),
      255,
    ]
  }
  if (hex.length === 6) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      255,
    ]
  }
  if (hex.length === 8) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      parseInt(hex.slice(6, 8), 16),
    ]
  }
  throw new Error(`Unsupported color format: ${color}`)
}

/**
 * Encode an RGBA Uint8Array (width * height * 4) into a compact PNG Buffer.
 * Automatically uses 8-bit indexed palette PNG (colorType 3 + tRNS) when <= 256 colors,
 * falling back to RGBA PNG (colorType 6) otherwise.
 */
export function encodePng(width, height, rgba) {
  const palette = []
  const paletteIndex = new Map()
  // Always reserve index 0 for fully transparent pixels.
  palette.push([0, 0, 0, 0])
  paletteIndex.set(0, 0)

  let canIndex = true
  const indexed = new Uint8Array(width * height)
  for (let p = 0; p < width * height; p++) {
    const o = p * 4
    const a = rgba[o + 3]
    const r = a === 0 ? 0 : rgba[o]
    const g = a === 0 ? 0 : rgba[o + 1]
    const b = a === 0 ? 0 : rgba[o + 2]
    const key = ((r << 24) | (g << 16) | (b << 8) | a) >>> 0
    let idx = paletteIndex.get(key)
    if (idx === undefined) {
      if (palette.length >= 256) {
        canIndex = false
        break
      }
      idx = palette.length
      palette.push([r, g, b, a])
      paletteIndex.set(key, idx)
    }
    indexed[p] = idx
  }

  const ihdr = Buffer.allocUnsafe(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = canIndex ? 3 : 6 // indexed vs RGBA
  ihdr[10] = 0 // compression
  ihdr[11] = 0 // filter
  ihdr[12] = 0 // interlace

  const chunks = [PNG_SIGNATURE, makeChunk('IHDR', ihdr)]

  if (canIndex) {
    const plte = Buffer.allocUnsafe(palette.length * 3)
    const trns = Buffer.allocUnsafe(palette.length)
    let lastTranslucent = -1
    for (let i = 0; i < palette.length; i++) {
      const [r, g, b, a] = palette[i]
      plte[i * 3] = r
      plte[i * 3 + 1] = g
      plte[i * 3 + 2] = b
      trns[i] = a
      if (a < 255) lastTranslucent = i
    }
    chunks.push(makeChunk('PLTE', plte))
    if (lastTranslucent >= 0) {
      chunks.push(makeChunk('tRNS', trns.subarray(0, lastTranslucent + 1)))
    }
    const stride = width + 1
    const raw = Buffer.allocUnsafe(height * stride)
    for (let y = 0; y < height; y++) {
      raw[y * stride] = 0 // filter type None
      raw.set(indexed.subarray(y * width, (y + 1) * width), y * stride + 1)
    }
    const compressed = deflateSync(raw, { level: 9 })
    chunks.push(makeChunk('IDAT', compressed))
  } else {
    const stride = width * 4 + 1
    const raw = Buffer.allocUnsafe(height * stride)
    for (let y = 0; y < height; y++) {
      raw[y * stride] = 0
      raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * stride + 1)
    }
    const compressed = deflateSync(raw, { level: 9 })
    chunks.push(makeChunk('IDAT', compressed))
  }

  chunks.push(makeChunk('IEND', Buffer.alloc(0)))
  return Buffer.concat(chunks)
}
