
import { Navigate, Route, Routes } from 'react-router-dom'

import ResponsableLayout from './ResponsableLayout'
import ResponsableDashboard from './ResponsableDashboard'
import BusResponsable from './BusResponsable'
import TrajetsResponsable from './TrajetsResponsable'
import ElevesResponsable from './ElevesResponsable'
import PresencesResponsable from './PresencesResponsable'
import IncidentsResponsable from './IncidentsResponsable'
import NotificationsResponsable from './NotificationsResponsable'
import ProfilResponsable from './ProfilResponsable'
import GpsResponsable from './GpsResponsable'

export default function ResponsableApp({ user, onLogout }) {
  return (
    <Routes>
      <Route
        path="/responsable"
        element={
          <ResponsableLayout
            user={user}
            onLogout={onLogout}
          />
        }
      >
        <Route
          index
          element={<ResponsableDashboard user={user} />}
        />

        <Route
          path="bus"
          element={<BusResponsable user={user} />}
        />

        <Route
          path="trajets"
          element={<TrajetsResponsable user={user} />}
        />

        <Route
          path="eleves"
          element={<ElevesResponsable user={user} />}
        />

        <Route
          path="presences"
          element={<PresencesResponsable user={user} />}
        />

        <Route
          path="incidents"
          element={<IncidentsResponsable user={user} />}
        />

        <Route
          path="notifications"
          element={<NotificationsResponsable user={user} />}
        />

        <Route path="gps" element={<GpsResponsable user={user} />} />
        <Route
          path="profil"
          element={<ProfilResponsable user={user} />}
        />

        <Route
          path="*"
          element={<Navigate to="/responsable" replace />}
        />
      </Route>
    </Routes>
  )
}

