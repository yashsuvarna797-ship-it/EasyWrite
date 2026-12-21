export const defaultPageAlignment = { enabled: false, angle: 0 }
export const maxAlignmentAngle = 20

export function normalizeAngle(angle) {
  return Math.round(Math.max(-maxAlignmentAngle, Math.min(maxAlignmentAngle, angle || 0)) * 10) / 10
}

export function rotateVector(x, y, degrees) {
  const radians = degrees * Math.PI / 180
  return {
    x: x * Math.cos(radians) - y * Math.sin(radians),
    y: x * Math.sin(radians) + y * Math.cos(radians),
  }
}

// A centered rectangle inside the rotated writing space keeps every corner
// within the visible paper. Text size and baseline spacing stay unchanged.
export function getAlignmentFrame(paperArea, alignment = defaultPageAlignment) {
  const angle = alignment.enabled ? normalizeAngle(alignment.angle) : 0
  const cx = paperArea.x + paperArea.width / 2
  const cy = paperArea.y + paperArea.height / 2
  const radians = Math.abs(angle) * Math.PI / 180
  const cosine = Math.cos(radians)
  const sine = Math.sin(radians)
  const scale = Math.min(
    1,
    paperArea.width / (paperArea.width * cosine + paperArea.height * sine),
    paperArea.height / (paperArea.width * sine + paperArea.height * cosine),
  )
  const width = paperArea.width * scale
  const height = paperArea.height * scale
  return {
    angle, cx, cy, paperArea,
    area: { x: cx - width / 2, y: cy - height / 2, width, height },
  }
}

export function rotationTransform({ angle, cx, cy }) {
  return angle ? `rotate(${angle} ${cx} ${cy})` : undefined
}
