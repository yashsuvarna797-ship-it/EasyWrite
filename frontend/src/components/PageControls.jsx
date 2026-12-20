import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'

export default function PageControls({ current, count, onChange, onAdd, onDelete }) {
  return (
    <div className="page-controls">
      <div className="page-navigation">
        <button
          className="small-button"
          aria-label="Previous editable page"
          disabled={current === 0}
          onClick={() => onChange(current - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        <span>Page {current + 1} of {count}</span>
        <button
          className="small-button"
          aria-label="Next editable page"
          disabled={current === count - 1}
          onClick={() => onChange(current + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="page-actions">
        <button className="secondary-button" onClick={onAdd}><Plus size={16} /> Add Page</button>
        <button
          className="small-button"
          aria-label="Delete current page"
          title="Delete current page"
          disabled={count === 1}
          onClick={onDelete}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
