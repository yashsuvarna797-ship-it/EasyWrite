import { useEffect, useRef } from 'react'
import { defaultPageSize } from '../pageSizes'
import { defaultPaperCrop } from '../studio'
import { getImageBounds, moveCrop, zoomCropAtPoint } from '../paperCrop'
import CustomPaperImage from './CustomPaperImage'

export default function PaperCropEditor({ image, crop, onChange, pageSize = defaultPageSize }) {
  const previewRef = useRef(null)
  const dragStart = useRef(null)
  const isCrop = crop.mode === 'crop'

  function zoomAt(zoom, point) {
    onChange(zoomCropAtPoint(image, crop, zoom, point, pageSize))
  }

  useEffect(() => {
    const preview = previewRef.current
    if (!preview || !isCrop) return

    // A non-passive listener lets the wheel zoom the paper without scrolling
    // the surrounding editor. Fit mode leaves normal scrolling alone.
    function handleWheel(event) {
      event.preventDefault()
      const rect = preview.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const point = {
        x: Math.max(0, Math.min(pageSize.width, (event.clientX - rect.left) * pageSize.width / rect.width)),
        y: Math.max(0, Math.min(pageSize.height, (event.clientY - rect.top) * pageSize.height / rect.height)),
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1)
      onChange(zoomCropAtPoint(image, crop, crop.zoom * Math.exp(-delta * 0.0015), point, pageSize))
    }

    preview.addEventListener('wheel', handleWheel, { passive: false })
    return () => preview.removeEventListener('wheel', handleWheel)
  }, [crop, image, isCrop, onChange, pageSize])

  function startDrag(event) {
    if (!isCrop || event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      crop: { ...crop },
      bounds: getImageBounds(image, crop, pageSize),
      unitsX: pageSize.width / rect.width,
      unitsY: pageSize.height / rect.height,
    }
  }

  function dragImage(event) {
    const start = dragStart.current
    if (!start || start.pointerId !== event.pointerId) return

    onChange(moveCrop(
      start.crop,
      start.bounds,
      (event.clientX - start.x) * start.unitsX,
      (event.clientY - start.y) * start.unitsY,
      pageSize,
    ))
  }

  function endDrag() {
    dragStart.current = null
  }

  function handleKeys(event) {
    if (!isCrop) return
    const offsets = {
      ArrowLeft: [-10, 0], ArrowRight: [10, 0],
      ArrowUp: [0, -10], ArrowDown: [0, 10],
    }
    const offset = offsets[event.key]
    const center = { x: pageSize.width / 2, y: pageSize.height / 2 }

    if (offset) {
      event.preventDefault()
      onChange(moveCrop(crop, getImageBounds(image, crop, pageSize), ...offset, pageSize))
    } else if (event.key === '+' || event.key === '=' || event.key === '-') {
      event.preventDefault()
      zoomAt(crop.zoom * (event.key === '-' ? 1 / 1.15 : 1.15), center)
    }
  }

  function selectMode(mode) {
    if (mode === crop.mode) return
    dragStart.current = null
    onChange({ ...defaultPaperCrop, mode })
  }

  const center = { x: pageSize.width / 2, y: pageSize.height / 2 }

  return (
    <fieldset className="field crop-editor">
      <legend>Adjust paper image</legend>
      <div className="segmented crop-modes">
        <button aria-pressed={!isCrop} className={!isCrop ? 'active' : ''} onClick={() => selectMode('fit')}>
          Fit
        </button>
        <button aria-pressed={isCrop} className={isCrop ? 'active' : ''} onClick={() => selectMode('crop')}>
          {pageSize.name} Crop
        </button>
      </div>
      <div className="crop-preview">
        <svg
          ref={previewRef}
          width={pageSize.width}
          height={pageSize.height}
          viewBox={`0 0 ${pageSize.width} ${pageSize.height}`}
          className={isCrop ? 'crop-interactive' : ''}
          role="group"
          aria-label={`${pageSize.name} paper adjustment preview`}
          tabIndex={isCrop ? 0 : undefined}
          onPointerDown={startDrag}
          onPointerMove={dragImage}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={handleKeys}
        >
          <CustomPaperImage image={image} crop={crop} pageSize={pageSize} />
        </svg>
      </div>
      <p className="setting-hint">
        {isCrop
          ? 'Drag to move the image. Scroll to zoom, or use the zoom buttons.'
          : 'The entire image fits inside the page. White space is kept when needed.'}
      </p>
      <div className="crop-actions">
        {isCrop && (
          <>
            <button className="small-button" aria-label="Zoom out" onClick={() => zoomAt(crop.zoom / 1.15, center)}>−</button>
            <span>{crop.zoom.toFixed(2)}×</span>
            <button className="small-button" aria-label="Zoom in" onClick={() => zoomAt(crop.zoom * 1.15, center)}>+</button>
          </>
        )}
        <button className="text-button" onClick={() => onChange({ ...defaultPaperCrop })}>Reset image</button>
      </div>
    </fieldset>
  )
}
