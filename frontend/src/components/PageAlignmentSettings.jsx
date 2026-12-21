import { useEffect, useRef, useState } from 'react'
import { defaultPageAlignment, normalizeAngle } from '../pageAlignment'
import { detectImageTilt } from '../detectPageTilt'

export default function PageAlignmentSettings({ alignment, image, adjusting, onAdjusting, onChange }) {
  const [input, setInput] = useState(null)
  const [message, setMessage] = useState('')
  const [detecting, setDetecting] = useState(false)
  const request = useRef(0)

  // Ignore an analysis result if the user replaces the image in the meantime.
  useEffect(() => () => { request.current += 1 }, [image])

  function setAngle(angle) {
    onChange({ enabled: true, angle: normalizeAngle(angle) })
  }

  async function detect() {
    const current = ++request.current
    setDetecting(true)
    setMessage('')
    try {
      const angle = await detectImageTilt(image.dataUrl)
      if (current !== request.current) return
      if (angle === null) {
        setMessage('No reliable page lines found. Adjust the angle manually.')
      } else {
        setAngle(angle)
        setMessage(`Detected line angle ${angle.toFixed(1)}°. Fine-tune if needed.`)
      }
    } catch {
      if (current === request.current) setMessage('Automatic detection is unavailable. Adjust the angle manually.')
    } finally {
      setDetecting(false)
    }
  }

  function commitAngle() {
    if (input !== null && input.trim() !== '' && Number.isFinite(Number(input))) setAngle(Number(input))
    setInput(null)
  }

  return (
    <fieldset className="field alignment-settings">
      <legend>Page Alignment</legend>
      <label className="alignment-toggle">
        <input type="checkbox" checked={alignment.enabled} onChange={event => {
          onChange({ ...alignment, enabled: event.target.checked })
          if (!event.target.checked) onAdjusting(false)
        }} />
        Align handwriting to page tilt
      </label>
      {alignment.enabled && (
        <>
          <div className="alignment-actions">
            <button className="small-button" aria-label="Decrease angle" onClick={() => setAngle(alignment.angle - 0.1)}>−</button>
            <label className="angle-field">
              <span className="sr-only">Rotation angle in degrees</span>
              <input type="number" min="-20" max="20" step="0.1"
                value={input ?? alignment.angle.toFixed(1)}
                onFocus={() => setInput(alignment.angle.toFixed(1))}
                onChange={event => setInput(event.target.value)}
                onBlur={commitAngle}
                onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
              <span>°</span>
            </label>
            <button className="small-button" aria-label="Increase angle" onClick={() => setAngle(alignment.angle + 0.1)}>+</button>
          </div>
          <p className="setting-hint">Positive angles turn clockwise. Drag the handle in the preview for manual adjustment.</p>
          <button className="secondary-button" onClick={() => onAdjusting(!adjusting)}>
            {adjusting ? 'Finish rotating' : 'Rotate in preview'}
          </button>
        </>
      )}
      {image && (
        <button className="secondary-button" disabled={detecting} onClick={detect}>
          {detecting ? 'Detecting…' : 'Detect line angle'}
        </button>
      )}
      {message && <p className="setting-hint" role="status">{message}</p>}
      <button className="text-button" onClick={() => {
        onChange({ ...defaultPageAlignment })
        onAdjusting(false)
        setMessage('')
      }}>Reset alignment</button>
    </fieldset>
  )
}
