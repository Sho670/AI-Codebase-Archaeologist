import { useRepo } from '../contexts/RepoContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { Link } from 'react-router-dom'
import { Package, AlertTriangle, Layers, Terminal, Boxes } from 'lucide-react'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { SAMPLE_LANGUAGES, SAMPLE_FRAMEWORKS, SAMPLE_DEPENDENCIES, SAMPLE_TECH_SUMMARY } from '../utils/sampleTechData'

// ─── Languages panel ──────────────────────────────────────────────────────────

function LanguagesPanelLive({ languages }) {
  if (!languages?.length) return null
  const total = languages.reduce((s, l) => s + l.fileCount, 0)

  return (
    <Card>
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Programming Languages</h2>
          <p className="text-xs text-slate-500 mt-0.5">Distribution across all analysed files</p>
        </div>
        <Badge color="green">Live Data</Badge>
      </div>

      <div className="px-5 pt-5">
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mb-5">
          {languages.map(({ lang, pct, color }) => (
            <div key={lang} title={`${lang}: ${pct}%`} style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: color }} />
          ))}
        </div>
      </div>

      <div className="px-5 pb-5 space-y-3">
        {languages.map(({ lang, pct, color, fileCount }) => (
          <div key={lang} className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-900">{lang}</span>
                <span className="text-xs font-bold text-slate-900 w-9 text-right">{pct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
              <div className="mt-1">
                <span className="text-[10px] text-slate-500">{fileCount} file{fileCount !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-5 pb-4 text-[10px] text-slate-500 border-t border-slate-200 pt-3">
        {total} source files analysed
      </div>
    </Card>
  )
}

// ─── Frameworks panel ─────────────────────────────────────────────────────────

function FrameworksPanelLive({ frameworks }) {
  if (!frameworks?.length) return null

  return (
    <Card>
      <div className="p-5 border-b border-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">Detected Frameworks & Tools</h2>
        <p className="text-xs text-slate-500 mt-0.5">{frameworks.length} frameworks detected</p>
      </div>
      <div className="p-5 grid sm:grid-cols-2 gap-3">
        {frameworks.map((fw) => (
          <div
            key={fw.name + fw.packageName}
            className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 transition-colors bg-slate-50"
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 bg-indigo-50 border border-indigo-200">
              <span className="text-xs font-black text-indigo-600">
                {fw.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-900">{fw.name}</span>
                {fw.version && (
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    {fw.version}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge color="green">Detected</Badge>
                <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  {fw.category}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">via {fw.packageName}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

// ─── Dependencies panel ───────────────────────────────────────────────────────

function DependenciesPanelLive({ dependencies }) {
  const { production, development, peer } = dependencies
  const [activeTab, setActiveTab] = useState('production')

  const TABS = [
    { key: 'production',  label: 'Production',  items: production  },
    { key: 'development', label: 'Development', items: development },
    { key: 'peer',        label: 'Peer',         items: peer        },
  ].filter(({ items }) => items.length > 0)

  if (!TABS.length) return null

  const activeDeps = TABS.find((t) => t.key === activeTab)?.items || production

  return (
    <Card>
      <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Dependencies</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {production.length + development.length + peer.length} total packages
          </p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
          {TABS.map(({ key, label, items }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={[
                'px-3 py-1 rounded-md text-xs font-medium transition-colors',
                activeTab === key ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-900',
              ].join(' ')}
            >
              {label}
              <span className={`ml-1.5 text-[10px] ${activeTab === key ? 'text-white/70' : 'text-slate-400'}`}>
                {items.length}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {activeDeps.map((dep) => (
          <div key={dep.name} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
              <Package size={14} className="text-indigo-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-900">{dep.name}</span>
                <span className="text-[10px] font-mono text-slate-400">{dep.version}</span>
                {dep.framework && <Badge color="indigo">{dep.framework.name}</Badge>}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{dep.framework?.category || dep.type}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

// ─── TechStackPage ────────────────────────────────────────────────────────────

import { useState } from 'react'

export default function TechStackPage() {
  usePageTitle('Technology Stack')
  const { analysis } = useRepo()

  const hasRealData = !!(analysis?.languages?.length || analysis?.frameworks?.length)

  if (!hasRealData) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <PageHeader
          title="Technology Stack"
          subtitle="Languages, frameworks, and dependencies detected in the repository"
        />
        <EmptyState
          icon={Layers}
          title="No analysis data yet"
          message="Analyze a repository to see detected languages, frameworks, and dependencies."
          action={
            <Link to="/dashboard/analyze">
              <Button size="sm">Analyze a Repository</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const languages     = analysis.languages || []
  const frameworks    = analysis.frameworks || []
  const dependencies  = analysis.dependencies || { production: [], development: [], peer: [] }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        title="Technology Stack"
        subtitle="Languages, frameworks, and dependencies detected in the repository"
      />

      {/* KPI stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Package}  label="Total Deps"   value={dependencies.totalCount || 0}             iconColor="#6366F1" />
        <StatCard icon={Boxes}    label="Production"   value={dependencies.production?.length || 0}      iconColor="#38BDF8" />
        <StatCard icon={Layers}   label="Dev Only"     value={dependencies.development?.length || 0}     iconColor="#A78BFA" />
        <StatCard icon={Terminal} label="Frameworks"   value={frameworks.length}                         iconColor="#34D399" />
      </div>

      {/* Languages + Frameworks row */}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <LanguagesPanelLive languages={languages} />
        </div>
        <div className="lg:col-span-3">
          <FrameworksPanelLive frameworks={frameworks} />
        </div>
      </div>

      {/* Full-width dependencies table */}
      {(dependencies.production?.length > 0 || dependencies.development?.length > 0) && (
        <DependenciesPanelLive dependencies={dependencies} />
      )}
    </div>
  )
}
