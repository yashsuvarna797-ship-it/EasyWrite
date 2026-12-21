import test from 'node:test'
import assert from 'node:assert/strict'
import { styles, measure, wrapText } from '../src/handwriting.js'
import { buildSheets, defaultPosition, getTitleLayout } from '../src/studio.js'
import { maxPaperFileSize, readPaperFile } from '../src/paperUpload.js'

const style = styles[0]

test('wrapping keeps long words inside the writing area', () => {
  const lines = wrapText('A'.repeat(100), style, 1.43, 525)
  assert.equal(lines.join(''), 'A'.repeat(100))
  assert.ok(lines.every(line => measure(line, style, 1.43) <= 525))
})

test('manual pages remain separate when text overflows', () => {
  const pages = [
    { id: 'first', body: 'A long paragraph. '.repeat(200) },
    { id: 'second', body: 'Second page' },
  ]
  const sheets = buildSheets(pages, 'Title', style, defaultPosition)
  assert.ok(sheets.length > 2)
  assert.equal(sheets[0].pageId, 'first')
  assert.equal(sheets[1].continuation, 1)
  assert.equal(sheets.at(-1).pageId, 'second')
  assert.equal(sheets.at(-1).continuation, 0)
  assert.deepEqual(sheets.at(-1).lines, ['Second page'])
})

test('a blank page still produces a sheet', () => {
  const sheets = buildSheets([{ id: 'blank', body: '' }], 'Title', style, defaultPosition)
  assert.equal(sheets.length, 1)
  assert.equal(sheets[0].pageId, 'blank')
})

test('position settings change the writing area and scale', () => {
  const position = { ...defaultPosition, left: 120, top: 200, fontSize: 32, lineSpacing: 40 }
  const [sheet] = buildSheets([{ id: 'one', body: 'Hello' }], 'Title', style, position)
  assert.equal(sheet.firstBaseline, 200)
  assert.equal(sheet.textScale, 1.6)
})

test('long titles fit within two lines', () => {
  const layout = getTitleLayout('A long assignment title '.repeat(3), style, 382)
  assert.ok(layout.lines.length <= 2)
  assert.ok(layout.lines.every(line => measure(line, style, layout.scale) <= 382))
})

test('invalid and oversized paper files are rejected before reading', async () => {
  await assert.rejects(readPaperFile({ type: 'text/plain', size: 20 }), /JPG, PNG, or WebP/)
  await assert.rejects(readPaperFile({ type: 'image/png', size: maxPaperFileSize + 1 }), /20 MB/)
})

test('empty and whitespace titles do not produce a heading', () => {
  assert.deepEqual(getTitleLayout('', style).lines, [])
  assert.deepEqual(getTitleLayout('   ', style).lines, [])
  const [sheet] = buildSheets([{ id: 'one', body: 'First line' }], '', style, defaultPosition)
  assert.deepEqual(sheet.titleLayout.lines, [])
  assert.deepEqual(sheet.lines, ['First line'])
  assert.equal(sheet.firstBaseline, defaultPosition.top - defaultPosition.lineSpacing)
})

test('a supplied title still reserves heading space', () => {
  const [sheet] = buildSheets([{ id: 'one', body: 'First line' }], 'My title', style, defaultPosition)
  assert.deepEqual(sheet.titleLayout.lines, ['My title'])
  assert.equal(sheet.firstBaseline, defaultPosition.top)
})
