import test from 'node:test'
import assert from 'node:assert/strict'
import { getPaperMimeType, readPaperFile } from '../src/paperUpload.js'

test('recognizes supported image signatures regardless of the supplied MIME type', () => {
  assert.equal(getPaperMimeType(Uint8Array.from([0xff, 0xd8, 0xff])), 'image/jpeg')
  assert.equal(getPaperMimeType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png')
  assert.equal(getPaperMimeType(new TextEncoder().encode('RIFF1234WEBP')), 'image/webp')
  assert.equal(getPaperMimeType(new TextEncoder().encode('not an image')), null)
})

test('rejects unreadable content even when the MIME type is an image', async () => {
  const file = new Blob(['not an image'], { type: 'image/png' })
  await assert.rejects(readPaperFile(file), /valid JPG, PNG, or WebP/)
})
