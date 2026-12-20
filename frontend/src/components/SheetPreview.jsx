import { useEffect, useRef, useState } from 'react'
import { Download, Layers3 } from 'lucide-react'
import { downloadPaper } from '../exportPaper'
import { inks } from '../studio'
import PaperSheet from './PaperSheet'
import PageControls from './PageControls'

export default function SheetPreview({
  draft, sheet, style, index, count, onChange, sheetRef, pageSize, pageActions,
}) {
  const [downloadStatus, setDownloadStatus] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const previewScrollRef = useRef(null)

  useEffect(() => {
    // A newly selected sheet should start at the top of the preview.
    if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0
  }, [index])

  async function handleDownload() {
    if (!sheetRef.current) return
    setDownloading(true)
    setDownloadStatus(null)
    try {
      await downloadPaper(sheetRef.current, draft.title, index + 1, pageSize)
      setDownloadStatus({ index, message: 'PNG downloaded.' })
    } catch {
      setDownloadStatus({ index, message: 'Could not download the PNG. Please try again.' })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section className="panel preview-panel" aria-labelledby="preview-heading">
      <div className="panel-heading">
        <div className="heading-icon"><Layers3 size={19} /></div>
        <div>
          <h2 id="preview-heading">Live preview</h2>
          <p>{pageSize.name} portrait · {pageSize.widthMm} × {pageSize.heightMm} mm</p>
        </div>
      </div>

      <div className="preview-controls">
        <PageControls current={index} count={count} onChange={onChange} {...pageActions} />
      </div>

      <div ref={previewScrollRef} className="panel-scroll preview-scroll" tabIndex={0} role="region" aria-label="Assignment page preview">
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
      </div>

      <div className="panel-footer preview-footer">
        <span className="export-status" role="status">{downloadStatus?.index === index ? downloadStatus.message : ''}</span>
        <button className="download-button" disabled={downloading} onClick={handleDownload}>
          <Download size={17} /> {downloading ? 'Preparing…' : 'Download PNG'}
        </button>
      </div>
    </section>
  )
}
