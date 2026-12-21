import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultPageSize } from '../src/pageSizes.js'
import { defaultPosition, buildSheets } from '../src/studio.js'
import { styles } from '../src/handwriting.js'
import { clampPosition, getPositionLimits, getWritingBounds, pointerToPage } from '../src/textPosition.js'

test('pointer coordinates use page units at different preview sizes', () => {
  const small = pointerToPage({ x: 170, y: 220 }, { left: 10, top: 20, width: 320, height: defaultPageSize.height / 2 })
  const large = pointerToPage({ x: 330, y: 420 }, { left: 10, top: 20, width: 640, height: defaultPageSize.height })
  assert.deepEqual(small, { x: 320, y: 400 })
  assert.deepEqual(large, { x: 320, y: 400 })
})

test('positions stay within the writing area and preserve other settings', () => {
  const limits = getPositionLimits(defaultPosition)
  assert.deepEqual(clampPosition({ ...defaultPosition, left: -100, top: 9999 }), {
    ...defaultPosition, left: limits.left.min, top: limits.top.max,
  })
  assert.equal(clampPosition({ ...defaultPosition, left: 9999 }).left, limits.left.max)
})

test('writing bounds contain heading and body at different positions and styles', () => {
  for (const style of styles) {
    for (const title of ['', 'A heading']) {
      const position = { ...defaultPosition, left: 200, top: 250 }
      const [sheet] = buildSheets([{ id: 'one', body: 'Some writing on the page.' }], title, style, position)
      const bounds = getWritingBounds(sheet, position, style)
      assert.ok(bounds.x >= 0 && bounds.y >= 0)
      assert.ok(bounds.x + bounds.width <= defaultPageSize.width)
      assert.ok(bounds.y + bounds.height <= defaultPageSize.height)
      assert.ok(bounds.x < position.left && bounds.width > 80)
    }
  }
})
