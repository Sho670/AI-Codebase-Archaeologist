import { Search } from 'lucide-react'

export default function Logo() {
  return (
    <div className="flex items-center gap-2 select-none">
      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
        <Search size={16} className="text-white" />
      </div>
      <span className="font-semibold text-sm leading-tight text-slate-900 dark:text-white">
        AI Codebase<br />
        <span className="text-indigo-500 font-bold">Archeologist</span>
      </span>
    </div>
  )
}
