
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import ResponsableSidebar from './ResponsableSidebar'
import ResponsableHeader from './ResponsableHeader'
import './responsable.css'

export default function ResponsableLayout({ user, onLogout }) {
  const [menuOuvert, setMenuOuvert] = useState(false)

  return (
    <div className="responsable-layout">
      <ResponsableSidebar
        open={menuOuvert}
        onClose={() => setMenuOuvert(false)}
      />

      {menuOuvert && (
        <button
          type="button"
          className="responsable-overlay"
          aria-label="Fermer le menu"
          onClick={() => setMenuOuvert(false)}
        />
      )}

      <div className="responsable-main">
        <ResponsableHeader
          user={user}
          onMenuClick={() => setMenuOuvert(!menuOuvert)}
          onLogout={onLogout}
        />

        <main className="responsable-content">
          <Outlet />
        </main>

        <footer className="responsable-footer">
          <span>© {new Date().getFullYear()} MONDOBIMBI</span>
          <span>Gestion du transport scolaire</span>
        </footer>
      </div>
    </div>
  )
}
