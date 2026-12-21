import { useRef, useState } from 'react'
import { Move } from 'lucide-react'
import { clampPosition, getWritingBounds, pointerToPage } from '../textPosition'
import { rotateVector, rotationTransform } from '../pageAlignment'

export default function TextPositionOverlay({ sheet, position, style, pageSize, margins, onChange }) {
  const drag = useRef(null)
  const [selected, setSelected] = useState(false)
  const [moving, setMoving] = useState(false)
  const bounds = getWritingBounds(sheet, position, style, pageSize)
  const rotation = sheet.geometry.rotation

  function constrain(next) {
    return clampPosition(next, pageSize, rotation.paperArea, margins, { enabled: true, angle: rotation.angle })
  }

  function startDrag(event) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    const rect = event.currentTarget.closest('.paper-stack').getBoundingClientRect()
    if (!rect.width || !rect.height) return

    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      point: pointerToPage({ x: event.clientX, y: event.clientY }, rect, pageSize),
      position: { ...position },
      rect,
    }
    setSelected(true)
    setMoving(true)
  }

  function moveDrag(event) {
    const start = drag.current
    if (!start || start.pointerId !== event.pointerId) return
    if (event.cancelable) event.preventDefault()

    // Convert the pointer delta into page units, independent of preview zoom.
    const point = pointerToPage({ x: event.clientX, y: event.clientY }, start.rect, pageSize)
    const delta = rotateVector(point.x - start.point.x, point.y - start.point.y, -rotation.angle)
    onChange(constrain({
      ...start.position,
      left: start.position.left + delta.x,
      top: start.position.top + delta.y,
    }))
  }

  function endDrag(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setMoving(false)
  }

  function moveWithKeys(event) {
    const directions = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0],
      ArrowUp: [0, -1], ArrowDown: [0, 1],
    }
    const direction = directions[event.key]
    if (!direction) return
    event.preventDefault()
    const step = event.shiftKey ? 10 : 1
    const delta = rotateVector(direction[0] * step, direction[1] * step, -rotation.angle)
    onChange(constrain({
      ...position,
      left: position.left + delta.x,
      top: position.top + delta.y,
    }))
  }

  const centerX = bounds.x + bounds.width / 2
  const centerY = bounds.y + bounds.height / 2
  const nearCenterX = Math.abs(centerX - pageSize.width / 2) < 7
  const nearCenterY = Math.abs(centerY - pageSize.height / 2) < 7

  // This sibling overlay is never part of the SVG cloned for PNG export.
  const handleEvents = {
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
    onFocus: () => setSelected(true),
    onBlur: () => setSelected(false),
    onKeyDown: moveWithKeys,
  }

  return (
    <>
    <svg
      className={`text-position-overlay ${selected ? 'is-selected' : ''} ${moving ? 'is-moving' : ''}`}
      viewBox={`0 0 ${pageSize.width} ${pageSize.height}`}
      aria-label="Text positioning controls"
    >
      {moving && (
        <g className="text-alignment-guides" pointerEvents="none">
          {nearCenterX && <path d={`M${pageSize.width / 2} 0 V${pageSize.height}`} vectorEffect="non-scaling-stroke" />}
          {nearCenterY && <path d={`M0 ${pageSize.height / 2} H${pageSize.width}`} vectorEffect="non-scaling-stroke" />}
        </g>
      )}
      <g transform={rotationTransform(rotation)}>
      <rect
        className="text-position-outline"
        {...bounds}
        rx="3"
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
      <rect
        className="text-position-handle"
        {...bounds}
        fill="transparent"
        pointerEvents="all"
        role="button"
        tabIndex={0}
        aria-label="Move handwriting. Drag or use arrow keys to position."
        {...handleEvents}
      />
      </g>
    </svg>
    {/* HTML touch targets have reliable touch-action support in mobile browsers. */}
    <button
      type="button"
      className="text-touch-target"
      style={{
        left: `${bounds.x / pageSize.width * 100}%`,
        top: `${bounds.y / pageSize.height * 100}%`,
        width: `${bounds.width / pageSize.width * 100}%`,
        height: `${bounds.height / pageSize.height * 100}%`,
        transform: `rotate(${rotation.angle}deg)`,
        transformOrigin: `${(rotation.cx - bounds.x) / bounds.width * 100}% ${(rotation.cy - bounds.y) / bounds.height * 100}%`,
      }}
      aria-label="Move handwriting. Drag or use arrow keys to position."
      {...handleEvents}
    >
      <span className="touch-move-badge" aria-hidden="true"><Move size={14} /></span>
    </button>
    </>
  )
}
