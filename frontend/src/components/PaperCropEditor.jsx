import { defaultPaperCrop } from '../studio'
import { zoomCropAtPoint } from '../paperCrop'

// Paper movement happens on the main preview, so settings stay compact.
export default function PaperCropEditor({ image, crop, onChange, pageSize, adjusting, onAdjustingPaper }) {
  const isCrop = crop.mode === 'crop'
  const center = { x: pageSize.width / 2, y: pageSize.height / 2 }

  function selectMode(mode) {
    if (mode === crop.mode) return
    onChange({ ...defaultPaperCrop, mode })
    onAdjustingPaper(mode === 'crop')
  }

  function zoomBy(factor) {
    onChange(zoomCropAtPoint(image, crop, crop.zoom * factor, center, pageSize))
  }

  return (
    <fieldset className="field crop-editor">
      <legend>Image adjustment</legend>
      <div className="segmented crop-modes">
        <button aria-pressed={!isCrop} className={!isCrop ? 'active' : ''} onClick={() => selectMode('fit')}>Fit</button>
        <button aria-pressed={isCrop} className={isCrop ? 'active' : ''} onClick={() => selectMode('crop')}>
          {pageSize.name} Crop
        </button>
      </div>
      {isCrop ? (
        <>
          <p className="setting-hint">Move the paper in the live preview or adjust its zoom here.</p>
          <div className="crop-actions">
            <button className="small-button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.15)}>−</button>
            <span>{crop.zoom.toFixed(2)}×</span>
            <button className="small-button" aria-label="Zoom in" onClick={() => zoomBy(1.15)}>+</button>
          </div>
          <button className="secondary-button" onClick={() => onAdjustingPaper(!adjusting)}>
            {adjusting ? 'Finish adjusting' : 'Adjust in preview'}
          </button>
        </>
      ) : <p className="setting-hint">The whole image fits inside the page without cropping.</p>}
      <button className="text-button" onClick={() => {
        onChange({ ...defaultPaperCrop })
        onAdjustingPaper(false)
      }}>Reset image</button>
    </fieldset>
  )
}
