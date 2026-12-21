// Large image data does not reliably fit in localStorage. Keep the draft in
// IndexedDB when needed and leave a small reference in localStorage.
const databaseName = 'easywrite-drafts'
const storeName = 'drafts'
const currentDraftKey = 'current'
const indexedMarker = '{"storage":"indexedDB"}'
let databasePromise

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1)
      request.onupgradeneeded = () => request.result.createObjectStore(storeName)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      request.onblocked = () => reject(new Error('Draft storage is unavailable.'))
    })
  }
  return databasePromise
}

export function hasIndexedDraft(storageKey) {
  try {
    return localStorage.getItem(storageKey) === indexedMarker
  } catch {
    return false
  }
}

export async function readIndexedDraft() {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName, 'readonly').objectStore(storeName).get(currentDraftKey)
    request.onsuccess = () => request.result ? resolve(request.result) : reject(new Error('Saved draft was not found.'))
    request.onerror = () => reject(request.error)
  })
}

export async function prepareDraftStorage(draft) {
  // Avoid copying a large data URL into another string just to measure it.
  if ((draft.customPaper?.dataUrl?.length || 0) < 1_500_000) {
    const serialized = JSON.stringify(draft)
    // Leave room for browser-specific localStorage quota accounting.
    if (serialized.length < 2_000_000) return serialized
  }

  const database = await openDatabase()
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(draft, currentDraftKey)
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
  return indexedMarker
}
