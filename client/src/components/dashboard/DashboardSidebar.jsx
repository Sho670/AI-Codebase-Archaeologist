import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  FolderTree,
  Layers,
  Network,
  Cpu,
  Settings,
  X,
  ChevronRight,
  Boxes,
  MapPin,
} from 'lucide-react'

const navGroups = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard',         label: 'Dashboard',      icon: LayoutDashboard, end: true },
      { to: '/dashboard/analyze', label: 'Analyze Repo',   icon: Search },
    ],
  },
  {
    label: 'Explorer',
    items: [
      { to: '/dashboard/explorer',      label: 'Repo Explorer',    icon: FolderTree },
      { to: '/dashboard/tech-stack',    label: 'Technology Stack', icon: Cpu },
      { to: '/dashboard/architecture',  label: 'Architecture',     icon: MapPin },
    ],
  },
  {
    label: 'Visualizations',
    items: [
      { to: '/dashboard/graph',         label: 'Dependency Graph', icon: Network },
      { to: '/dashboard/modules',       label: 'Module Map',       icon: Boxes },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/dashboard/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export default function DashboardSidebar({ open, onClose }) {
  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          'fixed lg:static inset-y-0 left-0 z-30 w-60 flex flex-col',
          'bg-white border-r border-slate-200',
          'transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Search size={13} className="text-white" />
            </div>
            <span className="text-sm font-bold text-slate-900 leading-tight">
              AI <span className="text-indigo-600">Archeologist</span>
            </span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-700 transition-colors p-1"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map(({ label, items }) => (
            <div key={label}>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-3 mb-2">
                {label}
              </p>
              <ul className="space-y-0.5">
                {items.map(({ to, label: itemLabel, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        [
                          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                        ].join(' ')
                      }
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="flex-1">{itemLabel}</span>
                      <ChevronRight size={12} className="opacity-0 group-hover:opacity-40 transition-opacity" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-600">AI Codebase Archeologist</p>
          <p>v0.1.0 · Phase 6</p>
        </div>
      </aside>
    </>
  )
}
