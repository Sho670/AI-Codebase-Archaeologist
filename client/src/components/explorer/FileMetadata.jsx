import { FileCode2, ArrowDownToLine, ArrowUpFromLine, Package, Users, Clock, Layers, AlertCircle } from 'lucide-react'
import Badge from '../ui/Badge'
import { getFileIcon } from './FileTree'

// ─── Section header ───────────────────────────────────────────────────────────
function Section({ icon: Icon, label, count, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200">
        <Icon size={13} className="text-indigo-500" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{label}</span>
        {count !== undefined && (
          <span className="ml-auto text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </div>
      <div className="p-3 space-y-1.5">{children}</div>
    </div>
  )
}

// ─── Meta row ─────────────────────────────────────────────────────────────────
function MetaRow({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-xs text-slate-900 ${mono ? 'font-mono' : 'font-medium'} truncate max-w-[55%] text-right`}>
        {value}
      </span>
    </div>
  )
}

// ─── Import row ───────────────────────────────────────────────────────────────
function ImportRow({ imp }) {
  const isExternal = !imp.from.startsWith('.')
  return (
    <div className="flex items-start gap-2 py-1 border-b border-slate-100 last:border-0">
      <ArrowDownToLine size={11} className={`mt-0.5 shrink-0 ${isExternal ? 'text-sky-500' : 'text-violet-500'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-slate-800 truncate">{imp.name}</p>
        <p className="text-[10px] text-slate-400 truncate">from <span className="text-slate-600">'{imp.from}'</span></p>
      </div>
      <span className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
        isExternal
          ? 'bg-sky-50 text-sky-600 border border-sky-200'
          : 'bg-violet-50 text-violet-600 border border-violet-200'
      }`}>
        {isExternal ? 'pkg' : 'local'}
      </span>
    </div>
  )
}

// ─── Export row ───────────────────────────────────────────────────────────────
function ExportRow({ exp }) {
  return (
    <div className="flex items-center gap-2 py-1 border-b border-slate-100 last:border-0">
      <ArrowUpFromLine size={11} className="text-emerald-500 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-slate-800 truncate">{exp.name}</p>
        <p className="text-[10px] text-slate-400">{exp.kind} · {exp.type} export</p>
      </div>
    </div>
  )
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyMetadata() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        <Layers size={18} className="text-slate-400" />
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">
        Select a file to inspect its metadata, imports, and exports.
      </p>
    </div>
  )
}

// ─── FileMetadata ─────────────────────────────────────────────────────────────
export default function FileMetadata({ file, metadata }) {
  if (!file || !metadata) return <EmptyMetadata />

  const { icon: FileIcon, color } = getFileIcon(file.ext)
  const complexityColor = {
    Low: 'text-emerald-400',
    Medium: 'text-amber-400',
    High: 'text-red-400',
    'N/A': 'text-[#64748B]',
  }[metadata.complexity] ?? 'text-[#94A3B8]'

  return (
    <div className="flex flex-col h-full overflow-y-auto divide-y divide-slate-200">

      {/* File header */}
      <div className="px-4 py-3 flex items-center gap-2 shrink-0">
        <FileIcon size={15} style={{ color }} />
        <span className="text-xs font-semibold text-slate-900 truncate flex-1">{file.name}</span>
        <Badge color="amber" className="text-[9px]">⚠ Sample</Badge>
      </div>

      {/* File info */}
      <Section icon={FileCode2} label="File Info">
        <MetaRow label="Language" value={metadata.language} />
        <MetaRow label="Size" value={metadata.size} mono />
        <MetaRow label="Lines" value={`${metadata.lines} lines`} />
        <MetaRow label="Last modified" value={metadata.lastModified} />
        <div className="flex items-center justify-between gap-2 py-0.5">
          <span className="text-xs text-slate-500">Complexity</span>
          <span className={`text-xs font-semibold ${complexityColor}`}>{metadata.complexity}</span>
        </div>
      </Section>

      {/* Imports */}
      <Section icon={ArrowDownToLine} label="Imports" count={metadata.imports.length}>
        {metadata.imports.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">No imports</p>
        ) : (
          metadata.imports.map((imp, i) => <ImportRow key={i} imp={imp} />)
        )}
      </Section>

      {/* Exports */}
      <Section icon={ArrowUpFromLine} label="Exports" count={metadata.exports.length}>
        {metadata.exports.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">No exports</p>
        ) : (
          metadata.exports.map((exp, i) => <ExportRow key={i} exp={exp} />)
        )}
      </Section>

      {/* Internal dependencies */}
      {metadata.dependencies.length > 0 && (
        <Section icon={Package} label="Dependencies" count={metadata.dependencies.length}>
          <div className="flex flex-wrap gap-1.5">
            {metadata.dependencies.map((dep) => (
              <span
                key={dep}
                className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 hover:border-indigo-300 transition-colors cursor-default"
              >
                {dep.startsWith('.') ? dep : dep}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Used by */}
      {metadata.usedBy.length > 0 && (
        <Section icon={Users} label="Used By" count={metadata.usedBy.length}>
          <div className="space-y-1">
            {metadata.usedBy.map((f) => (
              <div key={f} className="flex items-center gap-1.5">
                <Clock size={10} className="text-slate-400 shrink-0" />
                <span className="text-[10px] font-mono text-slate-500 truncate">{f}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Notice */}
      <div className="px-4 py-3 flex items-start gap-2 mt-auto">
        <AlertCircle size={12} className="text-amber-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Metadata is sample data. Real import/export analysis requires Phase 3 AST integration.
        </p>
      </div>
    </div>
  )
}
