import { Menu, Bell, Search } from 'lucide-react'

export default function DashboardTopbar({ onMenuToggle, title }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center gap-4 px-4 shrink-0">
      {/* Hamburger (mobile) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div>
        <h1 className="text-sm font-semibold text-slate-900">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Search (desktop) */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-400 w-56 focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-200 transition-all">
          <Search size={14} className="shrink-0 text-slate-400" />
          <input
            type="search"
            placeholder="Search repositories…"
            className="bg-transparent outline-none flex-1 text-xs text-slate-700 placeholder:text-slate-400"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
        </button>

        {/* Avatar placeholder */}
        <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-600 text-xs font-bold select-none">
          U
        </div>
      </div>
    </header>
  )
}
