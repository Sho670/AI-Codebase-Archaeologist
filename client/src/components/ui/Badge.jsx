import { cn } from '../../utils/cn'

const colors = {
  indigo: 'bg-indigo-50 text-indigo-600 border border-indigo-200',
  sky:    'bg-sky-50 text-sky-600 border border-sky-200',
  green:  'bg-emerald-50 text-emerald-600 border border-emerald-200',
  amber:  'bg-amber-50 text-amber-600 border border-amber-200',
  red:    'bg-red-50 text-red-600 border border-red-200',
  slate:  'bg-slate-100 text-slate-500 border border-slate-200',
}

export default function Badge({ children, color = 'indigo', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
        colors[color],
        className,
      )}
    >
      {children}
    </span>
  )
}
