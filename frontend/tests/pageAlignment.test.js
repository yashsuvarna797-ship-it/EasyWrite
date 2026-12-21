import test from 'node:test'
import assert from 'node:assert/strict'
import { detectPageTilt } from '../src/detectPageTilt.js'
import { getAlignmentFrame, rotateVector, normalizeAngle } from '../src/pageAlignment.js'
import { getTextGeometry, clampPosition, defaultMargins } from '../src/textPosition.js'
import { defaultPosition, loadDraft, exampleDraft } from '../src/studio.js'
import { defaultPageSize } from '../src/pageSizes.js'

function linedImage(angle, width = 400, height = 500) {
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255)
  const slope = Math.tan(angle * Math.PI / 180)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const row = y - slope * (x - width / 2)
      const phase = ((row % 28) + 28) % 28
      if (phase < 2) {
        const index = (y * width + x) * 4
        pixels.fill(110, index, index + 3)
      }
    }
  }
  return pixels
}

for (const angle of [-8, 0, 6]) {
  test(`detects parallel notebook lines at ${angle} degrees`, () => {
    const detected = detectPageTilt(linedImage(angle), 400, 500)
    assert.notEqual(detected, null)
    assert.ok(Math.abs(detected - angle) <= 1, `Expected ${angle}, got ${detected}`)
  })
}

test('does not suggest a tilt for a blank image', () => {
  assert.equal(detectPageTilt(new Uint8ClampedArray(400 * 500 * 4).fill(255), 400, 500), null)
})

test('rotated writing frame stays inside fitted and cropped paper', () => {
  for (const area of [
    { x: 0, y: 0, width: 640, height: defaultPageSize.height },
    { x: 0, y: 270, width: 640, height: 360 },
  ]) {
    for (const angle of [-20, -5, 0, 5, 20]) {
      const alignment = { enabled: true, angle }
      const frame = getAlignmentFrame(area, alignment)
      const inner = frame.area
      for (const x of [inner.x, inner.x + inner.width]) {
        for (const y of [inner.y, inner.y + inner.height]) {
          const rotated = rotateVector(x - frame.cx, y - frame.cy, angle)
          assert.ok(rotated.x + frame.cx >= area.x - 0.001)
          assert.ok(rotated.x + frame.cx <= area.x + area.width + 0.001)
          assert.ok(rotated.y + frame.cy >= area.y - 0.001)
          assert.ok(rotated.y + frame.cy <= area.y + area.height + 0.001)
        }
      }
      const before = getTextGeometry(defaultPosition, area, defaultMargins)
      const after = getTextGeometry(defaultPosition, area, defaultMargins, alignment)
      assert.equal(after.textScale, before.textScale)
      assert.equal(after.lineSpacing, before.lineSpacing)
      const position = clampPosition({ ...defaultPosition, left: -1000, top: 5000 }, defaultPageSize, area, defaultMargins, alignment)
      assert.ok(position.left >= after.limits.left.min && position.top <= after.limits.top.max)
    }
  }
})

test('alignment is bounded and restored with drafts', () => {
  assert.equal(normalizeAngle(100), 20)
  const draft = loadDraft({ ...exampleDraft, pageAlignment: { enabled: true, angle: -4.5 } })
  assert.deepEqual(draft.pageAlignment, { enabled: true, angle: -4.5 })
  assert.deepEqual(loadDraft({ ...exampleDraft, pageAlignment: undefined }).pageAlignment, { enabled: false, angle: 0 })
})
