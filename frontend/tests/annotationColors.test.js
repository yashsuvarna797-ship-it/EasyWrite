import test from 'node:test'
import assert from 'node:assert/strict'
import { inks } from '../src/inkColors.js'
import { createAnnotation } from '../src/annotations.js'
import { exampleDraft, loadDraft } from '../src/studio.js'

test('annotation defaults and handwriting ink are independent', () => {
  const draft = loadDraft({ ...exampleDraft, ink: 'blue', annotationColor: inks.violet.color })
  assert.equal(draft.ink, 'blue')
  assert.equal(draft.annotationColor, inks.violet.color)
  assert.equal(createAnnotation('correction', 0, draft.annotationColor).color, inks.violet.color)
})

test('custom annotation colours survive draft restoration', () => {
  const draft = loadDraft({ ...exampleDraft, annotationColor: '#119977' })
  assert.equal(draft.annotationColor, '#119977')
  assert.equal(loadDraft({ ...exampleDraft, annotationColor: 'invalid' }).annotationColor, inks.blue.color)
})
