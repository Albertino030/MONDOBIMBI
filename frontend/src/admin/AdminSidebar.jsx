
import { useEffect } from 'react'
import {
  LayoutDashboard,
  ClipboardList,
  UsersRound,
  Route,
  FileBarChart,
  Bell,
  LogOut,
} from 'lucide-react'

const MENUS = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'inscriptions', label: 'Inscriptions', icon: ClipboardList },
  { id: 'eleves', label: 'Élèves', icon: UsersRound },
  { id: 'trajets', label: 'Gestion des trajets', icon: Route },
  { id: 'rapports', label: 'Rapports', icon: FileBarChart },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

const STYLES = `
.admin-sidebar,
.admin-sidebar * {
  box-sizing: border-box;
}

.admin-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  width: 250px;
  height: 100vh;
  color: #293449;
  background: #fff;
  border-right: 1px solid #edf0f4;
  font-family: "Segoe UI", Arial, sans-serif;
  transition: transform 200ms ease;
}

.admin-sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 86px;
  padding: 15px 18px;
  border-bottom: 1px solid #f0f0f0;
}

.admin-sidebar-logo {
  display: grid;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  place-items: center;
  overflow: hidden;
  background: #fff;
  border-radius: 10px;
}

.admin-sidebar-logo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.admin-sidebar-brand h1 {
  margin: 0;
  color: #26364b;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: .3px;
}

.admin-sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 22px 12px;
}

.admin-sidebar-link {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  margin-bottom: 6px;
  padding: 0 13px;
  color: #596579;
  background: transparent;
  border: 0;
  border-radius: 9px;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease;
}

.admin-sidebar-link:hover {
  color: #26364b;
  background: #fffaf0;
}

.admin-sidebar-link.active {
  color: #293449;
  background: #fff5d1;
  font-weight: 700;
  box-shadow: inset 3px 0 #e9c94f;
}

.admin-sidebar-link-icon {
  display: grid;
  flex: 0 0 22px;
  width: 22px;
  place-items: center;
  color: #8a94a4;
}

.admin-sidebar-link.active .admin-sidebar-link-icon {
  color: #a07b10;
}

.admin-sidebar-bottom {
  flex-shrink: 0;
  padding: 14px 12px 20px;
  background: #fff;
  border-top: 1px solid #edf0f4;
}

.admin-sidebar-logout {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 45px;
  padding: 0 13px;
  color: #c44242;
  background: #fff;
  border: 1px solid #f4dddd;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 150ms ease;
}

.admin-sidebar-logout:hover {
  background: #fff1f1;
}

.admin-sidebar-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: rgba(25, 35, 50, .4);
  border: 0;
}

.admin-sidebar-close {
  display: none;
  margin-left: auto;
  padding: 6px;
  color: #596579;
  background: transparent;
  border: 0;
  cursor: pointer;
}

@media (min-width: 1024px) {
  .admin-sidebar {
    transform: translateX(0);
  }

  .admin-sidebar-overlay {
    display: none;
  }
}

@media (max-width: 1023px) {
  .admin-sidebar {
    width: min(270px, 85vw);
    transform: translateX(-105%);
  }

  .admin-sidebar.admin-sidebar-open {
    transform: translateX(0);
  }

  .admin-sidebar-close {
    display: grid;
    place-items: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .admin-sidebar {
    transition: none;
  }
}
`

export default function AdminSidebar({
  activePage,
  onNavigate,
  mobileOpen = false,
  onClose,
  onLogout,
}) {
  useEffect(() => {
    const id = 'mondobimbi-admin-sidebar-style'
    let style = document.getElementById(id)

    if (!style) {
      style = document.createElement('style')
      style.id = id
      style.textContent = STYLES
      document.head.appendChild(style)
    }
  }, [])

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Fermer le menu"
          onClick={onClose}
        />
      )}

      <aside
        className={`admin-sidebar ${
          mobileOpen ? 'admin-sidebar-open' : ''
        }`}
        aria-label="Menu principal"
      >
        <div className="admin-sidebar-brand">
          <div className="admin-sidebar-logo">
            <img
              src="/afaka.png"
              alt="Logo MONDOBIMBI"
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
            />
          </div>

          <h1>MONDOBIMBI</h1>

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={onClose}
            aria-label="Fermer le menu"
          >
            ✕
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {MENUS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onNavigate(id)
                onClose?.()
              }}
              aria-current={activePage === id ? 'page' : undefined}
              className={`admin-sidebar-link ${
                activePage === id ? 'active' : ''
              }`}
            >
              <span className="admin-sidebar-link-icon">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={onLogout}
          >
            <LogOut size={19} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  )
}
