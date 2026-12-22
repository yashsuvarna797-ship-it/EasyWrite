import { useRef } from 'react'
import { FileText, RotateCcw } from 'lucide-react'

export default function SheetEditor({ draft, pageIndex, onChange, onReset, saveStatus }) {
  const textAreaRef = useRef(null)
  const page = draft.pages[pageIndex]
  const wordCount = page.body.trim() ? page.body.trim().split(/\s+/).length : 0

  function updateContent(body) {
    onChange({
      pages: draft.pages.map(item => item.id === page.id ? { ...item, body } : item),
    })
  }

  function insertBreak(text) {
    const editor = textAreaRef.current
    if (!editor) return

    // Insert at the current selection so the editing controls work anywhere
    // in the text, including when a passage is selected.
    const start = editor.selectionStart
    const end = editor.selectionEnd
    updateContent(page.body.slice(0, start) + text + page.body.slice(end))
    requestAnimationFrame(() => {
      editor.focus({ preventScroll: true })
      editor.setSelectionRange(start + text.length, start + text.length)
    })
  }

  return (
    <section className="panel content-panel" aria-labelledby="content-heading">
      <div className="panel-heading">
        <div className="heading-icon"><FileText size={19} /></div>
        <div><h2 id="content-heading">Content</h2><p>Editing page {pageIndex + 1} of {draft.pages.length}</p></div>
      </div>

      <div className="panel-scroll content-fields" tabIndex={0} role="region" aria-label="Content editor fields">
        <div className="field">
          <label htmlFor="title">Assignment title (optional)</label>
          <input
            id="title"
            value={draft.title}
            maxLength={75}
            placeholder="Assignment title (optional)"
            onChange={event => onChange({ title: event.target.value })}
          />
          <label className="title-bold-toggle">
            <input type="checkbox" checked={draft.titleBold}
              onChange={event => onChange({ titleBold: event.target.checked })} />
            Bold title
          </label>
        </div>

        <div className="field content-field">
          <label htmlFor="body">Page content</label>
          <div className="text-tools" aria-label="Text editing controls">
            <button onClick={() => insertBreak('\n')}>Line break</button>
            <button onClick={() => insertBreak('\n\n')}>Paragraph</button>
          </div>
          <textarea
            ref={textAreaRef}
            id="body"
            value={page.body}
            placeholder="Type or paste your text here…"
            onChange={event => updateContent(event.target.value)}
          />
          <div className="field-meta">
            <span>Long text continues onto another sheet</span>
            <span>{wordCount} words</span>
          </div>
        </div>
      </div>

      <div className="panel-footer">
        <span className="save-status" role="status">{saveStatus}</span>
        <button className="reset-button" onClick={onReset}><RotateCcw size={15} /> Reset example</button>
      </div>
    </section>
  )
}
