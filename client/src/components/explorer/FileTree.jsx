import {
  FileCode2, FileJson, FileType2, FileText, File,
  FolderOpen, Folder, ChevronRight,
} from 'lucide-react'

// ─── File type icon mapping ───────────────────────────────────────────────────
const EXT_ICONS = {
  js:   { icon: FileCode2, color: '#F7DF1E' },
  jsx:  { icon: FileCode2, color: '#61DAFB' },
  ts:   { icon: FileCode2, color: '#3178C6' },
  tsx:  { icon: FileCode2, color: '#3178C6' },
  json: { icon: FileJson,  color: '#FBBF24' },
  css:  { icon: FileType2, color: '#38BDF8' },
  html: { icon: FileText,  color: '#F97316' },
  md:   { icon: FileText,  color: '#94A3B8' },
  py:   { icon: FileCode2, color: '#3B82F6' },
  ico:  { icon: File,      color: '#64748B' },
  txt:  { icon: FileText,  color: '#64748B' },
}

export function getFileIcon(ext) {
  return EXT_ICONS[ext?.toLowerCase()] ?? { icon: File, color: '#64748B' }
}

// ─── Single tree node ─────────────────────────────────────────────────────────
function TreeNode({ node, depth, selectedId, expandedIds, onSelect, onToggle, searchQuery }) {
  const isFolder = node.type === 'folder'
  const isExpanded = expandedIds.has(node.id)
  const isSelected = selectedId === node.id

  // If searching, check if this node or any descendant matches
  const matchesSearch = !searchQuery || node.name.toLowerCase().includes(searchQuery)

  if (!matchesSearch && isFolder) {
    // Check if any descendant matches — if not, hide this folder
    const hasMatchingChild = (children = []) =>
      children.some(
        (c) =>
          c.name.toLowerCase().includes(searchQuery) ||
          (c.children && hasMatchingChild(c.children))
      )
    if (!hasMatchingChild(node.children)) return null
  }
  if (!matchesSearch && !isFolder) return null

  const { icon: FileIcon, color } = isFolder
    ? { icon: isExpanded ? FolderOpen : Folder, color: '#FBBF24' }
    : getFileIcon(node.ext)

  const indentPx = depth * 12

  return (
    <div>
      <button
        onClick={() => {
          if (isFolder) onToggle(node.id)
          else onSelect(node)
        }}
        className={[
          'w-full flex items-center gap-1.5 px-2 py-[5px] rounded-md text-left transition-colors',
          'text-xs font-medium group',
          isSelected && !isFolder
            ? 'bg-indigo-50 text-indigo-600'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        ].join(' ')}
        style={{ paddingLeft: `${8 + indentPx}px` }}
      >
        {/* Folder chevron */}
        {isFolder && (
          <ChevronRight
            size={12}
            className={`shrink-0 transition-transform duration-150 ${isExpanded ? 'rotate-90' : ''}`}
          />
        )}

        {/* Icon */}
        <FileIcon size={14} style={{ color }} className="shrink-0" />

        {/* Name — highlight matching text */}
        <span className="flex-1 truncate">
          {searchQuery
            ? <HighlightMatch text={node.name} query={searchQuery} />
            : node.name}
        </span>

        {/* File meta badge */}
        {!isFolder && node.lines && (
          <span className="text-[10px] text-slate-400 group-hover:text-slate-500 shrink-0">
            {node.lines}L
          </span>
        )}
      </button>

      {/* Children */}
      {isFolder && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              expandedIds={expandedIds}
              onSelect={onSelect}
              onToggle={onToggle}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function HighlightMatch({ text, query }) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-indigo-100 text-indigo-700 rounded-sm px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

// ─── FileTree root ────────────────────────────────────────────────────────────
export default function FileTree({ nodes, selectedId, expandedIds, onSelect, onToggle, searchQuery }) {
  if (!nodes || nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-slate-400 text-xs gap-2">
        <Folder size={24} />
        <p>No files to display</p>
      </div>
    )
  }

  return (
    <div className="space-y-0.5">
      {nodes.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          depth={0}
          selectedId={selectedId}
          expandedIds={expandedIds}
          onSelect={onSelect}
          onToggle={onToggle}
          searchQuery={searchQuery}
        />
      ))}
    </div>
  )
}
