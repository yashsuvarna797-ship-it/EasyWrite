import { useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Layers3 } from 'lucide-react'
import { downloadPaper } from '../exportPaper'
import { inks } from '../studio'
import PaperSheet from './PaperSheet'

export default function SheetPreview({ draft, sheet, style, index, count, onChange, sheetRef, pageSize }) {
  const [downloadStatus, setDownloadStatus] = useState('')
  const [downloading, setDownloading] = useState(false)

  async function handleDownload() {
    if (!sheetRef.current) return
    setDownloading(true)
    setDownloadStatus('')
    try {
      await downloadPaper(sheetRef.current, draft.title, index + 1, pageSize)
      setDownloadStatus('PNG downloaded.')
    } catch {
      setDownloadStatus('Could not download the PNG. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section className="panel preview-panel" aria-labelledby="preview-heading">
      <div className="panel-heading">
        <div className="heading-icon"><Layers3 size={21} /></div>
        <div>
          <h2 id="preview-heading">Sheet preview</h2>
          <p>{pageSize.name} portrait · {pageSize.widthMm} × {pageSize.heightMm} mm</p>
        </div>
      </div>
      <div className="preview-stage">
        <div className="paper-stack">
          <PaperSheet
            sheetRef={sheetRef}
            draft={draft}
            sheet={sheet}
            style={style}
            ink={inks[draft.ink].color}
            sheetNumber={index + 1}
            sheetCount={count}
            pageSize={pageSize}
          />
        </div>
      </div>
      <div className="preview-footer">
        <div className="page-navigation">
          <button className="small-button" aria-label="Previous sheet" disabled={index === 0} onClick={() => onChange(index - 1)}>
            <ChevronLeft size={17} />
          </button>
          <span>Sheet {index + 1} of {count}</span>
          <button className="small-button" aria-label="Next sheet" disabled={index === count - 1} onClick={() => onChange(index + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
        <button className="download-button" disabled={downloading} onClick={handleDownload}>
          <Download size={17} /> {downloading ? 'Preparing…' : 'Download PNG'}
        </button>
      </div>
      {downloadStatus && <p className="export-status" role="status">{downloadStatus}</p>}
    </section>
  )
}
