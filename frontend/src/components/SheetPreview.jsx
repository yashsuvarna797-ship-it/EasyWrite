import { useEffect, useRef, useState } from 'react'
import { Download, Layers3 } from 'lucide-react'
import { downloadPaper } from '../exportPaper'
import { inks } from '../studio'
import PaperSheet from './PaperSheet'
import PageControls from './PageControls'
import TextPositionOverlay from './TextPositionOverlay'
import PaperAdjustmentOverlay from './PaperAdjustmentOverlay'
import PageRotationOverlay from './PageRotationOverlay'
import AnnotationOverlay from './AnnotationOverlay'
import { loadCursiveFont } from '../cursiveFont'

export default function SheetPreview({
  draft, sheet, style, index, count, onChange, onPositionChange, sheetRef, pageSize, pageActions,
  adjustingPaper, onAdjustingPaper, onPaperCropChange,
  adjustingAlignment, onAdjustingAlignment, onAlignmentChange,
  annotations, cursiveStatus,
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
      // The preview uses shaped font images, so never export before loading it.
      if (draft.style === 'cursive') await loadCursiveFont()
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
        {annotations.editing ? (
          <div className="paper-adjust-hint">
            <span>Select or drag an annotation to edit it.</span>
            <button className="text-button" onClick={() => annotations.setEditing(false)}>Done</button>
          </div>
        ) : adjustingAlignment ? (
          <div className="paper-adjust-hint">
            <span>Drag the rotation handle to tilt the handwriting.</span>
            <button className="text-button" onClick={() => onAdjustingAlignment(false)}>Done</button>
          </div>
        ) : adjustingPaper ? (
          <div className="paper-adjust-hint">
            <span>Drag the paper to reposition it.</span>
            <button className="text-button" onClick={() => onAdjustingPaper(false)}>Done</button>
          </div>
        ) : <p className="position-hint">Drag the handwriting to reposition it.</p>}
      </div>

      <div
        ref={previewScrollRef}
        className="panel-scroll preview-scroll"
        style={{ '--mobile-page-ratio': pageSize.width / pageSize.height }}
        tabIndex={0}
        role="region"
        aria-label="Assignment page preview"
      >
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
              annotations={annotations.items}
              pageSize={pageSize}
            />
            {annotations.editing ? (
              <AnnotationOverlay annotations={annotations} pageSize={pageSize} />
            ) : adjustingAlignment ? (
              <PageRotationOverlay frame={sheet.geometry.rotation} pageSize={pageSize}
                onChange={angle => onAlignmentChange({ enabled: true, angle })} />
            ) : adjustingPaper && draft.paper === 'custom' && draft.paperCrop.mode === 'crop' ? (
              <PaperAdjustmentOverlay
                image={draft.customPaper}
                crop={draft.paperCrop}
                pageSize={pageSize}
                onChange={onPaperCropChange}
              />
            ) : <TextPositionOverlay
              sheet={sheet}
              position={draft.position}
              style={style}
              pageSize={pageSize}
              margins={draft.margins}
              onChange={onPositionChange}
            />}
          </div>
        </div>
      </div>

      <div className="panel-footer preview-footer">
        <span className="export-status" role="status">{downloadStatus?.index === index ? downloadStatus.message : ''}</span>
        {draft.style === 'cursive' && cursiveStatus === 'error' && (
          <span role="alert">Select another handwriting style to export.</span>
        )}
        <button className="download-button" disabled={downloading || (draft.style === 'cursive' && cursiveStatus !== 'ready')} onClick={handleDownload}>
          <Download size={17} /> {downloading ? 'Preparing…' : 'Download PNG'}
        </button>
      </div>
    </section>
  )
}
