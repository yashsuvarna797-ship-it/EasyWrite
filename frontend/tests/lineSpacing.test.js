import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLineSpacing, stepLineSpacing } from '../src/lineSpacing.js'
import { buildSheets, defaultPosition, loadDraft } from '../src/studio.js'
import { styles } from '../src/handwriting.js'

test('spacing controls use tenths and respect their limits', () => {
  assert.equal(normalizeLineSpacing(31.26), 31.3)
  assert.equal(normalizeLineSpacing(10), 20)
  assert.equal(normalizeLineSpacing(80), 55)
  assert.equal(normalizeLineSpacing(NaN), null)
  assert.equal(stepLineSpacing(31.2, 1), 31.3)
  assert.equal(stepLineSpacing(31.2, -1), 31.1)
  assert.equal(stepLineSpacing(20, -1), 20)
  assert.equal(stepLineSpacing(55, 1), 55)
})

test('fractional baseline spacing survives draft restoration and pagination', () => {
  const position = { ...defaultPosition, lineSpacing: 31.7 }
  assert.equal(loadDraft({ title: '', body: 'Text', position }).position.lineSpacing, 31.7)
  for (const style of styles) {
    const pages = [{ id: 'one', body: 'A line of text.\n'.repeat(100) }]
    const sheets = buildSheets(pages, '', style, position)
    assert.ok(sheets.length > 1)
    for (const sheet of sheets) assert.equal(sheet.geometry.lineSpacing, 31.7)
    const [original] = buildSheets(pages, '', style, defaultPosition)
    assert.equal(sheets[0].firstBaseline, original.firstBaseline)
  }
})
