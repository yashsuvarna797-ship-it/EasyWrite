import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'

export default function PageControls({ current, count, onChange, onAdd, onDelete, canDelete }) {
  return (
    <div className="page-controls">
      <div className="page-navigation">
        <button
          className="small-button"
          aria-label="Previous sheet"
          disabled={current === 0}
          onClick={() => onChange(current - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        <span>Sheet {current + 1} of {count}</span>
        <button
          className="small-button"
          aria-label="Next sheet"
          disabled={current === count - 1}
          onClick={() => onChange(current + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="page-actions">
        <button className="secondary-button" aria-label="Add Page" title="Add Page" onClick={onAdd}>
          <Plus size={16} /> <span className="add-page-label">Add Page</span>
        </button>
        <button
          className="small-button"
          aria-label="Delete editable page"
          title="Delete this editable page and its continuation sheets"
          disabled={!canDelete}
          onClick={onDelete}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
