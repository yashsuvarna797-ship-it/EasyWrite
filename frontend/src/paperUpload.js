const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
export const maxPaperFileSize = 20 * 1024 * 1024

// Mobile file providers sometimes omit the MIME type. Read the file signature
// so the decoder receives the correct type even in that case.
export function getPaperMimeType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte)) return 'image/png'
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp'
  return null
}

export function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('The image could not be opened.'))
    image.src = dataUrl
  })
}

export async function readPaperFile(file) {
  if (file.type && !allowedTypes.includes(file.type.toLowerCase()) &&
      !['image/jpg', 'application/octet-stream'].includes(file.type.toLowerCase())) {
    throw new Error('Choose a JPG, PNG, or WebP image.')
  }
  if (file.size > maxPaperFileSize) {
    throw new Error('Choose an image smaller than 20 MB.')
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const mimeType = getPaperMimeType(header)
  if (!mimeType) throw new Error('Choose a valid JPG, PNG, or WebP image.')

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('The image could not be read.'))
    reader.onabort = () => reject(new Error('Image reading was cancelled.'))
    reader.readAsDataURL(file.slice(0, file.size, mimeType))
  })

  // Keep the original image and its dimensions for non-destructive cropping.
  const dimensions = await getImageDimensions(dataUrl)
  return { name: file.name, dataUrl, ...dimensions }
}
