import test from 'node:test'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { withPrintResolution } from '../src/pngPrintResolution.js'

function readChunks(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const chunks = []
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset)
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8))
    chunks.push({ type, data: bytes.slice(offset + 8, offset + 8 + length) })
    offset += length + 12
  }
  return chunks
}

test('print metadata is replaced without changing PNG image data', async () => {
  const original = new Blob([Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXcAAAAASUVORK5CYII=',
    'base64',
  )])
  const first = await withPrintResolution(original, 96)
  const result = await withPrintResolution(first, 300)
  const originalChunks = readChunks(new Uint8Array(await original.arrayBuffer()))
  const resultChunks = readChunks(new Uint8Array(await result.arrayBuffer()))
  const resolution = resultChunks.filter(chunk => chunk.type === 'pHYs')

  assert.equal(resolution.length, 1)
  const values = new DataView(resolution[0].data.buffer)
  assert.equal(values.getUint32(0), 11811)
  assert.equal(values.getUint32(4), 11811)
  assert.equal(values.getUint8(8), 1)
  assert.deepEqual(
    resultChunks.filter(chunk => chunk.type !== 'pHYs'),
    originalChunks.filter(chunk => chunk.type !== 'pHYs'),
  )
})
