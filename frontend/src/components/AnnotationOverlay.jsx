import { useRef } from 'react'
import { annotationPoint, annotationSize, annotationTransform } from '../annotations'
import { RotateCw, Scaling } from 'lucide-react'
import { pointerToPage } from '../textPosition'

function AnnotationHandle({ action, item, pageSize, onStart, onUpdate }) {
  const position = annotationPoint(item, action === 'rotate' ? 0 : annotationSize.width, action === 'rotate' ? 0 : annotationSize.height)
  return (
    <button className="annotation-handle"
      aria-label={action === 'rotate' ? 'Rotate annotation' : 'Resize annotation'}
      style={{ left: `${position.x / pageSize.width * 100}%`, top: `${position.y / pageSize.height * 100}%` }}
      onPointerDown={onStart}
      onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
        event.preventDefault()
        const sign = ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1
        onUpdate(action === 'rotate' ? { angle: item.angle + sign } : { scale: item.scale + sign * 0.05 })
      }}
    >{action === 'rotate' ? <RotateCw size={16} /> : <Scaling size={16} />}</button>
  )
}

export default function AnnotationOverlay({ annotations, pageSize }) {
  const drag = useRef(null)
  const { items, selected, select, update, record } = annotations

  function point(event, rect) {
    return pointerToPage({ x: event.clientX, y: event.clientY }, rect, pageSize)
  }

  function start(event, item, action) {
    if (event.button !== 0 || !event.isPrimary) return
    const rect = event.currentTarget.closest('.paper-stack').getBoundingClientRect()
    if (!rect.width || !rect.height) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId, target: event.currentTarget, item, action, rect,
      start: point(event, rect), recorded: false,
    }
    select(item.id)
  }

  function move(event) {
    const initial = drag.current
    if (!initial || initial.id !== event.pointerId) return
    const current = point(event, initial.rect)
    const { item, start: origin, action } = initial
    if (Math.hypot(current.x - origin.x, current.y - origin.y) < 0.5 && !initial.recorded) return
    if (!initial.recorded) { record(); initial.recorded = true }
    let changes
    if (action === 'move') {
      changes = { x: item.x + current.x - origin.x, y: item.y + current.y - origin.y }
    } else if (action === 'resize') {
      const distance = p => Math.hypot(p.x - item.x, p.y - item.y)
      changes = { scale: item.scale * distance(current) / Math.max(1, distance(origin)) }
    } else {
      const angle = p => Math.atan2(p.y - item.y, p.x - item.x) * 180 / Math.PI
      changes = { angle: item.angle + (angle(current) - angle(origin) + 540) % 360 - 180 }
    }
    // The annotation is constrained after every edit, including rotation.
    update(item.id, changes, false)
  }

  function end(event) {
    if (drag.current?.id !== event.pointerId) return
    const target = drag.current.target
    drag.current = null
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId)
  }

  function keys(event, item) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      select(item.id)
      return
    }
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!direction) return
    event.preventDefault()
    select(item.id)
    const step = event.shiftKey ? 10 : 1
    update(item.id, { x: item.x + direction[0] * step, y: item.y + direction[1] * step })
  }

  const { width, height } = annotationSize
  return (
    <div className="annotation-overlay" aria-label="Annotation editing controls"
      onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <svg viewBox={`0 0 ${pageSize.width} ${pageSize.height}`}>
      {items.map(item => (
        <g key={item.id} transform={annotationTransform(item)}>
          <rect className="annotation-hit" width={width} height={height} fill="transparent"
            stroke={selected?.id === item.id ? '#7254ac' : 'transparent'} strokeDasharray="5 4"
            role="button" tabIndex={0} aria-label={`Select ${item.type} annotation`}
            onPointerDown={event => start(event, item, 'move')} onKeyDown={event => keys(event, item)} />
        </g>
      ))}
      </svg>
      {selected && <>
        <AnnotationHandle action="rotate" item={selected} pageSize={pageSize}
          onStart={event => start(event, selected, 'rotate')} onUpdate={changes => update(selected.id, changes)} />
        <AnnotationHandle action="resize" item={selected} pageSize={pageSize}
          onStart={event => start(event, selected, 'resize')} onUpdate={changes => update(selected.id, changes)} />
      </>}
    </div>
  )
}
