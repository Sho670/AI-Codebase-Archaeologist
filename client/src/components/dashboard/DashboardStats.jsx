import { FileStack, Languages, Package, Layers, Star } from 'lucide-react'
import StatCard from '../ui/StatCard'
import { SAMPLE_STATS } from '../../utils/sampleData'

export default function DashboardStats({ repo }) {
  // Build real stats when a repo is available
  const stats = repo
    ? [
        {
          icon: FileStack,
          label: 'Repository Size',
          value: repo.size > 1024 ? `${(repo.size / 1024).toFixed(1)} MB` : `${repo.size} KB`,
          iconColor: '#6366F1',
        },
        {
          icon: Languages,
          label: 'Languages Detected',
          value: String(repo.languages?.length ?? 0),
          iconColor: '#38BDF8',
        },
        {
          icon: Star,
          label: 'Stars',
          value: repo.stars?.toLocaleString() ?? '—',
          iconColor: '#FBBF24',
        },
        {
          icon: Layers,
          label: 'Forks',
          value: repo.forks?.toLocaleString() ?? '—',
          iconColor: '#34D399',
        },
      ]
    : SAMPLE_STATS.map(({ id, label, value, trend }) => ({
        icon: { files: FileStack, langs: Languages, deps: Package, modules: Layers }[id],
        label,
        value,
        trend,
        iconColor: { files: '#6366F1', langs: '#38BDF8', deps: '#A78BFA', modules: '#34D399' }[id],
      }))

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <StatCard key={i} {...s} />
      ))}
    </div>
  )
}
