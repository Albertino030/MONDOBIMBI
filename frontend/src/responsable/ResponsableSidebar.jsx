
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  UsersRound,
  BusFront,
  Route,
  ClipboardCheck,
  Siren,
  Bell,
  UserRound,
  MapPin,
  X,
} from 'lucide-react'

const liens = [
  { titre: 'Tableau de bord', chemin: '/responsable', icone: LayoutDashboard, exact: true },
  { titre: 'Bus', chemin: '/responsable/bus', icone: BusFront },
  { titre: 'Trajets', chemin: '/responsable/trajets', icone: Route },
  { titre: 'Élèves', chemin: '/responsable/eleves', icone: UsersRound },
  { titre: 'Présences', chemin: '/responsable/presences', icone: ClipboardCheck },
  { titre: 'Incidents', chemin: '/responsable/incidents', icone: Siren },
  { titre: 'Notifications', chemin: '/responsable/notifications', icone: Bell },
  { titre: 'Localisation GPS', chemin: '/responsable/gps', icone: MapPin },
  { titre: 'Mon profil', chemin: '/responsable/profil', icone: UserRound },
]

export default function ResponsableSidebar({ open, onClose }) {
  return (
    <aside className={`responsable-sidebar ${open ? 'is-open' : ''}`}>
      <div className="responsable-sidebar-brand">
        <img className="responsable-sidebar-logo" src="/afaka.png" alt="" />
        <div className="responsable-brand-text">
          <strong>MONDOBIMBI</strong>
          <span>Transport scolaire</span>
        </div>
        <button
          type="button"
          className="responsable-sidebar-close"
          onClick={onClose}
          aria-label="Fermer le menu"
        >
          <X size={21} />
        </button>
      </div>

      <nav className="responsable-navigation">
        <p className="responsable-nav-title">ESPACE RESPONSABLE</p>
        {liens.map(({ titre, chemin, icone: Icone, exact }) => (
          <NavLink
            key={chemin}
            to={chemin}
            end={exact}
            onClick={onClose}
            className={({ isActive }) =>
              `responsable-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icone size={19} />
            <span>{titre}</span>
          </NavLink>
        ))}
      </nav>

      <div className="responsable-sidebar-footer">
        <BusFront size={22} />
        <div>
          <strong>MONDOBIMBI</strong>
          <span>Gestion du transport</span>
        </div>
      </div>
    </aside>
  )
}
