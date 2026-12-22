import { useEffect, useState } from 'react'

const themeKey = 'easywrite-theme'

function savedTheme() {
  try {
    const value = localStorage.getItem(themeKey)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    const canvasColor = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim()
    if (canvasColor) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', canvasColor)
  }, [theme])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    function apply(value) {
      document.documentElement.dataset.theme = value
      setTheme(value)
    }
    function followSystem(event) {
      if (!savedTheme()) apply(event.matches ? 'dark' : 'light')
    }
    function syncStorage(event) {
      if (event.key === themeKey || event.key === null) {
        apply(savedTheme() || (preference.matches ? 'dark' : 'light'))
      }
    }
    preference.addEventListener('change', followSystem)
    window.addEventListener('storage', syncStorage)
    return () => {
      preference.removeEventListener('change', followSystem)
      window.removeEventListener('storage', syncStorage)
    }
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem(themeKey, next) } catch { /* The theme still works for this session. */ }
    setTheme(next)
  }

  return { theme, toggleTheme }
}
