import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { readPaperFile } from '../paperUpload'
import { defaultPaperCrop, defaultPosition } from '../studio'
import PaperCropEditor from './PaperCropEditor'

const positionFields = [
  { key: 'left', label: 'Horizontal position', min: 25, max: 220, step: 1 },
  { key: 'top', label: 'Vertical position', min: 100, max: 350, step: 1 },
  { key: 'lineSpacing', label: 'Line spacing', min: 20, max: 55, step: 1 },
  { key: 'fontSize', label: 'Font size', min: 18, max: 38, step: 0.1 },
]

export default function PaperSettings({ draft, onChange, pageSize }) {
  const fileInput = useRef(null)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploading, setUploading] = useState(false)

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    // Allow selecting the same file again after an error.
    event.target.value = ''
    if (!file) return

    setUploading(true)
    setUploadMessage('')
    try {
      const customPaper = await readPaperFile(file)
      onChange({ customPaper, paper: 'custom', paperCrop: { ...defaultPaperCrop } })
      setUploadMessage('Custom paper is ready.')
    } catch (error) {
      setUploadMessage(error.message)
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
    }
  }

  function removePaper() {
    onChange({
      customPaper: null,
      paper: draft.paper === 'custom' ? 'ruled' : draft.paper,
    })
    setUploadMessage('Custom paper removed.')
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
          <p className="setting-hint">Images start in Fit mode. Maximum 3 MB.</p>
          <PaperCropEditor
            image={draft.customPaper}
            crop={draft.paperCrop}
            pageSize={pageSize}
            onChange={paperCrop => onChange({ paperCrop })}
          />
          <fieldset className="field">
            <legend>Text positioning</legend>
            <div className="position-grid">
              {positionFields.map(field => (
                <label className="position-field" key={field.key}>
                  <span>{field.label}</span>
                  <input
                    type="range"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={draft.position[field.key]}
                    onChange={event => onChange({
                      position: { ...draft.position, [field.key]: Number(event.target.value) },
                    })}
                  />
                  <output>{draft.position[field.key]}</output>
                </label>
              ))}
            </div>
            <button className="text-button" onClick={() => onChange({ position: { ...defaultPosition } })}>
              Reset positioning
            </button>
          </fieldset>
        </div>
      )}
      {uploadMessage && <p className="setting-hint" role="status">{uploadMessage}</p>}
    </div>
  )
}
