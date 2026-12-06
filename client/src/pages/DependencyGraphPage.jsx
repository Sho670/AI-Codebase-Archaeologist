import { useMemo, useCallback, useState } from 'react'
import {
  ReactFlow,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Handle,
  Position,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { X, FileCode2, GitBranch, AlertTriangle, Info } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRepo } from '../contexts/RepoContext'
import { Link } from 'react-router-dom'

// ─── Node colour by role / language ──────────────────────────────────────────

const ROLE_COLORS = {
  frontend: { bg: '#6366F1', border: '#818CF8' },
  backend:  { bg: '#0EA5E9', border: '#38BDF8' },
  unknown:  { bg: '#475569', border: '#64748B' },
}

const LANG_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  Python:     '#3B82F6',
  default:    '#6366F1',
}

function nodeColor(node) {
  if (node.language) return LANG_COLORS[node.language] || LANG_COLORS.default
  return ROLE_COLORS[node.role]?.bg || ROLE_COLORS.unknown.bg
}

// ─── Custom node ──────────────────────────────────────────────────────────────

function FileNode({ data, selected }) {
  const color  = nodeColor(data)
  const border = selected ? '#F1F5F9' : ROLE_COLORS[data.role]?.border || '#475569'

  return (
    <div
      className="rounded-lg px-3 py-2 text-xs font-mono cursor-pointer transition-all"
      style={{
        background:  `${color}18`,
        border:      `1.5px solid ${selected ? '#F1F5F9' : border}`,
        minWidth:    120,
        maxWidth:    200,
        boxShadow:   selected ? `0 0 0 2px ${color}60` : 'none',
      }}
    >
      <Handle type="target" position={Position.Top}    style={{ background: color, width: 6, height: 6, border: 'none' }} />
      <Handle type="source" position={Position.Bottom} style={{ background: color, width: 6, height: 6, border: 'none' }} />

      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <span
          className="truncate font-semibold"
          style={{ color: '#F1F5F9', maxWidth: 160 }}
          title={data.label}
        >
          {data.label}
        </span>
        {data.isEntryPoint && (
          <span style={{ color: '#34D399', fontSize: 9 }}>★</span>
        )}
      </div>
      {(data.inDegree > 0 || data.outDegree > 0) && (
        <div className="flex gap-2 mt-1" style={{ color: '#64748B', fontSize: 9 }}>
          <span>↓{data.inDegree}</span>
          <span>↑{data.outDegree}</span>
        </div>
      )}
    </div>
  )
}

const nodeTypes = { file: FileNode }

// ─── Layout: simple grid (no physics — keeps render fast) ────────────────────

const COLS    = 5
const X_GAP   = 220
const Y_GAP   = 110
const X_START = 40
const Y_START = 40

function layoutNodes(nodes) {
  return nodes.map((n, i) => ({
    ...n,
    position: {
      x: X_START + (i % COLS) * X_GAP,
      y: Y_START + Math.floor(i / COLS) * Y_GAP,
    },
  }))
}

// ─── Graph builder ────────────────────────────────────────────────────────────

function buildFlowGraph(depGraph, maxNodes = 150) {
  const { nodes: rawNodes, edges: rawEdges, isolated, highlyConnected } = depGraph

  // Sort: entry points first, then by inDegree desc, limit
  const sorted = [...rawNodes]
    .sort((a, b) => {
      if (a.isEntryPoint !== b.isEntryPoint) return a.isEntryPoint ? -1 : 1
      return (b.inDegree + b.outDegree) - (a.inDegree + a.outDegree)
    })
    .slice(0, maxNodes)

  const nodeIdSet = new Set(sorted.map((n) => n.id))

  const flowNodes = layoutNodes(sorted.map((n) => ({
    id:   n.id,
    type: 'file',
    data: {
      label:       n.label,
      language:    n.language,
      role:        n.role,
      inDegree:    n.inDegree,
      outDegree:   n.outDegree,
      isEntryPoint: n.isEntryPoint,
      path:        n.id,
      parseError:  n.parseError,
    },
  })))

  const flowEdges = rawEdges
    .filter((e) => nodeIdSet.has(e.from) && nodeIdSet.has(e.to))
    .map((e, i) => ({
      id:           `e-${i}`,
      source:       e.from,
      target:       e.to,
      type:         'default',
      animated:     false,
      style:        { stroke: '#1E2D45', strokeWidth: 1.5 },
      markerEnd:    { type: MarkerType.ArrowClosed, color: '#475569', width: 12, height: 12 },
    }))

  return { flowNodes, flowEdges }
}

// ─── Node detail panel ────────────────────────────────────────────────────────

function NodeDetail({ node, onClose, depGraph }) {
  if (!node) return null
  const d = node.data

  // Find connected nodes
  const imports = depGraph.edges.filter((e) => e.from === d.path).map((e) => e.to)
  const importedBy = depGraph.edges.filter((e) => e.to === d.path).map((e) => e.from)

  return (
    <div
      className="absolute right-3 top-3 z-10 w-72 bg-[#111827] border border-[#1E2D45] rounded-xl shadow-xl"
      style={{ maxHeight: 'calc(100% - 24px)', overflowY: 'auto' }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E2D45]">
        <span className="text-xs font-semibold text-[#F1F5F9]">Node Details</span>
        <button onClick={onClose} className="text-[#64748B] hover:text-[#F1F5F9]">
          <X size={13} />
        </button>
      </div>
      <div className="p-4 space-y-3 text-xs">
        <div>
          <p className="text-[#64748B] mb-1">Path</p>
          <p className="font-mono text-[#F1F5F9] break-all">{d.path}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <p className="text-[#64748B] mb-1">Language</p>
            <Badge color="indigo">{d.language || '—'}</Badge>
          </div>
          <div>
            <p className="text-[#64748B] mb-1">Role</p>
            <Badge color={d.role === 'frontend' ? 'indigo' : d.role === 'backend' ? 'sky' : 'slate'}>
              {d.role || 'unknown'}
            </Badge>
          </div>
          <div>
            <p className="text-[#64748B] mb-1">Imported by</p>
            <p className="text-[#F1F5F9] font-semibold">{d.inDegree}</p>
          </div>
          <div>
            <p className="text-[#64748B] mb-1">Imports</p>
            <p className="text-[#F1F5F9] font-semibold">{d.outDegree}</p>
          </div>
        </div>
        {d.isEntryPoint && (
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="text-sm">★</span>
            <span>Entry point</span>
          </div>
        )}
        {d.parseError && (
          <div className="flex items-start gap-1.5 text-amber-400 bg-amber-400/10 rounded px-2 py-1.5">
            <AlertTriangle size={11} className="shrink-0 mt-0.5" />
            <span className="text-[10px]">{d.parseError}</span>
          </div>
        )}
        {imports.length > 0 && (
          <div>
            <p className="text-[#64748B] mb-1.5">Imports ({imports.length})</p>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {imports.map((imp, i) => (
                <p key={i} className="font-mono text-[10px] text-[#38BDF8] truncate">{imp.split('/').pop()}</p>
              ))}
            </div>
          </div>
        )}
        {importedBy.length > 0 && (
          <div>
            <p className="text-[#64748B] mb-1.5">Imported by ({importedBy.length})</p>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {importedBy.map((imp, i) => (
                <p key={i} className="font-mono text-[10px] text-[#6366F1] truncate">{imp.split('/').pop()}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main flow canvas ─────────────────────────────────────────────────────────

function DepGraphCanvas({ depGraph }) {
  const { flowNodes: initNodes, flowEdges: initEdges } = useMemo(
    () => buildFlowGraph(depGraph),
    [depGraph]
  )

  const [nodes, setNodes, onNodesChange] = useNodesState(initNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges)
  const [selectedNode, setSelectedNode] = useState(null)

  const onNodeClick = useCallback((_, node) => setSelectedNode(node), [])
  const onPaneClick  = useCallback(() => setSelectedNode(null), [])

  const { summary } = depGraph

  return (
    <div className="relative w-full" style={{ height: 600 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        style={{ background: '#0B1020' }}
        defaultEdgeOptions={{ type: 'default' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#1E2D45"
        />
        <Controls
          style={{ background: '#111827', border: '1px solid #1E2D45', borderRadius: 8 }}
        />
        <MiniMap
          style={{ background: '#111827', border: '1px solid #1E2D45' }}
          nodeColor={(n) => nodeColor(n.data)}
          maskColor="rgba(11,16,32,0.7)"
        />
      </ReactFlow>

      <NodeDetail
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        depGraph={depGraph}
      />

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-[#111827]/90 border border-[#1E2D45] rounded-lg px-3 py-2 space-y-1">
        <p className="text-[9px] text-[#64748B] font-semibold uppercase tracking-wider">Legend</p>
        {[
          { color: LANG_COLORS.JavaScript, label: 'JavaScript' },
          { color: LANG_COLORS.TypeScript, label: 'TypeScript' },
          { color: ROLE_COLORS.backend.bg, label: 'Backend' },
          { color: ROLE_COLORS.unknown.bg, label: 'Other' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] text-[#94A3B8]">{label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="text-emerald-400 text-xs">★</span>
          <span className="text-[10px] text-[#94A3B8]">Entry point</span>
        </div>
      </div>
    </div>
  )
}

// ─── DependencyGraphPage ──────────────────────────────────────────────────────

export default function DependencyGraphPage() {
  usePageTitle('Dependency Graph')
  const { analysis } = useRepo()

  const depGraph = analysis?.dependencyGraph

  if (!depGraph || depGraph.nodes.length === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <PageHeader
          title="Dependency Graph"
          subtitle="Interactive React Flow visualization of module dependencies"
        />
        <EmptyState
          icon={GitBranch}
          title="No dependency data yet"
          message="Analyze a repository to generate an interactive dependency graph from actual import relationships."
          action={
            <Link to="/dashboard/analyze">
              <Button size="sm">Analyze a Repository</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const { summary } = depGraph

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        title="Dependency Graph"
        subtitle={`${summary.totalNodes} modules · ${summary.totalInternalEdges} edges`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Modules',    value: summary.totalNodes,         color: '#6366F1' },
          { label: 'Edges',      value: summary.totalInternalEdges, color: '#38BDF8' },
          { label: 'Ext. Deps',  value: summary.totalExternalDeps,  color: '#A78BFA' },
          { label: 'Unresolved', value: summary.totalUnresolved,    color: summary.totalUnresolved > 0 ? '#FBBF24' : '#34D399' },
        ].map(({ label, value, color }) => (
          <Card key={label} className="p-4 space-y-1">
            <p className="text-xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </Card>
        ))}
      </div>

      {/* Cycle warning */}
      {summary.hasCycles && (
        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 rounded-lg px-4 py-3 text-xs text-amber-400">
          <AlertTriangle size={13} className="shrink-0" />
          <span>
            <span className="font-semibold">{summary.cycleCount} circular dependenc{summary.cycleCount === 1 ? 'y' : 'ies'} detected.</span>{' '}
            Circular paths are shown in the Architecture page.
          </span>
        </div>
      )}

      {/* React Flow canvas */}
      <Card>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Module Dependency Graph</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click a node to see details · scroll to zoom · drag to pan
            </p>
          </div>
          {depGraph.nodes.length > 150 && (
            <div className="flex items-center gap-1.5 text-xs text-amber-400">
              <Info size={12} />
              Showing top 150 of {depGraph.nodes.length} nodes
            </div>
          )}
        </div>
        <ReactFlowProvider>
          <DepGraphCanvas depGraph={depGraph} />
        </ReactFlowProvider>
      </Card>

      {/* Highly connected modules */}
      {depGraph.highlyConnected?.length > 0 && (
        <Card>
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Highly Connected Modules</h3>
            <p className="text-xs text-slate-500 mt-0.5">Most imported or most importing files</p>
          </div>
          <div className="divide-y divide-slate-100">
            {depGraph.highlyConnected.map((n, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <FileCode2 size={12} className="text-indigo-500 shrink-0" />
                <span className="text-xs font-mono text-slate-800 flex-1 truncate">{n.id}</span>
                <span className="text-[10px] text-slate-400">↓{n.inDegree} ↑{n.outDegree}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
