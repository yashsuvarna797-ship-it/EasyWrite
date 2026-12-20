const panels = [
  { id: 'content', label: 'Content' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'preview', label: 'Preview' },
]

export default function WorkspaceTabs({ active, onChange }) {
  function handleKeyDown(event, index) {
    let nextIndex
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % panels.length
    else if (event.key === 'ArrowLeft') nextIndex = (index + panels.length - 1) % panels.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = panels.length - 1
    else return

    event.preventDefault()
    const nextPanel = panels[nextIndex].id
    onChange(nextPanel)
    document.getElementById(`tab-${nextPanel}`)?.focus()
  }

  return (
    <div className="workspace-tabs" role="tablist" aria-label="Workspace panels">
      {panels.map((panel, index) => (
        <button
          key={panel.id}
          id={`tab-${panel.id}`}
          role="tab"
          aria-selected={active === panel.id}
          aria-controls={`pane-${panel.id}`}
          tabIndex={active === panel.id ? 0 : -1}
          onClick={() => onChange(panel.id)}
          onKeyDown={event => handleKeyDown(event, index)}
        >
          {panel.label}
        </button>
      ))}
    </div>
  )
}

export function WorkspacePane({ name, active, children }) {
  return (
    <div
      id={`pane-${name}`}
      className={`workspace-pane ${active ? 'is-active' : ''}`}
      role="tabpanel"
      aria-labelledby={`tab-${name}`}
    >
      {children}
    </div>
  )
}
