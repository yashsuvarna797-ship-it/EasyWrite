import test from 'node:test'
import assert from 'node:assert/strict'
import { getImageBounds, moveCrop, zoomCropAtPoint } from '../src/paperCrop.js'
import { defaultPaperCrop } from '../src/studio.js'
import { defaultPageSize, getPageSize } from '../src/pageSizes.js'

const { width, height } = defaultPageSize
const cropMode = { ...defaultPaperCrop, mode: 'crop' }

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.0001, `${actual} should be close to ${expected}`)
}

for (const image of [
  { width: 900, height: 1600 },
  { width: 1600, height: 900 },
  { width: 840, height: 1188 },
]) {
  test(`Fit shows the whole ${image.width} × ${image.height} image`, () => {
    const bounds = getImageBounds(image, defaultPaperCrop)
    assert.ok(bounds.x >= -0.0001 && bounds.y >= -0.0001)
    assert.ok(bounds.x + bounds.width <= width + 0.0001)
    assert.ok(bounds.y + bounds.height <= height + 0.0001)
    near(bounds.width / bounds.height, image.width / image.height)
    near(bounds.x * 2 + bounds.width, width)
    near(bounds.y * 2 + bounds.height, height)
  })
}

test('A4 Crop covers the page and keeps the original aspect ratio', () => {
  const image = { width: 900, height: 1600 }
  const bounds = getImageBounds(image, cropMode)
  assert.ok(bounds.width >= width - 0.0001)
  assert.ok(bounds.height >= height - 0.0001)
  near(bounds.width / bounds.height, 900 / 1600)
})

test('dragging and zooming cannot expose empty space in Crop mode', () => {
  const image = { width: 1600, height: 900 }
  const zoomed = zoomCropAtPoint(image, cropMode, 3, { x: width / 2, y: height / 2 })
  const moved = moveCrop(zoomed, getImageBounds(image, zoomed), 100000, -100000)
  const bounds = getImageBounds(image, moved)
  assert.ok(bounds.x <= 0.0001 && bounds.y <= 0.0001)
  assert.ok(bounds.x + bounds.width >= width - 0.0001)
  assert.ok(bounds.y + bounds.height >= height - 0.0001)
  assert.equal(moved.horizontal, 100)
  assert.equal(moved.vertical, -100)
})

test('zoom is anchored at the pointer when the edges permit it', () => {
  const image = { width: 840, height: 1188 }
  const point = { x: width / 2 + 20, y: height / 2 - 30 }
  const oldBounds = getImageBounds(image, cropMode)
  const zoomed = zoomCropAtPoint(image, cropMode, 2, point)
  const newBounds = getImageBounds(image, zoomed)
  near((point.x - oldBounds.x) / oldBounds.width, (point.x - newBounds.x) / newBounds.width)
  near((point.y - oldBounds.y) / oldBounds.height, (point.y - newBounds.y) / newBounds.height)
})

test('A4 uses standard print dimensions', () => {
  assert.equal(defaultPageSize.widthMm, 210)
  assert.equal(defaultPageSize.heightMm, 297)
  near(width / height, 210 / 297)
  assert.equal(defaultPageSize.pixelWidth, 2480)
  assert.equal(defaultPageSize.pixelHeight, 3508)
  assert.deepEqual(getPageSize('unknown'), defaultPageSize)
})
