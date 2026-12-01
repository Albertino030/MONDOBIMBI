
import React from 'react'

const pageTitles = {
  dashboard: 'Tableau de bord',
  inscriptions: 'Inscriptions',
  eleves: 'Élèves',
  trajets: 'Gestion des trajets',
  rapports: 'Rapports',
  notifications: 'Notifications',
}

export default function AdminHeader({
  user,
  activePage = 'dashboard',
  onLogout,
  onMenuClick,
}) {
  const name = user?.nom || 'Administrateur'
  const initial = name.trim().charAt(0).toUpperCase() || 'A'
  const title = pageTitles[activePage] || 'Administration'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex min-h-20 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Ouvrir le menu"
            className="rounded-lg p-2 text-2xl text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            ☰
          </button>

          <div className="min-w-0">
            <p className="hidden text-xs font-medium uppercase tracking-wider text-slate-400 sm:block">
              MONDOBIMBI / Administration
            </p>

            <h1 className="truncate text-lg font-bold text-slate-900 sm:mt-1 sm:text-xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden text-right sm:block">
            <p className="max-w-48 truncate text-sm font-semibold text-slate-800">
              {name}
            </p>

            <p className="text-xs text-emerald-600">
              Administrateur
            </p>
          </div>

          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800"
            title={name}
          >
            {initial}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            title="Se déconnecter"
          >
            <span className="hidden sm:inline">Déconnexion</span>
            <span className="sm:hidden" aria-hidden="true">↪</span>
          </button>
        </div>
      </div>
    </header>
  )
}
