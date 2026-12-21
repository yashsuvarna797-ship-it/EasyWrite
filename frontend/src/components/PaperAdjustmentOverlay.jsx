import { useEffect, useRef } from 'react'
import { getImageBounds, moveCrop, zoomCropAtPoint } from '../paperCrop'
import { pointerToPage } from '../textPosition'

export default function PaperAdjustmentOverlay({ image, crop, pageSize, onChange }) {
  const surface = useRef(null)
  const drag = useRef(null)

  useEffect(() => {
    const element = surface.current
    function wheel(event) {
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const point = pointerToPage({ x: event.clientX, y: event.clientY }, rect, pageSize)
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1)
      onChange(zoomCropAtPoint(image, crop, crop.zoom * Math.exp(-delta * 0.0015), point, pageSize))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [image, crop, pageSize, onChange])

  function start(event) {
    if (event.button !== 0 || !event.isPrimary) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId, rect,
      point: pointerToPage({ x: event.clientX, y: event.clientY }, rect, pageSize),
      crop: { ...crop }, bounds: getImageBounds(image, crop, pageSize),
    }
  }

  function move(event) {
    const start = drag.current
    if (!start || start.pointerId !== event.pointerId) return
    const point = pointerToPage({ x: event.clientX, y: event.clientY }, start.rect, pageSize)
    onChange(moveCrop(start.crop, start.bounds, point.x - start.point.x, point.y - start.point.y, pageSize))
  }

  function end(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function keyDown(event) {
    const offsets = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
    const offset = offsets[event.key]
    if (offset) {
      event.preventDefault()
      onChange(moveCrop(crop, getImageBounds(image, crop, pageSize), ...offset, pageSize))
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault()
      onChange(zoomCropAtPoint(image, crop, crop.zoom * (event.key === '-' ? 1 / 1.15 : 1.15), {
        x: pageSize.width / 2, y: pageSize.height / 2,
      }, pageSize))
    }
  }

  return (
    <div
      ref={surface}
      className="paper-adjustment-overlay"
      role="group"
      tabIndex={0}
      aria-label="Adjust paper. Drag or use arrow keys to move, and plus or minus to zoom."
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onKeyDown={keyDown}
    />
  )
}
