import { useState } from 'react'
import { Package, Shield, Scale } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_DEPENDENCIES } from '../../utils/sampleTechData'

const TABS = [
  { key: 'production', label: 'Production', color: 'indigo' },
  { key: 'development', label: 'Development', color: 'sky' },
  { key: 'peer', label: 'Peer', color: 'slate' },
]

export default function DependenciesPanel() {
  const [activeTab, setActiveTab] = useState('production')
  const deps = SAMPLE_DEPENDENCIES[activeTab] ?? []

  return (
    <Card>
      <div className="p-5 border-b border-[#1E2D45] flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">Dependencies</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            {Object.values(SAMPLE_DEPENDENCIES).flat().length} total packages
          </p>
        </div>
        {/* Category tabs */}
        <div className="flex items-center gap-1 bg-[#0B1020] border border-[#1E2D45] rounded-lg p-0.5">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={[
                'px-3 py-1 rounded-md text-xs font-medium transition-colors',
                activeTab === key
                  ? 'bg-[#6366F1] text-white'
                  : 'text-[#64748B] hover:text-[#F1F5F9]',
              ].join(' ')}
            >
              {label}
              <span className={`ml-1.5 text-[10px] ${activeTab === key ? 'text-white/70' : 'text-[#64748B]'}`}>
                {SAMPLE_DEPENDENCIES[key].length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#1E2D45]">
        {deps.map((dep) => (
          <div
            key={dep.name}
            className="flex items-center gap-4 px-5 py-3 hover:bg-white/[0.02] transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1E2D45] flex items-center justify-center shrink-0">
              <Package size={14} className="text-[#6366F1]" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#F1F5F9]">{dep.name}</span>
                <span className="text-[10px] font-mono text-[#64748B]">{dep.version}</span>
              </div>
              <p className="text-xs text-[#64748B] truncate mt-0.5">{dep.description}</p>
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 text-[10px] text-[#64748B]">
                <Scale size={10} />
                {dep.license}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[#64748B]">
                <Shield size={10} className="text-emerald-400" />
                {dep.size}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
