import { useEffect, useState } from 'react'
import { loadCursiveFont } from './cursiveFont'

export function useCursiveFont() {
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    let cancelled = false
    Promise.resolve().then(loadCursiveFont).then(() => {
      if (!cancelled) setStatus('ready')
    }).catch(() => {
      if (!cancelled) setStatus('error')
    })
    return () => { cancelled = true }
  }, [])
  return status
}
