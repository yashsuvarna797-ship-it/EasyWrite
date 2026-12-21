import { useRef } from 'react'
import { RotateCw } from 'lucide-react'
import { normalizeAngle, rotateVector, rotationTransform } from '../pageAlignment'
import { pointerToPage } from '../textPosition'

export default function PageRotationOverlay({ frame, pageSize, onChange }) {
  const drag = useRef(null)
  const { area, cx, cy, angle } = frame
  const offset = rotateVector(0, -area.height / 2, angle)
  const handle = { x: cx + offset.x, y: cy + offset.y }

  function pointerAngle(event, rect) {
    const point = pointerToPage({ x: event.clientX, y: event.clientY }, rect, pageSize)
    return Math.atan2(point.y - cy, point.x - cx) * 180 / Math.PI
  }

  function start(event) {
    if (event.button !== 0 || !event.isPrimary) return
    const rect = event.currentTarget.closest('.paper-stack').getBoundingClientRect()
    if (!rect.width || !rect.height) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, rect, angle, pointer: pointerAngle(event, rect) }
  }

  function move(event) {
    const initial = drag.current
    if (!initial || initial.id !== event.pointerId) return
    // Unwrap the angle at the -180/180 degree boundary.
    const difference = (pointerAngle(event, initial.rect) - initial.pointer + 540) % 360 - 180
    onChange(normalizeAngle(initial.angle + difference))
  }

  function end(event) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <>
      <svg className="rotation-guide" viewBox={`0 0 ${pageSize.width} ${pageSize.height}`} aria-hidden="true">
        <g transform={rotationTransform(frame)}>
          <rect {...area} fill="none" stroke="#7254ac" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <button
        className="rotation-handle"
        aria-label="Rotate handwriting. Drag or use arrow keys."
        style={{ left: `${handle.x / pageSize.width * 100}%`, top: `${handle.y / pageSize.height * 100}%` }}
        onPointerDown={start} onPointerMove={move} onPointerUp={end}
        onPointerCancel={end} onLostPointerCapture={end}
        onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
          event.preventDefault()
          const sign = ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1
          onChange(normalizeAngle(angle + sign * (event.shiftKey ? 1 : 0.1)))
        }}
      ><RotateCw size={18} /></button>
    </>
  )
}
