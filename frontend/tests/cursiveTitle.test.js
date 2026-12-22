import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { styles } from '../src/handwriting.js'
import { buildSheets, defaultPosition, exampleDraft, inks, loadDraft } from '../src/studio.js'

test('the cursive style and its font licence are bundled', async () => {
  assert.ok(styles.some(style => style.id === 'cursive' && style.name === 'Cursive'))
  const font = await readFile(new URL('../src/assets/fonts/DancingScript.ttf', import.meta.url))
  const licence = await readFile(new URL('../src/assets/fonts/DancingScript-OFL.txt', import.meta.url), 'utf8')
  assert.equal(font.readUInt32BE(0), 0x00010000)
  assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/)
})

test('title formatting defaults to normal and survives draft restoration', () => {
  assert.equal(exampleDraft.titleBold, false)
  assert.equal(loadDraft({ title: '', body: 'Text' }).title, '')
  assert.equal(loadDraft({ title: 'Title', body: 'Text' }).titleBold, false)
  assert.equal(loadDraft({ title: 'Title', body: 'Text', titleBold: true }).titleBold, true)
  assert.equal(loadDraft({ title: 'Title', body: 'Text', style: 'cursive' }).style, 'cursive')
})

test('title boldness changes ink width without changing the page layout', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: PaperSheet } = await server.ssrLoadModule('/src/components/PaperSheet.jsx')
    const style = styles[0]
    const [sheet] = buildSheets(exampleDraft.pages, 'Title', style, defaultPosition)
    function render(titleBold) {
      return renderToStaticMarkup(createElement(PaperSheet, {
        draft: { ...exampleDraft, titleBold }, sheet, style, ink: inks.blue.color,
        sheetNumber: 1, sheetCount: 1,
      }))
    }
    const firstStrokeWidth = markup => Number(markup.match(/stroke-width="([\d.]+)" stroke-linecap="round"/)[1])
    assert.equal(firstStrokeWidth(render(false)), style.weight)
    assert.ok(firstStrokeWidth(render(true)) > style.weight)
  } finally {
    await server.close()
  }
})
