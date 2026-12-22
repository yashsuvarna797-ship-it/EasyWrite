import LineSpacingControl from './LineSpacingControl'
import { getTextGeometry } from '../textPosition'

export default function LayoutSettings({ draft, onChange, area }) {
  const { lineSpacing } = getTextGeometry(draft.position, area, draft.margins, draft.pageAlignment)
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
      <LineSpacingControl value={draft.position.lineSpacing}
        onChange={value => onChange({ position: { ...draft.position, lineSpacing: value } })} />
      {lineSpacing < draft.position.lineSpacing && (
        <p className="setting-hint">The fitted paper limits spacing to approximately {lineSpacing.toFixed(2)} page units.</p>
      )}
    </>
  )
}
