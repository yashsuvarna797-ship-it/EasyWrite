import { defaultPageSize, PRINT_DPI } from './pageSizes'
import { withPrintResolution } from './pngPrintResolution'

// Export the same SVG shown in the preview, at the page's print dimensions.
export async function downloadPaper(sheetElement, title, sheetNumber, pageSize = defaultPageSize) {
  const paper = sheetElement.cloneNode(true)
  paper.removeAttribute('class')
  // Rendering at print size keeps vector writing sharp in the PNG.
  paper.setAttribute('width', String(pageSize.pixelWidth))
  paper.setAttribute('height', String(pageSize.pixelHeight))

  const svg = new XMLSerializer().serializeToString(paper)
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))

  try {
    const image = await new Promise((resolve, reject) => {
      const loadedImage = new Image()
      loadedImage.onload = () => resolve(loadedImage)
      loadedImage.onerror = () => reject(new Error('Could not render the paper'))
      loadedImage.src = svgUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = pageSize.pixelWidth
    canvas.height = pageSize.pixelHeight
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('Could not create the PNG')
    const printPng = await withPrintResolution(png, PRINT_DPI)

    const fileUrl = URL.createObjectURL(printPng)
    const link = document.createElement('a')
    const fileName = title.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'assignment'
    link.href = fileUrl
    link.download = `${fileName}-page-${sheetNumber}.png`
    link.click()
    setTimeout(() => URL.revokeObjectURL(fileUrl), 1000)
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}
