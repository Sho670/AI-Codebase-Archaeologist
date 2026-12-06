import { CheckCircle2, Network, Download, Activity } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_ACTIVITY } from '../../utils/sampleData'

const activityIcons = {
  check: CheckCircle2,
  network: Network,
  download: Download,
}

const activityColors = {
  check: '#34D399',
  network: '#6366F1',
  download: '#38BDF8',
}

export default function RecentActivity() {
  return (
    <Card>
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
          <p className="text-xs text-slate-500 mt-0.5">Analysis events and exports</p>
        </div>
        <Badge color="amber">⚠ Sample Data</Badge>
      </div>

      <div className="p-5 space-y-4">
        {SAMPLE_ACTIVITY.map((item, idx) => {
          const Icon = activityIcons[item.icon] ?? Activity
          const color = activityColors[item.icon] ?? '#6366F1'
          const isLast = idx === SAMPLE_ACTIVITY.length - 1

          return (
            <div key={item.id} className="flex gap-3">
              {/* Timeline line */}
              <div className="flex flex-col items-center">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon size={14} style={{ color }} />
                </div>
                {!isLast && (
                  <div className="flex-1 w-px bg-slate-200 mt-1" style={{ minHeight: 20 }} />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-1 min-w-0">
                <p className="text-xs font-semibold text-slate-900">{item.repo}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">{item.time}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
