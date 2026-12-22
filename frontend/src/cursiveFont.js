// The bundled font is loaded once before it is used for layout or drawing.
const fontFamily = 'EasyWrite Cursive'
let loading
let ready = false
let measuringContext
const images = new Map()

export function loadCursiveFont() {
  if (!loading) {
    loading = new FontFace(fontFamily, `url(${new URL('./assets/fonts/DancingScript.ttf', import.meta.url).href})`, {
      weight: '400',
    }).load().then(font => {
      document.fonts.add(font)
      ready = true
    })
  }
  return loading
}

function contextForMeasurement() {
  if (!ready || typeof document === 'undefined') return null
  if (!measuringContext) measuringContext = document.createElement('canvas').getContext('2d')
  return measuringContext
}

function fontAtScale(scale) {
  return `400 ${20 * scale}px "${fontFamily}"`
}

export function measureCursive(text, scale) {
  const context = contextForMeasurement()
  if (!context) return null
  context.font = fontAtScale(scale)
  return context.measureText(text).width
}

// Draw complete words together so the browser can shape connected letters.
// The same high-resolution image is used in the preview and SVG export.
export function cursiveImage(text, scale, color, thickness, weightRatio = 1) {
  const context = contextForMeasurement()
  if (!context || !text) return null
  const key = JSON.stringify([text, scale, color, thickness, weightRatio])
  if (images.has(key)) return images.get(key)

  context.font = fontAtScale(scale)
  const metrics = context.measureText(text)
  const padding = Math.max(3, scale * 2)
  const left = Math.max(0, metrics.actualBoundingBoxLeft || 0) + padding
  const ascent = (metrics.actualBoundingBoxAscent || 16 * scale) + padding
  const descent = (metrics.actualBoundingBoxDescent || 5 * scale) + padding
  const width = left + Math.max(metrics.width, metrics.actualBoundingBoxRight || 0) + padding
  const height = ascent + descent
  // Four pixels per page unit exceeds the A4 export's roughly 3.875× scale.
  const resolution = 4
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * resolution)
  canvas.height = Math.ceil(height * resolution)
  const drawing = canvas.getContext('2d')
  if (!drawing) return null
  drawing.scale(resolution, resolution)
  drawing.font = fontAtScale(scale)
  drawing.textBaseline = 'alphabetic'
  drawing.fillStyle = color
  drawing.fillText(text, left, ascent)
  const extra = (thickness - 100) / 30 + (weightRatio - 1) * 3
  if (extra !== 0) {
    drawing.lineWidth = Math.abs(extra) * scale * 0.65
    drawing.lineJoin = 'round'
    drawing.strokeStyle = extra > 0 ? color : '#000'
    // Erase a narrow edge for lighter ink, keeping letter connections intact.
    if (extra < 0) drawing.globalCompositeOperation = 'destination-out'
    drawing.strokeText(text, left, ascent)
  }
  const image = {
    url: canvas.toDataURL('image/png'),
    x: -left, y: 16 * scale - ascent,
    width: canvas.width / resolution, height: canvas.height / resolution,
  }
  if (images.size >= 250) images.delete(images.keys().next().value)
  images.set(key, image)
  return image
}
