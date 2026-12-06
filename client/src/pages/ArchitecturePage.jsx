import { useState, useEffect, useRef } from 'react'
import {
  Layers, Monitor, Server, Network, ArrowRight,
  Globe, GitBranch, FileCode2, Box, AlertTriangle,
  ChevronDown, ExternalLink, RefreshCw,
} from 'lucide-react'
import mermaid from 'mermaid'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRepo } from '../contexts/RepoContext'
import { Link } from 'react-router-dom'

// ─── Mermaid initialisation ───────────────────────────────────────────────────
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    background:        '#0B1020',
    mainBkg:           '#172033',
    nodeBorder:        '#1E2D45',
    clusterBkg:        '#111827',
    titleColor:        '#F1F5F9',
    edgeLabelBackground: '#172033',
    primaryColor:      '#6366F1',
    primaryTextColor:  '#F1F5F9',
    primaryBorderColor:'#6366F1',
    lineColor:         '#475569',
    secondaryColor:    '#1E2D45',
    tertiaryColor:     '#172033',
  },
  securityLevel: 'loose',
  fontFamily: '-apple-system, "Segoe UI", system-ui, sans-serif',
})

// ─── MermaidDiagram component ─────────────────────────────────────────────────

function MermaidDiagram({ source, id }) {
  const ref  = useRef(null)
  const [error, setError] = useState(null)
  const [svg,   setSvg]   = useState(null)

  useEffect(() => {
    if (!source || !ref.current) return
    setError(null)
    setSvg(null)

    mermaid.render(`mermaid-${id}-${Date.now()}`, source)
      .then(({ svg: rendered }) => setSvg(rendered))
      .catch((err) => setError(err?.message || 'Diagram rendering failed'))
  }, [source, id])

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
        <span className="font-semibold">Diagram error:</span> {error}
      </div>
    )
  }

  if (!svg) {
    return (
      <div className="flex items-center gap-2 text-xs text-[#64748B] py-6 justify-center">
        <RefreshCw size={13} className="animate-spin" />
        Rendering diagram…
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className="mermaid-output overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

// ─── Tab definitions ──────────────────────────────────────────────────────────
const TABS = [
  { id: 'overview',  label: 'System Overview',      icon: Layers   },
  { id: 'frontend',  label: 'Frontend Architecture', icon: Monitor  },
  { id: 'backend',   label: 'Backend Architecture',  icon: Server   },
  { id: 'api',       label: 'API Flow',              icon: Network  },
  { id: 'deps',      label: 'Dependency Map',        icon: GitBranch },
]

// ─── Tab panels ───────────────────────────────────────────────────────────────

function OverviewTab({ architecture, diagrams }) {
  const { summary, entryPoints, frontendModules, backendModules } = architecture

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Components',  value: summary.totalComponents,    color: '#6366F1' },
          { label: 'API Routes',  value: summary.totalRoutes,        color: '#38BDF8' },
          { label: 'Services',    value: summary.totalServices,      color: '#A78BFA' },
          { label: 'Models',      value: summary.totalModels,        color: '#34D399' },
        ].map(({ label, value, color }) => (
          <Card key={label} className="p-4 space-y-2">
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
            <div className="h-0.5 rounded-full" style={{ backgroundColor: color, width: `${Math.min(value * 10, 100)}%` }} />
          </Card>
        ))}
      </div>

      {/* Mermaid system overview */}
      {diagrams?.systemOverview && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">System Architecture Diagram</h3>
            <p className="text-xs text-slate-500 mt-0.5">Generated from actual file tree and analysis data</p>
          </div>
          <div className="p-5">
            <MermaidDiagram source={diagrams.systemOverview} id="system" />
          </div>
        </Card>
      )}

      {/* Entry points */}
      {entryPoints.length > 0 && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Entry Points</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {entryPoints.map((ep) => (
              <div key={ep.path} className="flex items-center gap-3 px-5 py-3">
                <FileCode2 size={13} className="text-indigo-500 shrink-0" />
                <span className="text-xs font-mono text-slate-800 flex-1">{ep.path}</span>
                <Badge color="indigo">{ep.dir || 'root'}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Key flows */}
      {architecture.keyFlows?.length > 0 && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Key Import Flows</h3>
            <p className="text-xs text-slate-500 mt-0.5">Most-imported module relationships</p>
          </div>
          <div className="divide-y divide-slate-100">
            {architecture.keyFlows.slice(0, 8).map((flow, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded truncate max-w-[40%]">
                  {flow.fromName}
                </span>
                <ArrowRight size={12} className="text-slate-400 shrink-0" />
                <span className="text-xs font-mono text-sky-600 bg-sky-50 px-2 py-0.5 rounded truncate max-w-[40%]">
                  {flow.toName}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Warnings */}
      {summary.hasCycles && (
        <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/25 rounded-lg px-4 py-3 text-xs text-amber-400">
          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
          <span>
            <span className="font-semibold">{summary.cycleCount} circular dependenc{summary.cycleCount === 1 ? 'y' : 'ies'} detected.</span>{' '}
            See the Dependency Map tab for details.
          </span>
        </div>
      )}
    </div>
  )
}

function FrontendTab({ architecture, diagrams }) {
  const { frontendModules, summary } = architecture
  const [expanded, setExpanded] = useState(new Set())

  if (frontendModules.length === 0) {
    return (
      <EmptyState
        icon={Monitor}
        title="No React components detected"
        message="No JSX or React imports were found in the analysed files. This repository may not be a React frontend."
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Mermaid component graph */}
      {diagrams?.frontendArch && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Component Architecture</h3>
            <p className="text-xs text-slate-500 mt-0.5">{summary.totalComponents} components detected</p>
          </div>
          <div className="p-5">
            <MermaidDiagram source={diagrams.frontendArch} id="frontend" />
          </div>
        </Card>
      )}

      {/* Directory breakdown */}
      <Card>
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Components by Directory</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {frontendModules.map((mod) => {
            const isOpen = expanded.has(mod.directory)
            return (
              <div key={mod.directory}>
                <button
                  className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors text-left"
                  onClick={() => setExpanded((prev) => {
                    const next = new Set(prev)
                    isOpen ? next.delete(mod.directory) : next.add(mod.directory)
                    return next
                  })}
                >
                  <ChevronDown
                    size={13}
                    className={`text-slate-400 transition-transform shrink-0 ${isOpen ? '' : '-rotate-90'}`}
                  />
                  <span className="text-xs font-mono text-slate-800 flex-1">{mod.directory}</span>
                  <Badge color="indigo">{mod.components.length} component{mod.components.length !== 1 ? 's' : ''}</Badge>
                </button>
                {isOpen && (
                  <div className="pl-9 pr-5 pb-3 space-y-2">
                    {mod.components.map((comp) => (
                      <div key={comp.name} className="flex items-center gap-3 py-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        <span className="text-xs font-semibold text-slate-900">{comp.name}</span>
                        <span className="text-[10px] text-slate-400">{comp.type}</span>
                        {comp.isDefaultExport && <Badge color="sky">default export</Badge>}
                        {comp.hooksUsed?.length > 0 && (
                          <span className="text-[10px] text-slate-400">
                            hooks: {comp.hooksUsed.join(', ')}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Hooks summary */}
      {summary.hooksUsed?.length > 0 && (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">React Hooks Used</h3>
          <div className="flex flex-wrap gap-2">
            {summary.hooksUsed.map((h) => (
              <Badge key={h} color="indigo">{h}</Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

function BackendTab({ architecture, diagrams }) {
  const { backendModules, apiRoutes } = architecture

  const hasData = apiRoutes.length + backendModules.controllers.length +
    backendModules.services.length + backendModules.models.length > 0

  if (!hasData) {
    return (
      <EmptyState
        icon={Server}
        title="No backend modules detected"
        message="No Express routes, controllers, services, or models were found in the analysed files."
      />
    )
  }

  return (
    <div className="space-y-6">
      {diagrams?.backendArch && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Backend Module Architecture</h3>
          </div>
          <div className="p-5">
            <MermaidDiagram source={diagrams.backendArch} id="backend" />
          </div>
        </Card>
      )}

      {/* Module lists */}
      {[
        { title: 'Controllers', items: backendModules.controllers, color: '#6366F1' },
        { title: 'Services',    items: backendModules.services,    color: '#38BDF8' },
        { title: 'Models',      items: backendModules.models,      color: '#A78BFA' },
        { title: 'Route Files', items: backendModules.routeFiles,  color: '#34D399' },
      ].filter(({ items }) => items.length > 0).map(({ title, items, color }) => (
        <Card key={title}>
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <Badge color="slate">{items.length}</Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.path} className="flex items-center gap-3 px-5 py-3">
                <FileCode2 size={12} className="text-slate-400 shrink-0" />
                <span className="text-xs font-mono text-slate-800">{item.path}</span>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}

function ApiFlowTab({ architecture, diagrams }) {
  const { apiRoutes } = architecture

  if (apiRoutes.length === 0) {
    return (
      <EmptyState
        icon={Network}
        title="No API routes detected"
        message="No Express route declarations were found in the analysed files."
      />
    )
  }

  const METHOD_COLORS = {
    GET: '#34D399', POST: '#38BDF8', PUT: '#FBBF24',
    PATCH: '#A78BFA', DELETE: '#EF4444', ALL: '#94A3B8',
  }

  return (
    <div className="space-y-6">
      {diagrams?.apiFlow && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">API Request Flow</h3>
            <p className="text-xs text-slate-500 mt-0.5">Static analysis only — runtime behaviour not shown</p>
          </div>
          <div className="p-5">
            <MermaidDiagram source={diagrams.apiFlow} id="apiflow" />
          </div>
        </Card>
      )}

      <Card>
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Route Table</h3>
          <p className="text-xs text-slate-500 mt-0.5">{apiRoutes.length} routes detected</p>
        </div>
        <div className="divide-y divide-slate-100">
          {apiRoutes.map((route, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
              <span
                className="text-[10px] font-mono font-bold w-14 text-center py-0.5 rounded shrink-0"
                style={{ backgroundColor: `${METHOD_COLORS[route.method] || '#94A3B8'}20`, color: METHOD_COLORS[route.method] || '#94A3B8' }}
              >
                {route.method}
              </span>
              <span className="text-xs font-mono text-slate-800 flex-1 truncate">
                {route.path}
                {!route.pathResolved && (
                  <span className="ml-2 text-amber-400 text-[10px]">⚠ dynamic</span>
                )}
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:block truncate max-w-[200px]">
                {route.handlers.join(', ')}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function DepMapTab({ architecture, diagrams }) {
  const { internalEdges, circularDependencies, unresolvedRelationships } = architecture

  if (internalEdges.length === 0) {
    return (
      <EmptyState
        icon={GitBranch}
        title="No internal dependencies"
        message="No resolvable internal import relationships were found in the parsed files."
      />
    )
  }

  return (
    <div className="space-y-6">
      {diagrams?.dependencyMap && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Dependency Map</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {internalEdges.length} internal edges · top {Math.min(internalEdges.length, 40)} shown
            </p>
          </div>
          <div className="p-5">
            <MermaidDiagram source={diagrams.dependencyMap} id="depmap" />
          </div>
        </Card>
      )}

      {/* Circular deps */}
      {circularDependencies.length > 0 && (
        <Card>
          <div className="p-5 border-b border-slate-200 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-900">Circular Dependencies</h3>
            <Badge color="amber">{circularDependencies.length}</Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {circularDependencies.slice(0, 10).map((cycle, i) => (
              <div key={i} className="px-5 py-3 flex flex-wrap items-center gap-1.5 text-xs">
                {cycle.path.map((p, j) => (
                  <span key={j} className="flex items-center gap-1">
                    <span className="font-mono text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
                      {p.split('/').pop()}
                    </span>
                    {j < cycle.path.length - 1 && <ArrowRight size={10} className="text-slate-400" />}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Unresolved imports */}
      {unresolvedRelationships.length > 0 && (
        <Card>
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Unresolved Imports</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {unresolvedRelationships.length} imports could not be resolved to files in the tree
            </p>
          </div>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {unresolvedRelationships.slice(0, 20).map((u, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-2.5">
                <Box size={11} className="text-slate-400 shrink-0" />
                <span className="text-[10px] font-mono text-slate-800 truncate">{u.from.split('/').pop()}</span>
                <ArrowRight size={10} className="text-slate-400 shrink-0" />
                <span className="text-[10px] font-mono text-amber-400 truncate">{u.source}</span>
                <span className="text-[10px] text-slate-400 ml-auto shrink-0 hidden sm:block">{u.reason}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

// ─── Empty/no-analysis prompt ─────────────────────────────────────────────────

function NoAnalysisPrompt() {
  return (
    <EmptyState
      icon={Layers}
      title="No repository analysed yet"
      message="Run a full analysis to generate architecture diagrams, component maps, and API route visualizations."
      action={
        <Link to="/dashboard/analyze">
          <Button size="sm">Analyze a Repository</Button>
        </Link>
      }
    />
  )
}

// ─── ArchitecturePage ─────────────────────────────────────────────────────────

export default function ArchitecturePage() {
  usePageTitle('Architecture')
  const { architecture, diagrams, repo } = useRepo()
  const [activeTab, setActiveTab] = useState('overview')

  const hasData = !!architecture

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        title="Architecture"
        subtitle={
          hasData
            ? `Analysed ${architecture.repository?.fullName || repo?.fullName || 'repository'}`
            : 'Visual breakdown of the analysed repository\'s software architecture'
        }
        actions={
          hasData && repo?.url ? (
            <a href={repo.url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="secondary">
                <ExternalLink size={13} /> GitHub
              </Button>
            </a>
          ) : (
            <Link to="/dashboard/analyze">
              <Button size="sm">Analyze a Repository</Button>
            </Link>
          )
        }
      />

      {!hasData ? (
        <NoAnalysisPrompt />
      ) : (
        <>
          {/* Tab bar */}
          <div className="flex gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={[
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  activeTab === id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white',
                ].join(' ')}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          {/* Panel */}
          <div>
            {activeTab === 'overview' && <OverviewTab architecture={architecture} diagrams={diagrams} />}
            {activeTab === 'frontend' && <FrontendTab architecture={architecture} diagrams={diagrams} />}
            {activeTab === 'backend'  && <BackendTab  architecture={architecture} diagrams={diagrams} />}
            {activeTab === 'api'      && <ApiFlowTab  architecture={architecture} diagrams={diagrams} />}
            {activeTab === 'deps'     && <DepMapTab   architecture={architecture} diagrams={diagrams} />}
          </div>

          {/* Footer note */}
          <div className="flex gap-2 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-500">
            <Layers size={13} className="text-indigo-500 shrink-0 mt-0.5" />
            <span>
              Architecture data is derived from static analysis only. Dynamic relationships,
              runtime behaviours, and files outside the analysed sample are not shown.
              Unresolved imports and uncertain relationships are explicitly marked.
            </span>
          </div>
        </>
      )}
    </div>
  )
}
