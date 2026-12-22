import { Moon, PencilLine, Sun } from 'lucide-react'

export default function Header({ onOpenGuide, theme, onToggleTheme }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="./" aria-label="EasyWrite home">
          <span className="brand-mark"><PencilLine size={23} /></span>
          EasyWrite<span className="brand-dot">.</span>
        </a>
        <nav className="navigation" aria-label="Main navigation">
          <span className="nav-active" aria-current="page">Studio</span>
          <button className="nav-link" onClick={onOpenGuide}>How it works</button>
        </nav>
        <button className="theme-toggle" onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} mode`} title={`Switch to ${nextTheme} mode`}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          <span>{nextTheme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </div>
    </header>
  )
}
