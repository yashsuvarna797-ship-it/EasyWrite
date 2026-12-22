import { useRef, useState } from 'react'
import { annotationTypes } from '../annotations'
import InkSwatches from './InkSwatches'

export default function AnnotationSettings({ annotations }) {
  const [type, setType] = useState('correction')
  const editingField = useRef(false)
  const { items, selected, select, add, update, remove, record, undo, redo, editing, setEditing } = annotations

  // Group a slider drag or a text edit into one undo step.
  function changeField(changes) {
    if (!editingField.current) {
      record()
      editingField.current = true
    }
    update(selected.id, changes, false)
  }
  function finishField() { editingField.current = false }

  const color = selected?.color || annotations.defaultColor
  function chooseColor(next) {
    finishField()
    if (selected) update(selected.id, { color: next })
    else annotations.setDefaultColor(next)
  }

  return (
    <div className="annotation-settings">
      <p className="setting-hint">Add illustrative marks to the current sheet. Select a mark to edit it in the preview.</p>
      <label className="annotation-label">
        Mark type
        <select value={type} onChange={event => setType(event.target.value)}>
          {Object.entries(annotationTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <button className="secondary-button" onClick={() => add(type)}>Add annotation</button>
      <div className="annotation-colors">
        <span>{selected ? 'Annotation colour' : 'New annotation colour'}</span>
        <InkSwatches color={color} onSelect={(_, next) => chooseColor(next)} label="Annotation colour shortcuts" />
        <label className="annotation-label">
          Custom colour
          <input type="color" value={color} onBlur={finishField} onChange={event => {
            if (selected) changeField({ color: event.target.value })
            else annotations.setDefaultColor(event.target.value)
          }} />
        </label>
      </div>
      {items.length > 0 && (
        <div className="annotation-list" aria-label="Annotations on this sheet">
          {items.map((item, index) => (
            <button key={item.id} className={selected?.id === item.id ? 'active' : ''}
              aria-pressed={selected?.id === item.id} onClick={() => { finishField(); select(item.id) }}>
              {index + 1}. {annotationTypes[item.type]}
            </button>
          ))}
        </div>
      )}
      {selected && (
        <>
          <button className="secondary-button" onClick={() => setEditing(!editing)}>
            {editing ? 'Finish editing in preview' : 'Edit in preview'}
          </button>
          {editing && <p className="setting-hint">Drag the mark to move it. Use its corner handles to resize or rotate.</p>}
          {(selected.type === 'replacement' || selected.type === 'margin') && (
            <label className="annotation-label">
              Note text
              <input maxLength={40} value={selected.text} onBlur={finishField}
                onChange={event => changeField({ text: event.target.value })} />
            </label>
          )}
          {[
            { label: 'Size', key: 'scale', min: 0.5, max: 2.5, step: 0.05, value: selected.scale },
            { label: 'Rotation', key: 'angle', min: -180, max: 180, step: 1, value: ((selected.angle + 180) % 360 + 360) % 360 - 180 },
            { label: 'Opacity', key: 'opacity', min: 10, max: 100, step: 1, value: selected.opacity },
          ].map(field => (
            <label className="range-field" key={field.key}>
              <span>{field.label}</span>
              <output>{field.key === 'scale' ? `${Math.round(field.value * 100)}%` : field.key === 'angle' ? `${Math.round(field.value)}°` : `${field.value}%`}</output>
              <input type="range" min={field.min} max={field.max} step={field.step} value={field.value}
                onPointerDown={finishField} onPointerUp={finishField} onPointerCancel={finishField}
                onBlur={finishField} onKeyUp={finishField}
                onChange={event => changeField({ [field.key]: Number(event.target.value) })} />
            </label>
          ))}
          <button className="text-button" onClick={() => { finishField(); remove(selected.id) }}>Delete annotation</button>
          <button className="text-button" onClick={() => { finishField(); annotations.deselect() }}>Deselect annotation</button>
        </>
      )}
      <div className="annotation-actions">
        <button className="secondary-button" disabled={!annotations.canUndo} onClick={undo}>Undo</button>
        <button className="secondary-button" disabled={!annotations.canRedo} onClick={redo}>Redo</button>
      </div>
    </div>
  )
}
