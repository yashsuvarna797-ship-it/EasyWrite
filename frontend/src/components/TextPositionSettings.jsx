import { defaultPosition } from '../studio'
import { defaultMargins, clampPosition, getPositionLimits } from '../textPosition'

export default function TextPositionSettings({ position, margins, area, onChange, pageSize, pageAlignment }) {
  const limits = getPositionLimits(position, pageSize, area, margins, pageAlignment)
  const fields = [
    { key: 'left', label: 'Horizontal position', ...limits.left },
    { key: 'top', label: 'Vertical position', ...limits.top },
  ]

  function resetPosition() {
    const next = { ...position, left: area.x + defaultPosition.left, top: area.y + defaultPosition.top }
    onChange({ position: clampPosition(next, pageSize, area, margins, pageAlignment) })
  }

  return (
    <>
      <p className="setting-hint">Drag the handwriting in the live preview with your mouse or finger, or use these controls.</p>
      <fieldset className="field">
        <legend>Text position</legend>
        <div className="position-grid">
          {fields.map(field => (
            <label className="position-field" key={field.key}>
              <span>{field.label}</span>
              <input
                type="range" min={field.min} max={field.max} step="any"
                value={position[field.key]}
                onChange={event => onChange({ position: { ...position, [field.key]: Number(event.target.value) } })}
              />
              <output>{Math.round(position[field.key])}</output>
            </label>
          ))}
        </div>
        <button className="text-button" onClick={resetPosition}>Reset position</button>
      </fieldset>
      <fieldset className="field">
        <legend>Page margins</legend>
        <div className="position-grid">
          {Object.keys(defaultMargins).map(side => (
            <label className="position-field" key={side}>
              <span>{side[0].toUpperCase() + side.slice(1)} margin</span>
              <input
                type="range" min="0" max="120" step="1" value={margins[side]}
                onChange={event => onChange({ margins: { ...margins, [side]: Number(event.target.value) } })}
              />
              <output>{margins[side]}</output>
            </label>
          ))}
        </div>
        <button className="text-button" onClick={() => onChange({ margins: { ...defaultMargins } })}>Reset margins</button>
      </fieldset>
    </>
  )
}
