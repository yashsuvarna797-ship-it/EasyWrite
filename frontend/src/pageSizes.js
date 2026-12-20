// Page geometry is defined in millimetres. The drawing grid uses a fixed
// logical width, while the export size is calculated at print resolution.
export const PRINT_DPI = 300
const DRAWING_WIDTH = 640

const pageFormats = {
  a4: { name: 'A4', widthMm: 210, heightMm: 297 },
}

export function getPageSize(format = 'a4') {
  const dimensions = pageFormats[format] || pageFormats.a4
  const { widthMm, heightMm } = dimensions

  return {
    ...dimensions,
    width: DRAWING_WIDTH,
    height: DRAWING_WIDTH * heightMm / widthMm,
    pixelWidth: Math.round(widthMm / 25.4 * PRINT_DPI),
    pixelHeight: Math.round(heightMm / 25.4 * PRINT_DPI),
  }
}

export const defaultPageSize = getPageSize()
