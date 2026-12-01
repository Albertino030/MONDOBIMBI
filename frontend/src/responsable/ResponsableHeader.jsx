
import { Bell, Menu, LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ResponsableHeader({ user, onMenuClick, onLogout }) {
  const navigate = useNavigate()
  const nom =
    [user?.prenom, user?.nom].filter(Boolean).join(' ') ||
    user?.email ||
    'Responsable'

  return (
    <header className="responsable-header">
      <div className="responsable-header-left">
        <button
          type="button"
          className="responsable-menu-toggle"
          onClick={onMenuClick}
          aria-label="Ouvrir ou fermer le menu"
        >
          <Menu size={22} />
        </button>

        <img className="responsable-logo" src="/afaka.png" alt="MONDOBIMBI" />

        <div className="responsable-brand-text">
          <strong>MONDOBIMBI</strong>
          <span>Espace Responsable</span>
        </div>
      </div>

      <div className="responsable-header-actions">
        <button
          type="button"
          className="responsable-header-icon"
          title="Notifications"
          aria-label="Notifications"
          onClick={() => navigate('/responsable/notifications')}
        >
          <Bell size={20} />
        </button>

        <div className="responsable-user">
          <div className="responsable-avatar">
            <UserRound size={20} />
          </div>
          <div className="responsable-user-info">
            <strong>{nom}</strong>
            <span>Responsable de bus</span>
          </div>
        </div>

        <button
          type="button"
          className="responsable-logout"
          onClick={onLogout}
          title="Déconnexion"
        >
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </header>
  )
}
