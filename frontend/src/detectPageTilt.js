// Look for several long, parallel horizontal edges. Short edges from writing
// and isolated edges from photographs should not be enough for a suggestion.
export function detectPageTilt(pixels, width, height) {
  if (width < 40 || height < 40) return null
  const gray = new Float32Array(width * height)
  for (let i = 0; i < gray.length; i++) {
    const offset = i * 4
    gray[i] = pixels[offset] * 0.299 + pixels[offset + 1] * 0.587 + pixels[offset + 2] * 0.114
  }

  const edges = []
  const borderX = Math.max(2, Math.floor(width * 0.04))
  const borderY = Math.max(2, Math.floor(height * 0.04))
  for (let y = borderY; y < height - borderY; y++) {
    for (let x = borderX; x < width - borderX; x += 2) {
      const i = y * width + x
      const vertical = Math.abs(gray[i + width] - gray[i - width])
      const horizontal = Math.abs(gray[i + 1] - gray[i - 1])
      if (vertical >= 24 && horizontal < vertical * 0.8) {
        edges.push({ x, y, weight: Math.min(vertical, 100) })
      }
    }
  }
  if (edges.length < width * 3) return null

  // Project edges onto rows for each candidate angle. Correctly aligned
  // notebook rules concentrate their votes into a small number of rows.
  function project(angle, trackCoverage = false) {
    const slope = Math.tan(angle * Math.PI / 180)
    const offset = width
    const bins = new Float64Array(Math.ceil((height + width * 2) / 2))
    const coverage = trackCoverage ? new Uint8Array(bins.length) : null
    for (const { x, y, weight } of edges) {
      const bin = Math.floor((y - slope * (x - width / 2) + offset) / 2)
      bins[bin] += weight
      if (coverage) coverage[bin] |= 1 << Math.min(7, Math.floor(x * 8 / width))
    }
    const score = bins.reduce((sum, value) => sum + value * value, 0)
    return { angle, score, bins, coverage }
  }

  const candidates = []
  for (let angle = -20; angle <= 20; angle += 0.5) candidates.push(project(angle))
  candidates.sort((a, b) => b.score - a.score)
  const best = candidates[0]
  const other = candidates.find(candidate => Math.abs(candidate.angle - best.angle) >= 3)
  if (!other || best.score < other.score * 1.08) return null

  const { bins, coverage } = project(best.angle, true)
  const average = bins.reduce((sum, value) => sum + value, 0) / Math.ceil(height / 2)
  const peaks = []
  for (let i = 1; i < bins.length - 1; i++) {
    const coveredColumns = coverage[i].toString(2).replace(/0/g, '').length
    if (bins[i] > average * 3 && bins[i] >= bins[i - 1] && bins[i] > bins[i + 1] && coveredColumns >= 5) {
      if (!peaks.length || i - peaks[peaks.length - 1] >= 4) peaks.push(i)
    }
  }
  return peaks.length >= 3 ? best.angle : null
}

// Sampling is only used for detection. The original upload stays untouched.
export async function detectImageTilt(dataUrl) {
  const image = await new Promise((resolve, reject) => {
    const element = new Image()
    element.onload = () => resolve(element)
    element.onerror = () => reject(new Error('Could not read the paper image.'))
    element.src = dataUrl
  })
  const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight))
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Image analysis is unavailable.')
  context.drawImage(image, 0, 0, width, height)
  return detectPageTilt(context.getImageData(0, 0, width, height).data, width, height)
}
