import { defaultPageSize } from './pageSizes.js'

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value))
}

// Fit uses contain scaling. Crop uses cover scaling, then applies the user's
// zoom and pan. The original image is never resampled or modified here.
export function getImageBounds(image, crop, pageSize = defaultPageSize) {
  const imageWidth = image.width || pageSize.width
  const imageHeight = image.height || pageSize.height
  const scaleX = pageSize.width / imageWidth
  const scaleY = pageSize.height / imageHeight
  const isCrop = crop.mode === 'crop'
  const scale = isCrop ? Math.max(scaleX, scaleY) * crop.zoom : Math.min(scaleX, scaleY)
  const width = imageWidth * scale
  const height = imageHeight * scale
  const extraWidth = width - pageSize.width
  const extraHeight = height - pageSize.height

  return {
    x: -extraWidth / 2 + (isCrop ? extraWidth * crop.horizontal / 200 : 0),
    y: -extraHeight / 2 + (isCrop ? extraHeight * crop.vertical / 200 : 0),
    width,
    height,
  }
}

// Pan is stored as a percentage of the overflow, keeping the page covered.
export function moveCrop(crop, bounds, deltaX, deltaY, pageSize = defaultPageSize) {
  const extraWidth = bounds.width - pageSize.width
  const extraHeight = bounds.height - pageSize.height

  return {
    ...crop,
    horizontal: extraWidth > 0.01
      ? clamp(crop.horizontal + deltaX * 200 / extraWidth, -100, 100)
      : crop.horizontal,
    vertical: extraHeight > 0.01
      ? clamp(crop.vertical + deltaY * 200 / extraHeight, -100, 100)
      : crop.vertical,
  }
}

// Keep the image point under the pointer as stable as possible while zooming.
export function zoomCropAtPoint(image, crop, zoom, point, pageSize = defaultPageSize) {
  const oldBounds = getImageBounds(image, crop, pageSize)
  const next = { ...crop, zoom: clamp(zoom, 1, 8) }
  const newBounds = getImageBounds(image, { ...next, horizontal: 0, vertical: 0 }, pageSize)
  const imageX = (point.x - oldBounds.x) / oldBounds.width
  const imageY = (point.y - oldBounds.y) / oldBounds.height
  const targetX = point.x - imageX * newBounds.width
  const targetY = point.y - imageY * newBounds.height

  // newBounds is centered, so its displacement is the required pan.
  return moveCrop(
    { ...next, horizontal: 0, vertical: 0 },
    newBounds,
    targetX - newBounds.x,
    targetY - newBounds.y,
    pageSize,
  )
}
