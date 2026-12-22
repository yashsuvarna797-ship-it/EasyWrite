import test from 'node:test'
import assert from 'node:assert/strict'
import {
  annotationPageKey, annotationPoint, annotationSize, clampAnnotation, createAnnotation, loadAnnotations,
} from '../src/annotations.js'
import { defaultPageSize } from '../src/pageSizes.js'
import { exampleDraft, loadDraft } from '../src/studio.js'

test('rotated and resized marks stay inside the page', () => {
  for (const angle of [-170, -45, 0, 37, 90, 180]) {
    for (const scale of [0.1, 1, 2.5, 5]) {
      const item = clampAnnotation({ ...createAnnotation('circle'), x: -500, y: 2000, angle, scale })
      for (const x of [0, annotationSize.width]) {
        for (const y of [0, annotationSize.height]) {
          const corner = annotationPoint(item, x, y)
          assert.ok(corner.x >= -0.001 && corner.x <= defaultPageSize.width + 0.001)
          assert.ok(corner.y >= -0.001 && corner.y <= defaultPageSize.height + 0.001)
        }
      }
    }
  }
})

test('marks remain separate for each page and continuation when saved', () => {
  const first = annotationPageKey('first', 0)
  const continuation = annotationPageKey('first', 1)
  const second = annotationPageKey('second', 0)
  const mark = createAnnotation('margin')
  const draft = loadDraft({
    ...exampleDraft,
    annotations: { [first]: [mark], [continuation]: [], [second]: [createAnnotation('insert')] },
  })
  assert.equal(draft.annotations[first][0].id, mark.id)
  assert.deepEqual(draft.annotations[continuation], [])
  assert.equal(draft.annotations[second][0].type, 'insert')
  assert.deepEqual(loadAnnotations({ invalid: [mark] }), {})
})
