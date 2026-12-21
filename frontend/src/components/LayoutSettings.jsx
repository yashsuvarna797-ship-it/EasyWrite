export default function LayoutSettings({ draft, onChange }) {
  return (
    <>
      <fieldset className="field">
        <legend>Text alignment</legend>
        <div className="segmented">
          {['left', 'center', 'right'].map(alignment => (
            <button
              key={alignment}
              aria-pressed={draft.alignment === alignment}
              className={draft.alignment === alignment ? 'active' : ''}
              onClick={() => onChange({ alignment })}
            >{alignment[0].toUpperCase() + alignment.slice(1)}</button>
          ))}
        </div>
      </fieldset>
      <label className="range-field">
        <span>Line spacing</span>
        <output>{draft.position.lineSpacing}</output>
        <input
          type="range" min="20" max="55" step="1" value={draft.position.lineSpacing}
          onChange={event => onChange({ position: { ...draft.position, lineSpacing: Number(event.target.value) } })}
        />
      </label>
    </>
  )
}
