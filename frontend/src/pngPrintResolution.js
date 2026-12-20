// PNG's optional pHYs chunk records the intended print resolution.
function crc32(bytes) {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function resolutionChunk(dpi) {
  const chunk = new Uint8Array(21)
  const view = new DataView(chunk.buffer)
  const pixelsPerMetre = Math.round(dpi / 0.0254)

  view.setUint32(0, 9)
  chunk.set([112, 72, 89, 115], 4) // pHYs
  view.setUint32(8, pixelsPerMetre)
  view.setUint32(12, pixelsPerMetre)
  chunk[16] = 1 // Units are metres.
  view.setUint32(17, crc32(chunk.subarray(4, 17)))
  return chunk
}

export async function withPrintResolution(png, dpi) {
  const bytes = new Uint8Array(await png.arrayBuffer())
  const view = new DataView(bytes.buffer)
  const parts = [png.slice(0, 8)]

  // Keep all image data intact, replacing any existing resolution chunk.
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset)
    const end = offset + length + 12
    if (end > bytes.length) throw new Error('Invalid PNG')
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8))

    if (type !== 'pHYs') parts.push(png.slice(offset, end))
    if (type === 'IHDR') parts.push(resolutionChunk(dpi))
    offset = end
  }

  return new Blob(parts, { type: 'image/png' })
}
