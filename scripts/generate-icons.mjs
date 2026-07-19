import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const crcTable = new Uint32Array(256).map((_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value >>> 0
})

function crc32(buffer) {
  let value = 0xffffffff
  for (const byte of buffer) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8)
  return (value ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type)
  const output = Buffer.alloc(data.length + 12)
  output.writeUInt32BE(data.length, 0)
  typeBuffer.copy(output, 4)
  data.copy(output, 8)
  output.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), output.length - 4)
  return output
}

function insideStar(x, y, cx, cy, outer, inner) {
  const angle = Math.atan2(y - cy, x - cx) + Math.PI / 2
  const radius = Math.hypot(x - cx, y - cy)
  const sector = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 5)
  const local = sector % 1
  const boundary = local < 0.5 ? outer + (inner - outer) * (local * 2) : inner + (outer - inner) * ((local - 0.5) * 2)
  return radius <= boundary
}

function makePng(size, maskable = false) {
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  const center = size / 2
  const cardRadius = size * (maskable ? 0.32 : 0.39)
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0
    for (let x = 0; x < size; x += 1) {
      const offset = y * stride + 1 + x * 4
      const dx = x - center
      const dy = y - center
      const inCard = Math.max(Math.abs(dx), Math.abs(dy)) < cardRadius || dx * dx + dy * dy < cardRadius * cardRadius * 1.25
      const inStar = insideStar(x, y, center, center, size * 0.23, size * 0.105)
      const color = inStar ? [255, 210, 84] : inCard ? [255, 255, 246] : [23, 107, 99]
      raw[offset] = color[0]
      raw[offset + 1] = color[1]
      raw[offset + 2] = color[2]
      raw[offset + 3] = 255
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/icon-192.png', makePng(192))
writeFileSync('public/icons/icon-512.png', makePng(512))
writeFileSync('public/icons/maskable-512.png', makePng(512, true))
