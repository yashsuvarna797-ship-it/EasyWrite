// Spacing is the distance between baselines in SVG page units.
export const lineSpacingRange = { min: 20, max: 55, step: 0.1 }

export function normalizeLineSpacing(value) {
  const { min, max } = lineSpacingRange
  if (!Number.isFinite(value)) return null
  // Round only at the input boundary. Layout keeps the fractional value.
  return Math.min(max, Math.max(min, Math.round(value * 10) / 10))
}

export function stepLineSpacing(value, direction) {
  return normalizeLineSpacing((Math.round(value * 10) + direction) / 10)
}
