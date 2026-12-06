import { createBrowserRouter, Navigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import LandingPage from '../pages/LandingPage'
import AnalyzePage from '../pages/AnalyzePage'
import DashboardPage from '../pages/DashboardPage'
import RepoExplorerPage from '../pages/RepoExplorerPage'
import TechStackPage from '../pages/TechStackPage'
import ArchitecturePage from '../pages/ArchitecturePage'
import DependencyGraphPage from '../pages/DependencyGraphPage'
import ModuleMapPage from '../pages/ModuleMapPage'
import SettingsPage from '../pages/SettingsPage'
import NotFoundPage from '../pages/NotFoundPage'

const router = createBrowserRouter([
  // ── Public landing page (no shell) ──────────────────────────────────────
  { path: '/', element: <LandingPage /> },

  // ── App shell (DashboardLayout wraps all inner pages) ───────────────────
  {
    path: '/dashboard',
    element: <DashboardLayout />,
    children: [
      { index: true,                  element: <DashboardPage /> },
      { path: 'analyze',              element: <AnalyzePage /> },
      { path: 'explorer',             element: <RepoExplorerPage /> },
      { path: 'tech-stack',           element: <TechStackPage /> },
      { path: 'architecture',         element: <ArchitecturePage /> },
      { path: 'graph',                element: <DependencyGraphPage /> },
      { path: 'modules',              element: <ModuleMapPage /> },
      { path: 'settings',             element: <SettingsPage /> },
    ],
  },

  // ── Legacy /analyze path → redirect into shell ───────────────────────────
  { path: '/analyze', element: <Navigate to="/dashboard/analyze" replace /> },

  // ── 404 ─────────────────────────────────────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
])

export default router
