import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import DashboardTopbar from '../components/dashboard/DashboardTopbar'

const pageTitles = {
  '/dashboard':                'Dashboard',
  '/dashboard/analyze':        'Analyze Repository',
  '/dashboard/explorer':       'Repository Explorer',
  '/dashboard/tech-stack':     'Technology Stack',
  '/dashboard/architecture':   'Architecture',
  '/dashboard/graph':          'Dependency Graph',
  '/dashboard/modules':        'Module Map',
  '/dashboard/settings':       'Settings',
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const title = pageTitles[pathname] ?? 'Dashboard'

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <DashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashboardTopbar
          title={title}
          onMenuToggle={() => setSidebarOpen((v) => !v)}
        />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
