import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import SheetEditor from './components/SheetEditor'
import SheetPreview from './components/SheetPreview'
import { styles } from './handwriting'
import { buildSheets, createPage, exampleDraft, loadDraft, STORAGE_KEY } from './studio'
import { getImageDimensions } from './paperUpload'
import { defaultPageSize } from './pageSizes'
import './App.css'

export default function App() {
  const [draft, setDraft] = useState(loadDraft)
  const [pageIndex, setPageIndex] = useState(0)
  const [continuation, setContinuation] = useState(0)
  const [saveStatus, setSaveStatus] = useState('Local draft')
  const [guideOpen, setGuideOpen] = useState(false)
  const sheetRef = useRef(null)
  const guideRef = useRef(null)

  const style = styles.find(option => option.id === draft.style) || styles[0]
  const sheets = useMemo(
    () => buildSheets(draft.pages, draft.title, style, draft.position, defaultPageSize),
    [draft.pages, draft.title, style, draft.position],
  )
  const page = draft.pages[pageIndex]
  const sheetIndex = Math.max(0, sheets.findIndex(
    sheet => sheet.pageId === page.id && sheet.continuation === continuation,
  ))
  const sheet = sheets[sheetIndex]

  useEffect(() => {
    const image = draft.customPaper
    if (!image || (image.width && image.height)) return

    // Older saved uploads do not include dimensions. Read them once so the
    // new crop controls also work with those existing drafts.
    let cancelled = false
    getImageDimensions(image.dataUrl).then(dimensions => {
      if (cancelled) return
      setDraft(previous => previous.customPaper?.dataUrl === image.dataUrl
        ? { ...previous, customPaper: { ...previous.customPaper, ...dimensions } }
        : previous)
    }).catch(() => {
      // The original upload can still be replaced from the paper settings.
    })

    return () => { cancelled = true }
  }, [draft.customPaper])

  useEffect(() => {
    // Wait briefly after typing before saving a potentially large paper image.
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
        setSaveStatus('Saved locally')
      } catch {
        setSaveStatus('Could not save locally. Your current session still works.')
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [draft])

  useEffect(() => {
    if (guideOpen && !guideRef.current?.open) guideRef.current?.showModal()
    if (!guideOpen && guideRef.current?.open) guideRef.current?.close()
  }, [guideOpen])

  function updateDraft(changes) {
    setDraft(previous => ({ ...previous, ...changes }))
    setContinuation(0)
  }

  function selectPage(index) {
    setPageIndex(index)
    setContinuation(0)
  }

  function selectSheet(index) {
    const selected = sheets[index]
    setPageIndex(draft.pages.findIndex(page => page.id === selected.pageId))
    setContinuation(selected.continuation)
  }

  function addPage() {
    setDraft(previous => ({ ...previous, pages: [...previous.pages, createPage()] }))
    setPageIndex(draft.pages.length)
    setContinuation(0)
  }

  function deletePage() {
    if (draft.pages.length === 1) return
    if (!window.confirm(`Delete page ${pageIndex + 1} and its content?`)) return

    setDraft(previous => ({
      ...previous,
      pages: previous.pages.filter(page => page.id !== previous.pages[pageIndex].id),
    }))
    setPageIndex(Math.max(0, pageIndex - 1))
    setContinuation(0)
  }

  function resetExample() {
    if (!window.confirm('Replace the current draft with the example?')) return
    setDraft(exampleDraft)
    selectPage(0)
  }

  return (
    <>
      <Header onOpenGuide={() => setGuideOpen(true)} />
      <main className="workspace">
        <section className="intro">
          <h1>Assignment studio</h1>
          <p>Turn your text into handwritten-style assignment sheets.</p>
        </section>
        <div className="studio-grid">
          <SheetEditor
            draft={draft}
            pageIndex={pageIndex}
            onChange={updateDraft}
            pageActions={{ onChange: selectPage, onAdd: addPage, onDelete: deletePage }}
            onReset={resetExample}
            saveStatus={saveStatus}
            pageSize={defaultPageSize}
          />
          <SheetPreview
            draft={draft}
            sheet={sheet}
            style={style}
            index={sheetIndex}
            count={sheets.length}
            onChange={selectSheet}
            sheetRef={sheetRef}
            pageSize={defaultPageSize}
          />
        </div>
      </main>
      <dialog
        ref={guideRef}
        className="guide-dialog"
        onClose={() => setGuideOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) setGuideOpen(false) }}
      >
        <div className="guide-content">
          <h2>How it works</h2>
          <ol>
            <li>Optionally add a title, then write or paste content into each page.</li>
            <li>Choose handwriting, ink, and paper. Upload an image to use your own paper.</li>
            <li>Browse the preview sheets and download each one as a PNG.</li>
          </ol>
          <button className="download-button" onClick={() => setGuideOpen(false)}>Back to studio</button>
        </div>
      </dialog>
    </>
  )
}
