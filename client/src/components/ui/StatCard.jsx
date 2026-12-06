import Card from './Card'
import { cn } from '../../utils/cn'

/**
 * StatCard — displays a labelled numeric KPI with an icon and optional trend.
 */
export default function StatCard({ icon: Icon, label, value, sub, iconColor = '#6366F1', trend, className }) {
  return (
    <Card className={cn('p-5 flex flex-col gap-4', className)}>
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${iconColor}18` }}
        >
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {trend !== null && trend !== undefined && (
          <span
            className={cn(
              'text-xs font-semibold px-2 py-0.5 rounded-full',
              trend > 0
                ? 'bg-emerald-50 text-emerald-600'
                : trend < 0
                ? 'bg-red-50 text-red-600'
                : 'bg-slate-100 text-slate-500',
            )}
          >
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </Card>
  )
}
