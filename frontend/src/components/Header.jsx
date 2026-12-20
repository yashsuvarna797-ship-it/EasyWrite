import { PencilLine } from 'lucide-react'

export default function Header({ onOpenGuide }) {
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
      </div>
    </header>
  )
}
