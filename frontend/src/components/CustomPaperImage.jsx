import { getImageBounds } from '../paperCrop'

export default function CustomPaperImage({ image, crop, pageSize }) {
  const bounds = getImageBounds(image, crop, pageSize)

  // Fit may leave white space around the image. Crop is clipped by the
  // page viewport. Both modes keep the original source data untouched.
  return (
    <>
      <rect width={pageSize.width} height={pageSize.height} fill="white" />
      <image
        href={image.dataUrl}
        {...bounds}
        preserveAspectRatio="xMidYMid meet"
      />
    </>
  )
}
