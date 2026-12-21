import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultPageSize } from '../src/pageSizes.js'
import { styles, measure } from '../src/handwriting.js'
import { buildSheets, defaultPosition, defaultPaperCrop } from '../src/studio.js'
import { clampPosition, getLineX, getTextGeometry, getWritingArea, getWritingBounds } from '../src/textPosition.js'

for (const image of [{ width: 900, height: 1600 }, { width: 1600, height: 900 }]) {
  test(`Fit keeps text inside the visible ${image.width} × ${image.height} image`, () => {
    const draft = { paper: 'custom', customPaper: image, paperCrop: defaultPaperCrop }
    const area = getWritingArea(draft)
    const position = clampPosition({ ...defaultPosition, left: -500, top: -500 }, defaultPageSize, area)
    const geometry = getTextGeometry(position, area)
    assert.ok(position.left >= area.x)
    assert.ok(position.top >= area.y + geometry.titleOffset)
    const [sheet] = buildSheets([{ id: 'one', body: 'A line of handwriting. '.repeat(10) }], 'Heading', styles[0], position, defaultPageSize, {
      area, alignment: 'center',
    })
    const bounds = getWritingBounds(sheet, position, styles[0])
    assert.ok(bounds.x >= area.x && bounds.y >= area.y)
    assert.ok(bounds.x + bounds.width <= area.x + area.width + 0.001)
    assert.ok(bounds.y + bounds.height <= area.y + area.height + 0.001)
    for (const line of sheet.lines) {
      const x = getLineX(line, styles[0], sheet.textScale, position.left, geometry.right, 'center')
      assert.ok(x + measure(line, styles[0], sheet.textScale) <= geometry.right + 0.001)
    }
    const bottom = sheet.firstBaseline + (sheet.lines.length - 1) * geometry.lineSpacing
    assert.ok(bottom <= geometry.bottom + 0.001)
  })
}

test('Crop uses the full page for text positioning', () => {
  const area = getWritingArea({
    paper: 'custom', customPaper: { width: 1600, height: 900 },
    paperCrop: { ...defaultPaperCrop, mode: 'crop', zoom: 2 },
  })
  assert.deepEqual(area, { x: 0, y: 0, width: defaultPageSize.width, height: defaultPageSize.height })
})
