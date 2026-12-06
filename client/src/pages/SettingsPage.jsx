import { Settings, Bell, Shield, Palette } from 'lucide-react'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'
import { usePageTitle } from '../hooks/usePageTitle'

const SETTING_GROUPS = [
  {
    icon: Palette,
    color: '#6366F1',
    title: 'Appearance',
    items: ['Theme', 'Color scheme', 'Font size'],
  },
  {
    icon: Bell,
    color: '#38BDF8',
    title: 'Notifications',
    items: ['Analysis complete', 'Error alerts', 'Weekly digest'],
  },
  {
    icon: Shield,
    color: '#34D399',
    title: 'Privacy',
    items: ['Usage analytics', 'Error reporting', 'Data retention'],
  },
]

export default function SettingsPage() {
  usePageTitle('Settings')

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Application preferences and configuration"
      />

      <div className="flex gap-2 bg-amber-500/10 border border-amber-500/25 rounded-lg px-4 py-3 text-xs text-amber-400">
        <span className="font-bold">ℹ Coming Soon</span>
        <span className="text-amber-500/70">·</span>
        <span>Settings will be configurable once authentication is integrated in Phase 6.</span>
      </div>

      <div className="space-y-4">
        {SETTING_GROUPS.map(({ icon: Icon, color, title, items }) => (
          <Card key={title} className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <span className="text-sm font-semibold text-[#F1F5F9]">{title}</span>
            </div>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item} className="flex items-center justify-between py-1 border-b border-[#1E2D45] last:border-0">
                  <span className="text-sm text-[#94A3B8]">{item}</span>
                  <Badge color="slate">Coming soon</Badge>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
