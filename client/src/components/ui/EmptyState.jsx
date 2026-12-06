import { Inbox } from 'lucide-react'

/**
 * EmptyState — zero-results or no-data placeholder.
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center px-6">
      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        <Icon size={22} className="text-slate-400" />
      </div>
      <div className="space-y-1 max-w-sm">
        <p className="text-sm font-semibold text-slate-700">{title}</p>
        {message && <p className="text-xs text-slate-500 leading-relaxed">{message}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
