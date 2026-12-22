import { useRef, useState } from 'react'
import { Check, SlidersHorizontal } from 'lucide-react'
import { styles } from '../handwriting'
import { defaultInkThickness, inks } from '../studio'
import StrokeText from './StrokeText'
import PaperSettings from './PaperSettings'
import TextPositionSettings from './TextPositionSettings'
import LayoutSettings from './LayoutSettings'
import AnnotationSettings from './AnnotationSettings'
import InkSwatches from './InkSwatches'

function HandwritingSettings({ draft, onChange, cursiveStatus }) {
  return (
    <fieldset className="field">
      <legend>Handwriting style</legend>
      <div className="style-options">
        {styles.map(style => (
          <button
            key={style.id}
            className={`style-option ${style.id === 'cursive' ? 'cursive-option' : ''} ${draft.style === style.id ? 'selected' : ''}`}
            disabled={style.id === 'cursive' && cursiveStatus !== 'ready'}
            aria-pressed={draft.style === style.id}
            onClick={() => onChange({ style: style.id })}
          >
            <span className="style-check">{draft.style === style.id && <Check size={12} />}</span>
            {style.id === 'cursive' ? (
              <span className="cursive-sample">{cursiveStatus === 'ready'
                ? 'The quick brown fox jumps over the lazy dog.'
                : cursiveStatus === 'error' ? 'Font unavailable' : 'Loading cursive font…'}</span>
            ) : (
              <svg viewBox="0 0 132 35" aria-hidden="true">
                <StrokeText text="Hello" style={style} x={4} y={1} scale={1.65} color="currentColor" />
              </svg>
            )}
            <span>{style.name}</span>
          </button>
        ))}
      </div>
      {cursiveStatus === 'error' && <p className="setting-hint" role="status">The cursive font could not be loaded.</p>}
    </fieldset>
  )
}

function InkSettings({ ink, onChange }) {
  return (
    <fieldset className="field">
      <legend>Ink color</legend>
      <InkSwatches color={inks[ink].color} onSelect={key => onChange({ ink: key })} />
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

const sections = [
  { id: 'handwriting', label: 'Handwriting' },
  { id: 'paper', label: 'Paper' },
  { id: 'position', label: 'Text Position' },
  { id: 'layout', label: 'Layout' },
  { id: 'effects', label: 'Handwriting Effects' },
]

export default function AppearancePanel({
  draft, onChange, pageSize, writingArea, adjustingPaper, onAdjustingPaper,
  adjustingAlignment, onAdjustingAlignment, annotations, cursiveStatus,
}) {
  const [section, setSection] = useState('handwriting')
  const settingsScroll = useRef(null)

  function selectSection(id) {
    setSection(id)
    if (settingsScroll.current) settingsScroll.current.scrollTop = 0
    if (id !== 'paper') { onAdjustingPaper(false); onAdjustingAlignment(false) }
    annotations.setEditing(id === 'effects')
    if (id === 'effects') { onAdjustingPaper(false); onAdjustingAlignment(false) }
  }

  function handleTabKeys(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % sections.length
    else if (event.key === 'ArrowLeft') next = (index + sections.length - 1) % sections.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = sections.length - 1
    else return
    event.preventDefault()
    selectSection(sections[next].id)
    document.getElementById('settings-tab-' + sections[next].id)?.focus()
  }

  return (
    <section className="panel appearance-panel" aria-labelledby="appearance-heading">
      <div className="panel-heading">
        <div className="heading-icon"><SlidersHorizontal size={19} /></div>
        <div><h2 id="appearance-heading">Appearance</h2><p>Writing and paper settings</p></div>
      </div>
      <div className="settings-tabs" role="tablist" aria-label="Appearance sections">
        {sections.map(({ id, label }, index) => (
          <button
            key={id}
            id={'settings-tab-' + id}
            role="tab"
            aria-selected={section === id}
            aria-controls={'settings-page-' + id}
            tabIndex={section === id ? 0 : -1}
            onClick={() => selectSection(id)}
            onKeyDown={event => handleTabKeys(event, index)}
          >{label}</button>
        ))}
      </div>
      <div ref={settingsScroll} className="panel-scroll appearance-fields" tabIndex={0} role="region" aria-label="Appearance settings">
        <div id="settings-page-handwriting" role="tabpanel" aria-labelledby="settings-tab-handwriting" hidden={section !== 'handwriting'} className="settings-page">
          <HandwritingSettings draft={draft} onChange={onChange} cursiveStatus={cursiveStatus} />
          <WritingSizeSettings draft={draft} onChange={onChange} />
          <InkSettings ink={draft.ink} onChange={onChange} />
        </div>
        <div id="settings-page-paper" role="tabpanel" aria-labelledby="settings-tab-paper" hidden={section !== 'paper'} className="settings-page">
          <p className="paper-size-label">{pageSize.name} portrait · {pageSize.widthMm} × {pageSize.heightMm} mm</p>
          <PaperSettings draft={draft} onChange={onChange} pageSize={pageSize} adjustingPaper={adjustingPaper} onAdjustingPaper={onAdjustingPaper}
            adjustingAlignment={adjustingAlignment} onAdjustingAlignment={onAdjustingAlignment} />
        </div>
        <div id="settings-page-position" role="tabpanel" aria-labelledby="settings-tab-position" hidden={section !== 'position'} className="settings-page">
          <TextPositionSettings position={draft.position} margins={draft.margins} area={writingArea} onChange={onChange} pageSize={pageSize} pageAlignment={draft.pageAlignment} />
        </div>
        <div id="settings-page-layout" role="tabpanel" aria-labelledby="settings-tab-layout" hidden={section !== 'layout'} className="settings-page">
          <LayoutSettings draft={draft} onChange={onChange} area={writingArea} />
        </div>
        <div id="settings-page-effects" role="tabpanel" aria-labelledby="settings-tab-effects" hidden={section !== 'effects'} className="settings-page">
          <AnnotationSettings annotations={annotations} />
        </div>
      </div>
    </section>
  )
}
