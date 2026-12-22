import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import SheetEditor from './components/SheetEditor'
import SheetPreview from './components/SheetPreview'
import AppearancePanel from './components/AppearancePanel'
import WorkspaceTabs, { WorkspaceDrawers, WorkspacePane } from './components/WorkspaceTabs'
import { styles } from './handwriting'
import { buildSheets, createPage, exampleDraft, loadDraft, STORAGE_KEY } from './studio'
import { getImageDimensions } from './paperUpload'
import { defaultPageSize } from './pageSizes'
import { clampPosition, getWritingArea } from './textPosition'
import { hasIndexedDraft, prepareDraftStorage, readIndexedDraft } from './draftStorage'
import { annotationPageKey } from './annotations'
import { useAnnotations } from './useAnnotations'
import { useTheme } from './useTheme'
import { useCursiveFont } from './useCursiveFont'
import './App.css'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const cursiveStatus = useCursiveFont()
  const [draft, setDraft] = useState(() => loadDraft())
  const [storageState, setStorageState] = useState(() => hasIndexedDraft(STORAGE_KEY) ? 'loading' : 'ready')
  const [pageIndex, setPageIndex] = useState(0)
  const [continuation, setContinuation] = useState(0)
  const [saveStatus, setSaveStatus] = useState('Local draft')
  const [guideOpen, setGuideOpen] = useState(false)
  const [activePanel, setActivePanel] = useState('preview')
  const [adjustingPaper, setAdjustingPaper] = useState(false)
  const [adjustingAlignment, setAdjustingAlignment] = useState(false)
  const sheetRef = useRef(null)
  const guideRef = useRef(null)

  const style = (draft.style === 'cursive' && cursiveStatus !== 'ready')
    ? styles[0] : styles.find(option => option.id === draft.style) || styles[0]
  const { paper, customPaper, paperCrop, margins, alignment, pageAlignment } = draft
  const writingArea = useMemo(
    () => getWritingArea({ paper, customPaper, paperCrop }),
    [paper, customPaper, paperCrop],
  )
  const sheets = useMemo(
    () => buildSheets(draft.pages, draft.title, style, draft.position, defaultPageSize, {
      area: writingArea, margins, alignment, pageAlignment,
    }),
    [draft.pages, draft.title, style, draft.position, writingArea, margins, alignment, pageAlignment],
  )
  const page = draft.pages[pageIndex]
  const matchingSheet = sheets.findIndex(
    sheet => sheet.pageId === page.id && sheet.continuation === continuation,
  )
  // A position change can reduce the number of continuation sheets.
  const sheetIndex = matchingSheet >= 0 ? matchingSheet : Math.max(0, sheets.findIndex(
    sheet => sheet.pageId === page.id,
  ))
  const sheet = sheets[sheetIndex]
  const annotations = useAnnotations(annotationPageKey(sheet.pageId, sheet.continuation), draft.annotations, setDraft, draft.annotationColor)

  useEffect(() => {
    if (storageState !== 'loading') return
    let cancelled = false
    readIndexedDraft().then(saved => {
      if (cancelled) return
      setDraft(loadDraft(saved))
      setStorageState('ready')
    }).catch(() => {
      if (cancelled) return
      setSaveStatus('Could not restore the saved draft. Changes will not be saved.')
      setStorageState('error')
    })
    return () => { cancelled = true }
  }, [storageState])

  useEffect(() => {
    const image = draft.customPaper
    if (!image || (image.width && image.height)) return

    // Older saved uploads do not include dimensions. Read them once so the
    // new crop controls also work with those existing drafts.
    let cancelled = false
    getImageDimensions(image.dataUrl).then(dimensions => {
      if (cancelled) return
      setDraft(previous => {
        if (previous.customPaper?.dataUrl !== image.dataUrl) return previous
        const next = { ...previous, customPaper: { ...previous.customPaper, ...dimensions } }
        return { ...next, position: clampPosition(next.position, defaultPageSize, getWritingArea(next), next.margins, next.pageAlignment) }
      })
    }).catch(() => {
      // The original upload can still be replaced from the paper settings.
    })

    return () => { cancelled = true }
  }, [draft.customPaper])

  useEffect(() => {
    if (storageState !== 'ready') return
    let cancelled = false
    // Wait briefly after typing before saving a potentially large paper image.
    const timer = setTimeout(async () => {
      try {
        const saved = await prepareDraftStorage(draft)
        if (cancelled) return
        localStorage.setItem(STORAGE_KEY, saved)
        setSaveStatus('Saved locally')
      } catch {
        if (cancelled) return
        setSaveStatus('Could not save locally. Your current session still works.')
      }
    }, 500)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [draft, storageState])

  useEffect(() => {
    if (guideOpen && !guideRef.current?.open) guideRef.current?.showModal()
    if (!guideOpen && guideRef.current?.open) guideRef.current?.close()
  }, [guideOpen])

  function updateDraft(changes) {
    setDraft(previous => {
      const next = { ...previous, ...changes }
      return {
        ...next,
        position: clampPosition(next.position, defaultPageSize, getWritingArea(next), next.margins, next.pageAlignment),
      }
    })
    if ((changes.paper && changes.paper !== 'custom') || changes.paperCrop?.mode === 'fit') {
      setAdjustingPaper(false)
    }
    if (changes.paperAlignment?.enabled === false) setAdjustingAlignment(false)
    if ('pages' in changes || 'title' in changes) setContinuation(0)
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
    setActivePanel('content')
  }

  function deletePage() {
    if (draft.pages.length === 1) return
    if (!window.confirm(`Delete editable page ${pageIndex + 1} and all of its continuation sheets?`)) return

    setDraft(previous => {
      const removedId = previous.pages[pageIndex].id
      return {
        ...previous,
        pages: previous.pages.filter(page => page.id !== removedId),
        annotations: Object.fromEntries(Object.entries(previous.annotations).filter(([key]) => {
          try { return JSON.parse(key)[0] !== removedId } catch { return false }
        })),
      }
    })
    setPageIndex(Math.max(0, pageIndex - 1))
    setContinuation(0)
  }

  function resetExample() {
    if (!window.confirm('Replace the current draft with the example?')) return
    setDraft(exampleDraft)
    annotations.clear()
    selectPage(0)
  }

  if (storageState === 'loading') return <p role="status">Loading saved draft…</p>
  if (draft.style === 'cursive' && cursiveStatus === 'loading') return <p role="status">Loading cursive font…</p>

  return (
    <>
      <Header onOpenGuide={() => setGuideOpen(true)} theme={theme} onToggleTheme={toggleTheme} />
      <main className="workspace" data-drawer-open={activePanel !== 'preview'}>
        <div className="intro">
          <h1>Assignment studio</h1>
          <p>Write, style, and preview your assignment.</p>
        </div>
        <WorkspaceTabs active={activePanel} onChange={setActivePanel} />
        <WorkspaceDrawers active={activePanel} onChange={setActivePanel} />
        <div className="studio-grid">
          <WorkspacePane name="content" active={activePanel === 'content'}>
            <SheetEditor
              draft={draft}
              pageIndex={pageIndex}
              onChange={updateDraft}
              onReset={resetExample}
              saveStatus={saveStatus}
            />
          </WorkspacePane>
          <WorkspacePane name="appearance" active={activePanel === 'appearance'}>
            <AppearancePanel
              draft={draft}
              onChange={updateDraft}
              pageSize={defaultPageSize}
              writingArea={writingArea}
              adjustingPaper={adjustingPaper}
              onAdjustingPaper={value => { setAdjustingPaper(value); if (value) setAdjustingAlignment(false) }}
              adjustingAlignment={adjustingAlignment}
              onAdjustingAlignment={value => { setAdjustingAlignment(value); if (value) setAdjustingPaper(false) }}
              annotations={annotations}
              cursiveStatus={cursiveStatus}
            />
          </WorkspacePane>
          <WorkspacePane name="preview" active={activePanel === 'preview'}>
            <SheetPreview
              draft={draft}
              sheet={sheet}
              style={style}
              index={sheetIndex}
              count={sheets.length}
              onChange={selectSheet}
              onPositionChange={position => updateDraft({ position })}
              onPaperCropChange={paperCrop => updateDraft({ paperCrop })}
              adjustingPaper={adjustingPaper}
              onAdjustingPaper={setAdjustingPaper}
              adjustingAlignment={adjustingAlignment}
              onAdjustingAlignment={setAdjustingAlignment}
              onAlignmentChange={pageAlignment => updateDraft({ pageAlignment })}
              annotations={annotations}
              cursiveStatus={cursiveStatus}
              sheetRef={sheetRef}
              pageSize={defaultPageSize}
              pageActions={{ onAdd: addPage, onDelete: deletePage, canDelete: draft.pages.length > 1 }}
            />
          </WorkspacePane>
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
