import { defaultPageSize } from './pageSizes.js'
import { rotateVector } from './pageAlignment.js'
import { inks } from './inkColors.js'

export const annotationTypes = {
  correction: 'Correction mark',
  replacement: 'Replacement note',
  margin: 'Margin note',
  insert: 'Insertion mark',
  transpose: 'Transpose mark',
  circle: 'Circle mark',
}

export const annotationSize = { width: 168, height: 72 }

// Continuations have their own annotations, even when they share an editor page.
export function annotationPageKey(pageId, continuation) {
  return JSON.stringify([pageId, continuation])
}

export function clampAnnotation(item, pageSize = defaultPageSize) {
  const scale = Math.max(0.5, Math.min(2.5, item.scale))
  const radians = item.angle * Math.PI / 180
  const halfWidth = scale * (Math.abs(Math.cos(radians)) * annotationSize.width + Math.abs(Math.sin(radians)) * annotationSize.height) / 2
  const halfHeight = scale * (Math.abs(Math.sin(radians)) * annotationSize.width + Math.abs(Math.cos(radians)) * annotationSize.height) / 2
  return {
    ...item, scale,
    x: Math.max(halfWidth, Math.min(pageSize.width - halfWidth, item.x)),
    y: Math.max(halfHeight, Math.min(pageSize.height - halfHeight, item.y)),
  }
}

export function createAnnotation(type, index = 0, color = inks.blue.color) {
  return clampAnnotation({
    id: globalThis.crypto?.randomUUID?.() || `annotation-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type, variant: index % 3, x: 320 + (index % 3) * 12, y: 380 + (index % 4) * 18,
    scale: 1, angle: [-2, 1.5, -0.8][index % 3], color, opacity: 85,
    text: type === 'replacement' ? 'Revised' : type === 'margin' ? 'Note' : '',
  })
}

export function annotationTransform(item) {
  return `translate(${item.x} ${item.y}) rotate(${item.angle}) scale(${item.scale}) translate(${-annotationSize.width / 2} ${-annotationSize.height / 2})`
}

export function annotationPoint(item, x, y) {
  const offset = rotateVector((x - annotationSize.width / 2) * item.scale, (y - annotationSize.height / 2) * item.scale, item.angle)
  return { x: item.x + offset.x, y: item.y + offset.y }
}

export function loadAnnotations(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  function validPageKey(key) {
    try {
      const [pageId, continuation] = JSON.parse(key)
      return typeof pageId === 'string' && Number.isInteger(continuation) && continuation >= 0
    } catch { return false }
  }
  return Object.fromEntries(Object.entries(value).filter(([key, items]) => validPageKey(key) && Array.isArray(items)).map(([key, items]) => [
    key, items.filter(item => item && typeof item.id === 'string' && Object.hasOwn(annotationTypes, item.type)
      && ['x', 'y', 'scale', 'angle', 'opacity'].every(field => Number.isFinite(item[field]))
      && /^#[0-9a-f]{6}$/i.test(item.color)).map(item => clampAnnotation({
      ...item, angle: ((item.angle % 360) + 360) % 360, opacity: Math.max(10, Math.min(100, item.opacity)),
      variant: Number.isFinite(item.variant) ? Math.abs(Math.floor(item.variant)) % 3 : 0,
      text: String(item.text || '').slice(0, 40),
    })),
  ]))
}
