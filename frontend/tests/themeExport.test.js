import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { exampleDraft, buildSheets, inks, defaultPosition } from '../src/studio.js'
import { createAnnotation } from '../src/annotations.js'
import { styles } from '../src/handwriting.js'

test('the SVG supplied to PNG export is identical in both themes', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: PaperSheet } = await server.ssrLoadModule('/src/components/PaperSheet.jsx')
    const [sheet] = buildSheets(exampleDraft.pages, exampleDraft.title, styles[0], defaultPosition)
    const props = {
      draft: exampleDraft, sheet, style: styles[0], ink: inks.blue.color,
      sheetNumber: 1, sheetCount: 1, annotations: [createAnnotation('margin', 0, '#119977')],
    }
    function exportSource(theme) {
      const markup = renderToStaticMarkup(createElement('div', { 'data-theme': theme }, createElement(PaperSheet, props)))
      return markup.slice(markup.indexOf('<svg'), markup.lastIndexOf('</svg>') + 6)
    }
    const light = exportSource('light')
    assert.equal(exportSource('dark'), light)
    assert.ok(light.includes(inks.blue.color))
    assert.ok(light.includes('#119977'))
    assert.doesNotMatch(light, /currentColor|var\(--/)
  } finally {
    await server.close()
  }
})
