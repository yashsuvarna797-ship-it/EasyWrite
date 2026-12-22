import { Check } from 'lucide-react'
import { inks } from '../inkColors'

export default function InkSwatches({ color, onSelect, label = 'Ink colours' }) {
  return (
    <div className="ink-options" role="group" aria-label={label}>
      {Object.entries(inks).map(([key, option]) => {
        const active = color?.toLowerCase() === option.color
        return (
          <button key={key} type="button" className={`ink-swatch ${active ? 'active' : ''}`}
            style={{ '--ink': option.color }} aria-label={option.name} title={option.name}
            aria-pressed={active} onClick={() => onSelect(key, option.color)}>
            {active && <Check size={14} />}
          </button>
        )
      })}
    </div>
  )
}
