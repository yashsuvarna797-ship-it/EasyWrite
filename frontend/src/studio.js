// Shared settings and page layout for the editor and the paper preview.
import { styles, wrapText } from './handwriting.js'
import { defaultPageSize } from './pageSizes.js'
import { clampPosition, defaultMargins, getTextGeometry, getWritingArea } from './textPosition.js'
import { defaultPageAlignment, normalizeAngle } from './pageAlignment.js'
import { loadAnnotations } from './annotations.js'
import { inks } from './inkColors.js'
import { normalizeLineSpacing } from './lineSpacing.js'
export { inks } from './inkColors.js'

export const STORAGE_KEY = 'easywrite-studio-v1'

// Positions are measured in the same units as the SVG paper.
export const defaultPosition = {
  left: 77,
  top: 152,
  lineSpacing: 31,
  fontSize: 28.6,
}

// Thickness is a percentage of each handwriting style's original stroke.
export const defaultInkThickness = 100

// Pan is measured as a percentage of the available space outside the sheet.
export const defaultPaperCrop = {
  mode: 'fit',
  zoom: 1,
  horizontal: 0,
  vertical: 0,
}

export const exampleDraft = {
  title: 'The Water Cycle',
  titleBold: false,
  pages: [{
    id: 'example',
    body: 'The water cycle is the continuous movement of water on, above, and below the surface of the Earth. It is powered by energy from the sun and the force of gravity.\n\nThe main stages of the water cycle are evaporation, condensation, and precipitation. Water evaporates from oceans and rivers, rises into the atmosphere, and cools to form clouds.\n\nWhen the clouds become heavy, water falls back to Earth as rain or snow.',
  }],
  style: 'natural',
  paper: 'ruled',
  ink: 'blue',
  inkThickness: defaultInkThickness,
  position: { ...defaultPosition },
  margins: { ...defaultMargins },
  alignment: 'left',
  pageAlignment: { ...defaultPageAlignment },
  annotations: {},
  annotationColor: inks.blue.color,
  customPaper: null,
  paperCrop: { ...defaultPaperCrop },
}

export function createPage() {
  return {
    id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    body: '',
  }
}

// Older drafts stored all text in a single "body" field. Keep that text
// when loading an existing draft into the new page-based editor.
export function loadDraft(savedDraft) {
  try {
    const saved = savedDraft ?? JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved || typeof saved.title !== 'string') return exampleDraft

    const pages = Array.isArray(saved.pages)
      ? saved.pages.filter(page => typeof page.id === 'string' && typeof page.body === 'string')
      : typeof saved.body === 'string'
        ? [{ id: 'migrated', body: saved.body }]
        : []

    const customPaper = saved.customPaper?.dataUrl?.startsWith('data:image/')
      ? saved.customPaper
      : null
    const paper = saved.paper === 'custom' && customPaper
      ? 'custom'
      : saved.paper === 'plain' ? 'plain' : 'ruled'

    const draft = {
      title: saved.title,
      titleBold: saved.titleBold === true,
      pages: pages.length ? pages : [createPage()],
      style: styles.some(style => style.id === saved.style) ? saved.style : 'natural',
      paper,
      ink: Object.hasOwn(inks, saved.ink) ? saved.ink : 'blue',
      inkThickness: Number.isFinite(saved.inkThickness)
        ? Math.min(130, Math.max(70, saved.inkThickness))
        : defaultInkThickness,
      position: {
        ...defaultPosition, ...saved.position,
        lineSpacing: normalizeLineSpacing(saved.position?.lineSpacing) ?? defaultPosition.lineSpacing,
      },
      margins: Object.fromEntries(Object.entries(defaultMargins).map(([side, fallback]) => [
        side, Number.isFinite(saved.margins?.[side]) ? Math.max(0, Math.min(120, saved.margins[side])) : fallback,
      ])),
      alignment: ['left', 'center', 'right'].includes(saved.alignment) ? saved.alignment : 'left',
      annotations: loadAnnotations(saved.annotations),
      annotationColor: /^#[0-9a-f]{6}$/i.test(saved.annotationColor) ? saved.annotationColor.toLowerCase() : inks.blue.color,
      pageAlignment: {
        enabled: saved.pageAlignment?.enabled === true,
        angle: normalizeAngle(Number(saved.pageAlignment?.angle)),
      },
      customPaper,
      // Older drafts used cover scaling implicitly. Start them in Fit unless
      // the user explicitly chose Crop in the new editor.
      paperCrop: saved.paperCrop?.mode === 'crop'
        ? {
          mode: 'crop',
          zoom: Math.min(8, Math.max(1, Number(saved.paperCrop.zoom) || 1)),
          horizontal: Math.min(100, Math.max(-100, Number(saved.paperCrop.horizontal) || 0)),
          vertical: Math.min(100, Math.max(-100, Number(saved.paperCrop.vertical) || 0)),
        }
        : { ...defaultPaperCrop },
    }
    return {
      ...draft,
      position: clampPosition(draft.position, defaultPageSize, getWritingArea(draft), draft.margins, draft.pageAlignment),
    }
  } catch {
    return exampleDraft
  }
}

export function getTitleLayout(title, style, maxWidth = 530, initialScale = 2.05) {
  // An empty title has no heading or reserved heading lines.
  if (!title.trim()) return { lines: [], scale: 2.05 }

  let scale = initialScale
  let lines = wrapText(title.trim(), style, scale, maxWidth)

  // Shrink long titles to keep the heading within two lines.
  while (lines.length > 2 && scale > initialScale * 0.05) {
    scale *= 0.97
    lines = wrapText(title.trim(), style, scale, maxWidth)
  }

  return { lines: lines.slice(0, 2), scale }
}

// Each editable page can overflow onto extra paper sheets. Overflow never
// changes the text or moves it into another editable page.
export function buildSheets(pages, title, style, position, pageSize = defaultPageSize, options = {}) {
  const area = options.area || { x: 0, y: 0, width: pageSize.width, height: pageSize.height }
  const geometry = getTextGeometry(position, area, options.margins, options.pageAlignment)
  const { right, bottom, textScale, lineSpacing, titleScale } = geometry
  const titleLayout = getTitleLayout(title, style, right - position.left, titleScale)
  // Keep the first body baseline anchored when only line spacing changes.
  // The default gap preserves the original title-free page position.
  const firstBaseline = titleLayout.lines.length
    ? position.top + (titleLayout.lines.length - 1) * lineSpacing
    : position.top - Math.min(defaultPosition.lineSpacing, geometry.maxLineSpacing)
  const textWidth = Math.max(1, right - position.left)
  const capacity = Math.max(1, Math.floor((bottom - firstBaseline) / lineSpacing) + 1)
  const sheets = []

  for (const page of pages) {
    const lines = wrapText(page.body, style, textScale, textWidth)

    for (let start = 0, continuation = 0; start < lines.length; start += capacity, continuation++) {
      sheets.push({
        pageId: page.id,
        continuation,
        lines: lines.slice(start, start + capacity),
        firstBaseline,
        textScale,
        titleLayout,
        geometry,
        alignment: options.alignment || 'left',
      })
    }
  }

  return sheets
}
