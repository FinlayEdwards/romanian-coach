// Generates the app icons (flag stripes + speech bubble) as PNGs with no deps.
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}

const BLUE = [0, 43, 127], YELLOW = [252, 209, 22], RED = [206, 17, 38], WHITE = [255, 255, 255], INK = [0, 43, 127]

function pixel(x, y) {
  // background stripes
  let col = x < 1 / 3 ? BLUE : x < 2 / 3 ? YELLOW : RED
  // speech bubble: rounded rect + tail
  const bx0 = 0.2, bx1 = 0.8, by0 = 0.24, by1 = 0.66, r = 0.12
  const cx = Math.min(Math.max(x, bx0 + r), bx1 - r), cy = Math.min(Math.max(y, by0 + r), by1 - r)
  const inRect = (x - cx) ** 2 + (y - cy) ** 2 <= r * r
  // tail: triangle (0.3,0.62) (0.46,0.62) (0.28,0.8)
  const sign = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
  const pt = [x, y], a = [0.3, 0.6], b = [0.48, 0.6], c = [0.27, 0.8]
  const d1 = sign(pt, a, b), d2 = sign(pt, b, c), d3 = sign(pt, c, a)
  const inTri = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
  if (inRect || inTri) col = WHITE
  // three dots inside the bubble
  for (const dx of [0.36, 0.5, 0.64]) if ((x - dx) ** 2 + (y - 0.45) ** 2 <= 0.045 ** 2) col = INK
  return col
}

function png(size) {
  const SS = 3 // supersampling for smooth edges
  const raw = Buffer.alloc((size * 3 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0]
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const c = pixel((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size)
        acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]
      }
      const o = y * (size * 3 + 1) + 1 + x * 3
      for (let i = 0; i < 3; i++) raw[o + i] = Math.round(acc[i] / (SS * SS))
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), png(size))
}
console.log('icons written')
