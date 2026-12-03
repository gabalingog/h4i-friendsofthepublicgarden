import '../styles/header.css'
import type { Navigate, View } from '../navigation'

// Public pages, shown top right. Staff pages are in the sidebar instead.
const PUBLIC_NAV: { label: string; view: View }[] = [
  { label: 'Browse', view: 'browse' },
  { label: 'Collections', view: 'collections' },
]

export default function Header({
  staff,
  currentView,
  onNavigate,
}: {
  staff: boolean
  currentView: View
  onNavigate: Navigate
}) {
  return (
    <header className="header">
      <div className="header-top">
        <div className="brand">
          <div className="brand-logo">
            <img src="/photos/logo/logo%20h4i.png" alt="" />
          </div>
          <div>
            <div className="brand-name">Photo Library Portal</div>
            <div className="brand-sub">Friends of the Public Garden</div>
          </div>
        </div>

        <nav className="nav">
          {!staff &&
            PUBLIC_NAV.map(({ label, view }) => (
              <button
                key={view}
                onClick={() => onNavigate(view)}
                className={currentView === view ? 'nav-pill active' : 'nav-pill'}
              >
                {label}
              </button>
            ))}
          <button className="nav-pill switch" onClick={() => onNavigate(staff ? 'browse' : 'staff-dashboard')}>
            {staff ? '→ Public View' : '→ Staff Login'}
          </button>
        </nav>
      </div>
    </header>
  )
}
