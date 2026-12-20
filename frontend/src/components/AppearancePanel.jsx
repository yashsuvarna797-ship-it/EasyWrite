import { Check, SlidersHorizontal } from 'lucide-react'
import { styles } from '../handwriting'
import { defaultInkThickness, inks } from '../studio'
import StrokeText from './StrokeText'
import PaperSettings from './PaperSettings'

function HandwritingSettings({ draft, onChange }) {
  return (
    <fieldset className="field">
      <legend>Handwriting style</legend>
      <div className="style-options">
        {styles.map(style => (
          <button
            key={style.id}
            className={`style-option ${draft.style === style.id ? 'selected' : ''}`}
            aria-pressed={draft.style === style.id}
            onClick={() => onChange({ style: style.id })}
          >
            <span className="style-check">{draft.style === style.id && <Check size={12} />}</span>
            <svg viewBox="0 0 132 35" aria-hidden="true">
              <StrokeText text="Hello" style={style} x={4} y={1} scale={1.65} color="currentColor" />
            </svg>
            <span>{style.name}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function InkSettings({ ink, onChange }) {
  return (
    <fieldset className="field">
      <legend>Ink color</legend>
      <div className="ink-options">
        {Object.entries(inks).map(([key, option]) => (
          <button
            key={key}
            className={`ink-swatch ${ink === key ? 'active' : ''}`}
            style={{ '--ink': option.color }}
            aria-label={option.name}
            title={option.name}
            aria-pressed={ink === key}
            onClick={() => onChange({ ink: key })}
          >
            {ink === key && <Check size={14} />}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function WritingSizeSettings({ draft, onChange }) {
  return (
    <div className="writing-sizes">
      <label className="range-field">
        <span>Font size</span>
        <output>{draft.position.fontSize}</output>
        <input
          type="range"
          min="18"
          max="38"
          step="0.1"
          value={draft.position.fontSize}
          onChange={event => onChange({
            position: { ...draft.position, fontSize: Number(event.target.value) },
          })}
        />
      </label>
      <label className="range-field">
        <span>Ink thickness</span>
        <output>{draft.inkThickness}%</output>
        <input
          type="range"
          min="70"
          max="130"
          step="5"
          value={draft.inkThickness}
          aria-valuetext={`${draft.inkThickness}%`}
          onChange={event => onChange({ inkThickness: Number(event.target.value) })}
        />
      </label>
      <button className="text-button" onClick={() => onChange({ inkThickness: defaultInkThickness })}>
        Reset thickness
      </button>
    </div>
  )
}

export default function AppearancePanel({ draft, onChange, pageSize }) {
  return (
    <section className="panel appearance-panel" aria-labelledby="appearance-heading">
      <div className="panel-heading">
        <div className="heading-icon"><SlidersHorizontal size={19} /></div>
        <div><h2 id="appearance-heading">Appearance</h2><p>Writing and paper settings</p></div>
      </div>
      <div className="panel-scroll appearance-fields" tabIndex={0} role="region" aria-label="Appearance settings">
        <details className="settings-section" open>
          <summary>Handwriting &amp; ink</summary>
          <div className="settings-body">
            <HandwritingSettings draft={draft} onChange={onChange} />
            <WritingSizeSettings draft={draft} onChange={onChange} />
            <InkSettings ink={draft.ink} onChange={onChange} />
          </div>
        </details>
        <details className="settings-section" open>
          <summary>Paper &amp; layout</summary>
          <div className="settings-body">
            <p className="paper-size-label">{pageSize.name} portrait · {pageSize.widthMm} × {pageSize.heightMm} mm</p>
            <PaperSettings draft={draft} onChange={onChange} pageSize={pageSize} />
          </div>
        </details>
      </div>
    </section>
  )
}
