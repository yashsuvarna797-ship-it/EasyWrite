import { defaultPageSize } from './pageSizes.js'
import { measure } from './handwriting.js'
import { getImageBounds } from './paperCrop.js'
import { getAlignmentFrame } from './pageAlignment.js'

export const defaultMargins = { left: 25, right: 38, top: 0, bottom: 60 }

export function getWritingArea(draft, pageSize = defaultPageSize) {
  if (draft.paper === 'custom' && draft.customPaper && draft.paperCrop?.mode === 'fit') {
    return getImageBounds(draft.customPaper, draft.paperCrop, pageSize)
  }
  return { x: 0, y: 0, width: pageSize.width, height: pageSize.height }
}

function fullPage(pageSize) {
  return { x: 0, y: 0, width: pageSize.width, height: pageSize.height }
}

// All coordinates are SVG page units, including the fitted image's offset.
// Reduce margins and writing size only when an unusually small fit requires it.
export function getTextGeometry(position, paperArea, margins = defaultMargins, alignment) {
  const rotation = getAlignmentFrame(paperArea, alignment)
  const { area } = rotation
  const horizontalLimit = area.width * 0.2
  const verticalLimit = area.height * 0.2
  const inset = {
    left: Math.min(margins.left, horizontalLimit),
    right: Math.min(margins.right, horizontalLimit),
    top: Math.min(margins.top, verticalLimit),
    bottom: Math.min(margins.bottom, verticalLimit),
  }
  const width = area.width - inset.left - inset.right
  const height = area.height - inset.top - inset.bottom
  // Measure the original paper first so rotating never changes the ink size
  // or baseline spacing. The smaller frame changes wrapping and pagination.
  const baseInsetWidth = paperArea.width - Math.min(margins.left, paperArea.width * 0.2) - Math.min(margins.right, paperArea.width * 0.2)
  const baseHeight = paperArea.height - Math.min(margins.top, paperArea.height * 0.2) - Math.min(margins.bottom, paperArea.height * 0.2)
  const textScale = Math.min(position.fontSize / 20, baseInsetWidth / 100, baseHeight / 160)
  const maxLineSpacing = baseHeight / 5
  const lineSpacing = Math.min(position.lineSpacing, maxLineSpacing)
  const titleOffset = Math.min(97, baseHeight * 0.2)
  const titleScale = Math.min(2.05, baseInsetWidth / 100, titleOffset / 45)
  // Leave room for slanted strokes even when the user sets a margin to zero.
  const strokePadding = 6 * Math.max(textScale, titleScale)
  const right = area.x + area.width - Math.max(inset.right, strokePadding)
  const bottom = area.y + area.height - Math.max(inset.bottom, 38 * textScale)
  const minLeft = area.x + Math.max(inset.left, strokePadding)
  const maxLeft = right - Math.min(120, width * 0.5)
  const maxTop = bottom - 2 * lineSpacing - 20 * textScale
  const minTop = Math.min(maxTop, area.y + inset.top + Math.max(
    titleOffset + Math.min(3, height * 0.01),
    lineSpacing + 24 * textScale + Math.min(8, height * 0.03),
  ))

  return {
    area, rotation, right, bottom, textScale, lineSpacing, maxLineSpacing, titleOffset, titleScale,
    limits: { left: { min: minLeft, max: maxLeft }, top: { min: minTop, max: maxTop } },
  }
}

export function getPositionLimits(position, pageSize = defaultPageSize, area = fullPage(pageSize), margins = defaultMargins, alignment) {
  return getTextGeometry(position, area, margins, alignment).limits
}

export function clampPosition(position, pageSize = defaultPageSize, area = fullPage(pageSize), margins = defaultMargins, alignment) {
  const limits = getPositionLimits(position, pageSize, area, margins, alignment)
  function clamp(value, range) {
    return Math.max(range.min, Math.min(range.max, Math.round(value)))
  }
  return { ...position, left: clamp(position.left, limits.left), top: clamp(position.top, limits.top) }
}

// The position is the start of the writing column. Alignment places each
// measured line within the space between that start and the right margin.
export function getLineX(text, style, scale, left, right, alignment = 'left') {
  const spare = Math.max(0, right - left - measure(text, style, scale))
  return left + (alignment === 'center' ? spare / 2 : alignment === 'right' ? spare : 0)
}

export function getWritingBounds(sheet, position, style, pageSize = defaultPageSize) {
  const { titleLayout, firstBaseline, textScale, lines } = sheet
  const geometry = sheet.geometry || getTextGeometry(position, fullPage(pageSize))
  const { lineSpacing, titleOffset, area } = geometry
  const titleCount = titleLayout.lines.length
  const titleTop = firstBaseline - (titleCount - 1) * lineSpacing - titleOffset
  const bodyTop = firstBaseline - 16 * textScale
  const top = titleCount ? Math.min(titleTop - 5 * titleLayout.scale, bodyTop - 5 * textScale) : bodyTop - 5 * textScale
  const bottom = bodyTop + Math.max(0, lines.length - 1) * lineSpacing + 25 * textScale
  const alignment = sheet.alignment || 'left'
  const linesWithScale = [
    ...titleLayout.lines.map(text => ({ text, scale: titleLayout.scale })),
    ...lines.map(text => ({ text, scale: textScale })),
  ]
  const starts = linesWithScale.map(({ text, scale }) => getLineX(text, style, scale, position.left, geometry.right, alignment))
  const ends = linesWithScale.map(({ text, scale }, index) => starts[index] + measure(text, style, scale))
  const padding = 6 * Math.max(textScale, titleLayout.scale)
  const x = Math.max(area.x, Math.min(position.left, ...starts) - padding)
  const y = Math.max(area.y, top)
  return {
    x, y,
    width: Math.min(area.x + area.width - x, Math.max(80, ...ends.map(end => end - x + padding))),
    height: Math.min(area.y + area.height - y, Math.max(20, bottom - y)),
  }
}

// Pointer coordinates are in screen pixels while the document uses SVG units.
export function pointerToPage(point, rect, pageSize = defaultPageSize) {
  return {
    x: (point.x - rect.left) * pageSize.width / rect.width,
    y: (point.y - rect.top) * pageSize.height / rect.height,
  }
}
