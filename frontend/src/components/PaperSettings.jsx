import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { readPaperFile } from '../paperUpload'
import { defaultPaperCrop } from '../studio'
import PaperCropEditor from './PaperCropEditor'
import PageAlignmentSettings from './PageAlignmentSettings'

export default function PaperSettings({
  draft, onChange, pageSize, adjustingPaper, onAdjustingPaper, adjustingAlignment, onAdjustingAlignment,
}) {
  const fileInput = useRef(null)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    // Allow selecting the same file again after an error.
    event.target.value = ''
    if (!file) return

    setUploading(true)
    setUploadMessage('')
    setUploadError('')
    try {
      const customPaper = await readPaperFile(file)
      onChange({ customPaper, paper: 'custom', paperCrop: { ...defaultPaperCrop } })
      setUploadMessage('Custom paper is ready.')
    } catch (error) {
      setUploadError(error.message || 'The image could not be read.')
    } finally {
      setUploading(false)
    }
  }

  function selectPaper(paper) {
    if (paper === 'custom' && !draft.customPaper) {
      fileInput.current?.click()
    } else {
      onChange({ paper })
      setUploadMessage('')
      setUploadError('')
    }
  }

  function removePaper() {
    onChange({
      customPaper: null,
      paper: draft.paper === 'custom' ? 'ruled' : draft.paper,
    })
    setUploadMessage('Custom paper removed.')
    setUploadError('')
  }

  return (
    <div className="paper-settings">
      <fieldset className="field">
        <legend>Paper type</legend>
        <div className="segmented">
          {['ruled', 'plain', 'custom'].map(paper => (
            <button
              key={paper}
              type="button"
              className={draft.paper === paper ? 'active' : ''}
              aria-pressed={draft.paper === paper}
              onClick={() => selectPaper(paper)}
            >
              {paper === 'custom' ? 'Custom Paper' : paper === 'ruled' ? 'Ruled' : 'Plain'}
            </button>
          ))}
        </div>
      </fieldset>

      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        aria-label="Upload custom paper"
        onChange={handleUpload}
      />
      {uploading && <p className="setting-hint" role="status">Loading paper image…</p>}
      {uploadError && <p className="setting-hint upload-error" role="alert">{uploadError}</p>}
      {uploadMessage && <p className="setting-hint" role="status">{uploadMessage}</p>}
      {draft.paper === 'custom' && (
        <div className="custom-settings">
          <div className="upload-row">
            <span className="file-name">{draft.customPaper?.name}</span>
            <button className="secondary-button" disabled={uploading} onClick={() => fileInput.current?.click()}>
              <ImagePlus size={16} /> Replace
            </button>
            <button className="small-button" disabled={uploading} aria-label="Remove custom paper" onClick={removePaper}>
              <Trash2 size={16} />
            </button>
          </div>
          <p className="setting-hint">Images start in Fit mode. Maximum 20 MB.</p>
          <PaperCropEditor
            image={draft.customPaper}
            crop={draft.paperCrop}
            pageSize={pageSize}
            adjusting={adjustingPaper}
            onAdjustingPaper={onAdjustingPaper}
            onChange={paperCrop => onChange({ paperCrop })}
          />
        </div>
      )}
      <PageAlignmentSettings
        alignment={draft.pageAlignment}
        image={draft.paper === 'custom' ? draft.customPaper : null}
        adjusting={adjustingAlignment}
        onAdjusting={onAdjustingAlignment}
        onChange={pageAlignment => onChange({ pageAlignment })}
      />
    </div>
  )
}
