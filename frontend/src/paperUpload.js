const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxFileSize = 3 * 1024 * 1024

export function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('The image could not be opened.'))
    image.src = dataUrl
  })
}

export async function readPaperFile(file) {
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.')
  }
  if (file.size > maxFileSize) {
    throw new Error('Choose an image smaller than 3 MB.')
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('The image could not be read.'))
    reader.readAsDataURL(file)
  })

  // Keep the original image and its dimensions for non-destructive cropping.
  const dimensions = await getImageDimensions(dataUrl)
  return { name: file.name, dataUrl, ...dimensions }
}
