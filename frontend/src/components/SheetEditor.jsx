import { Check, FileText, RotateCcw } from 'lucide-react'
import { styles } from '../handwriting'
import { inks } from '../studio'
import StrokeText from './StrokeText'
import PageControls from './PageControls'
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
            <span className="style-check">{draft.style === style.id && <Check size={12} strokeWidth={3} />}</span>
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

function InkThickness({ thickness, onChange }) {
  return (
    <fieldset className="field">
      <legend>Ink Thickness</legend>
      <label className="thickness-control">
        <span>Thin</span>
        <input
          type="range"
          min="70"
          max="130"
          step="5"
          value={thickness}
          aria-label="Ink Thickness"
          aria-valuetext={`${thickness}%`}
          onChange={event => onChange({ inkThickness: Number(event.target.value) })}
        />
        <span>Thick</span>
        <output>{thickness}%</output>
      </label>
      <button className="text-button" onClick={() => onChange({ inkThickness: 100 })}>
        Reset thickness
      </button>
    </fieldset>
  )
}

export default function SheetEditor({ draft, pageIndex, onChange, pageActions, onReset, saveStatus, pageSize }) {
  const page = draft.pages[pageIndex]
  const wordCount = page.body.trim() ? page.body.trim().split(/\s+/).length : 0

  return (
    <section className="panel editor-panel" aria-labelledby="editor-heading">
      <div className="panel-heading">
        <div className="heading-icon"><FileText size={21} /></div>
        <div><h2 id="editor-heading">Sheet editor</h2><p>Write and customize your sheet</p></div>
      </div>
      <div className="editor-content">
        <div className="field">
          <label htmlFor="title">Assignment title (optional)</label>
          <input
            id="title"
            value={draft.title}
            maxLength={75}
            placeholder="Assignment title (optional)"
            onChange={event => onChange({ title: event.target.value })}
          />
        </div>

        <PageControls current={pageIndex} count={draft.pages.length} {...pageActions} />
        <div className="field">
          <label htmlFor="body">Page content</label>
          <textarea
            id="body"
            value={page.body}
            placeholder="Type or paste your text here…"
            onChange={event => onChange({
              pages: draft.pages.map(item => item.id === page.id ? { ...item, body: event.target.value } : item),
            })}
          />
          <div className="field-meta"><span>Long text continues onto another sheet</span><span>{wordCount} words</span></div>
        </div>

        <HandwritingSettings draft={draft} onChange={onChange} />
        <InkThickness thickness={draft.inkThickness} onChange={onChange} />
        <div className="customization">
          <PaperSettings draft={draft} onChange={onChange} pageSize={pageSize} />
          <InkSettings ink={draft.ink} onChange={onChange} />
        </div>
      </div>
      <div className="editor-footer">
        <span className="save-status" role="status">{saveStatus}</span>
        <button className="reset-button" onClick={onReset}><RotateCcw size={15} /> Reset example</button>
      </div>
    </section>
  )
}
