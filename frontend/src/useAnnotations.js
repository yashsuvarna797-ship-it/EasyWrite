import { useState } from 'react'
import { clampAnnotation, createAnnotation } from './annotations'

// History is kept per rendered sheet. Only the annotation data is saved.
export function useAnnotations(pageKey, annotations = {}, setDraft, defaultColor) {
  const [histories, setHistories] = useState({})
  const [selection, setSelection] = useState(null)
  const [editing, setEditing] = useState(false)
  const items = annotations[pageKey] || []
  const selectedId = selection?.pageKey === pageKey ? selection.id : null
  const selected = items.find(item => item.id === selectedId) || null

  const current = histories[pageKey] || { past: [], future: [] }

  function record() {
    setHistories(previous => ({
      ...previous,
      [pageKey]: { past: [...(previous[pageKey]?.past || []), items].slice(-50), future: [] },
    }))
  }

  function replace(next) {
    setDraft(previous => ({
      ...previous,
      annotations: { ...previous.annotations, [pageKey]: typeof next === 'function'
        ? next(previous.annotations?.[pageKey] || []) : next },
    }))
  }

  function select(id) {
    setSelection({ pageKey, id })
    setEditing(true)
  }

  function add(type) {
    const item = createAnnotation(type, items.length, defaultColor)
    record()
    replace(current => [...current, item])
    select(item.id)
  }

  function update(id, changes, saveHistory = true) {
    if (saveHistory) record()
    replace(current => current.map(item => item.id === id ? clampAnnotation({ ...item, ...changes }) : item))
  }

  function remove(id) {
    record()
    replace(current => current.filter(item => item.id !== id))
    setSelection(null)
  }

  function undo() {
    if (!current.past.length) return
    replace(current.past.at(-1))
    setHistories(previous => ({
      ...previous,
      [pageKey]: { past: current.past.slice(0, -1), future: [...current.future, items] },
    }))
  }

  function redo() {
    if (!current.future.length) return
    replace(current.future.at(-1))
    setHistories(previous => ({
      ...previous,
      [pageKey]: { past: [...current.past, items].slice(-50), future: current.future.slice(0, -1) },
    }))
  }

  function clear() {
    setHistories({})
    setSelection(null)
    setEditing(false)
  }

  function setDefaultColor(color) {
    setDraft(previous => ({ ...previous, annotationColor: color }))
  }

  return {
    items, selected, select, add, update, remove, record, undo, redo, clear, editing, setEditing,
    defaultColor, setDefaultColor, deselect: () => setSelection(null),
    canUndo: Boolean(current?.past.length), canRedo: Boolean(current?.future.length),
  }
}
