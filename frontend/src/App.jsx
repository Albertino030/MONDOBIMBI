
import { useCallback, useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { api } from './api'
import Login from './auth/Login'

// ==========================================
// ESPACE ADMINISTRATEUR
// ==========================================
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import Inscriptions from './admin/Inscriptions'
import Eleves from './admin/Eleves'
import Trajets from './admin/Trajets'
import Rapports from './admin/Rapports'
import Notifications from './admin/Notifications'

// ==========================================
// ESPACE RESPONSABLE DE BUS
// ==========================================
import ResponsableApp from './responsable/App'

// ==========================================
// ESPACE RECEVEUR
// ==========================================
import ReceveurLayout from './receveur/ReceveurLayout'

// ==========================================
// ESPACE CHAUFFEUR
// ==========================================
import ChauffeurLayout from './chauffeurs/ChauffeurLayout'

// ==========================================
// PAGES ADMINISTRATEUR
// ==========================================
const PAGES_ADMIN = {
  dashboard: Dashboard,
  inscriptions: Inscriptions,
  eleves: Eleves,
  trajets: Trajets,
  rapports: Rapports,
  notifications: Notifications,
}

// ==========================================
// EXTRACTION DES INFORMATIONS UTILISATEUR
// ==========================================
function extraireUtilisateur(data) {
  if (!data || typeof data !== 'object') return null

  if (data.utilisateur && typeof data.utilisateur === 'object') {
    return data.utilisateur
  }

  if (data.user && typeof data.user === 'object') {
    return data.user
  }

  if (
    data.id !== undefined ||
    data.email ||
    data.role ||
    data.type_utilisateur
  ) {
    return data
  }

  return null
}

// ==========================================
// NORMALISATION DU ROLE
// ==========================================
function normaliserRole(user) {
  const role =
    user?.role ??
    user?.type_utilisateur ??
    user?.profil ??
    user?.type ??
    ''

  return String(role)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_')
}

// ==========================================
// VERIFICATION DES ROLES
// ==========================================
function estAdministrateur(role) {
  return [
    'admin',
    'administrateur',
    'administratrice',
  ].includes(role)
}

function estResponsable(role) {
  return [
    'responsable',
    'responsable_bus',
    'responsable_de_bus',
  ].includes(role)
}

function estReceveur(role) {
  return [
    'receveur',
    'animateur',
    'animateur_bus',
  ].includes(role)
}

function estChauffeur(role) {
  return [
    'chauffeur',
    'conducteur',
    'conducteur_bus',
  ].includes(role)
}

// ==========================================
// ESPACE ADMINISTRATEUR
// ==========================================
function PagesAdministrateur({ user, onLogout }) {
  const [page, setPage] = useState('dashboard')
  const PageAdmin = PAGES_ADMIN[page] || Dashboard

  return (
    <AdminLayout
      user={user}
      activePage={page}
      onNavigate={setPage}
      onLogout={onLogout}
    >
      <PageAdmin user={user} />
    </AdminLayout>
  )
}

// ==========================================
// DISTRIBUTION DES ESPACES UTILISATEURS
// ==========================================
function ApplicationConnectee({ user, onLogout }) {
  const role = normaliserRole(user)

  if (estAdministrateur(role)) {
    return (
      <PagesAdministrateur
        user={user}
        onLogout={onLogout}
      />
    )
  }

  if (estReceveur(role)) {
    return (
      <ReceveurLayout
        utilisateur={user}
        onLogout={onLogout}
      />
    )
  }

  if (estResponsable(role)) {
    return (
      <ResponsableApp
        user={user}
        onLogout={onLogout}
      />
    )
  }

  if (estChauffeur(role)) {
    return (
      <ChauffeurLayout
        onLogout={onLogout}
      />
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold text-red-700">
          Accès non autorisé
        </h1>

        <p className="mt-3 text-gray-600">
          Le rôle de ce compte n'est pas reconnu par l'application.
        </p>

        <p className="mt-2 break-all text-sm text-gray-500">
          Rôle détecté : {role || 'aucun rôle'}
        </p>

        <button
          type="button"
          onClick={onLogout}
          className="mt-6 rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white"
        >
          Se déconnecter
        </button>
      </section>
    </main>
  )
}

// ==========================================
// APPLICATION ET GESTION DE SESSION
// ==========================================
function ContenuApplication() {
  const [user, setUser] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  const location = useLocation()

  const verifierSession = useCallback(async () => {
    try {
      const data = await api('/me')
      const utilisateur = extraireUtilisateur(data)

      setUser(utilisateur)
      setErreur('')
    } catch (error) {
      setUser(null)
      setErreur(
        error?.message ||
        'Impossible de vérifier la connexion.'
      )
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    verifierSession()
  }, [verifierSession])

  const connexionReussie = useCallback((data) => {
    const utilisateur = extraireUtilisateur(data)

    if (!utilisateur) {
      setErreur(
        'La réponse de connexion ne contient pas les informations du compte.'
      )
      return
    }

    setUser(utilisateur)
    setErreur('')
  }, [])

  const deconnexion = useCallback(async () => {
    try {
      await api('/logout', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Erreur de déconnexion :', error)
    } finally {
      setUser(null)
      setErreur('')
    }
  }, [])

  if (chargement) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        Vérification de votre connexion MONDOBIMBI...
      </main>
    )
  }

  if (!user) {
    return (
      <>
        {erreur && (
          <p
            role="alert"
            className="p-3 text-center text-red-700"
          >
            {erreur}
          </p>
        )}

        <Login onLogin={connexionReussie} />
      </>
    )
  }

  const role = normaliserRole(user)
  const chemin = location.pathname

  // Protection de l'espace administrateur
  if (
    estAdministrateur(role) &&
    (
      chemin.startsWith('/responsable') ||
      chemin.startsWith('/receveur') ||
      chemin.startsWith('/chauffeur')
    )
  ) {
    return <Navigate to="/" replace />
  }

  if (estResponsable(role) && !chemin.startsWith('/responsable')) {
    return <Navigate to="/responsable" replace />
  }

  if (estReceveur(role) && !chemin.startsWith('/receveur')) {
    return <Navigate to="/receveur" replace />
  }

  if (estChauffeur(role) && !chemin.startsWith('/chauffeur')) {
    return <Navigate to="/chauffeur" replace />
  }

  return (
    <ApplicationConnectee
      user={user}
      onLogout={deconnexion}
    />
  )
}

// ==========================================
// ROUTEUR PRINCIPAL
// ==========================================
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<ContenuApplication />} />
      </Routes>
    </BrowserRouter>
  )
}
