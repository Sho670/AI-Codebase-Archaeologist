import { AlertCircle, RefreshCw } from 'lucide-react'

/**
 * ErrorState — full-panel error display with optional retry action.
 */
export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center px-6">
      <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center">
        <AlertCircle size={22} className="text-red-500" />
      </div>
      <div className="space-y-1 max-w-sm">
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        {message && <p className="text-xs text-slate-500 leading-relaxed">{message}</p>}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          <RefreshCw size={13} />
          Try again
        </button>
      )}
    </div>
  )
}
