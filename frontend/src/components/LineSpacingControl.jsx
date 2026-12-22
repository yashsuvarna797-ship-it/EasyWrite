import { useState } from 'react'
import { lineSpacingRange, normalizeLineSpacing, stepLineSpacing } from '../lineSpacing'

export default function LineSpacingControl({ value, onChange }) {
  const [editingValue, setEditingValue] = useState(null)
  const { min, max, step } = lineSpacingRange

  function updateNumber(event) {
    setEditingValue(event.target.value)
    const number = event.target.valueAsNumber
    // Keep partial or out-of-range input editable until the field loses focus.
    if (Number.isFinite(number) && number >= min && number <= max) {
      onChange(normalizeLineSpacing(number))
    }
  }

  function finishEditing(event) {
    const number = event.target.valueAsNumber
    if (Number.isFinite(number)) onChange(normalizeLineSpacing(number))
    setEditingValue(null)
  }

  return (
    <fieldset className="field line-spacing-control">
      <legend>Line spacing</legend>
      <div className="spacing-stepper">
        <button type="button" aria-label="Decrease line spacing" disabled={value <= min}
          onClick={() => onChange(stepLineSpacing(value, -1))}>−</button>
        <input
          type="number" inputMode="decimal" aria-label="Exact line spacing"
          min={min} max={max} step={step}
          value={editingValue ?? value.toFixed(1)}
          onFocus={() => setEditingValue(value.toFixed(1))}
          onChange={updateNumber} onBlur={finishEditing}
          onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
        />
        <button type="button" aria-label="Increase line spacing" disabled={value >= max}
          onClick={() => onChange(stepLineSpacing(value, 1))}>+</button>
      </div>
      <input className="spacing-slider" type="range" min={min} max={max} step={step}
        aria-label="Line spacing slider" value={value}
        onChange={event => onChange(normalizeLineSpacing(Number(event.target.value)))} />
    </fieldset>
  )
}
