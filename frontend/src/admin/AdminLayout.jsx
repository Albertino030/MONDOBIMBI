
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'

export default function AdminLayout({
  user,
  activePage = 'dashboard',
  onNavigate,
  onLogout,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  function naviguerVers(pageId) {
    if (typeof onNavigate === 'function') {
      onNavigate(pageId)
    }
    setMobileOpen(false)
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminSidebar
        activePage={activePage}
        onNavigate={naviguerVers}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-h-screen min-w-0 lg:pl-64">
        <AdminHeader
          user={user}
          activePage={activePage}
          onLogout={onLogout}
          onMenuClick={() => setMobileOpen((open) => !open)}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
