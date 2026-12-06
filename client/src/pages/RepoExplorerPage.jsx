import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X, FolderOpen, ChevronRight, RefreshCw, Columns3, ExternalLink, Star, GitFork } from 'lucide-react'
import FileTree from '../components/explorer/FileTree'
import FilePreview from '../components/explorer/FilePreview'
import FileMetadata from '../components/explorer/FileMetadata'
import ErrorState from '../components/ui/ErrorState'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRepo } from '../contexts/RepoContext'
import { getRepoTree, getFileContent } from '../services/api'
import { SAMPLE_FILE_TREE, SAMPLE_FILE_CONTENTS, SAMPLE_FILE_METADATA } from '../utils/sampleExplorerData'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function collectFolderIds(nodes, acc = new Set()) {
  nodes.forEach((n) => {
    if (n.type === 'folder') {
      acc.add(n.id)
      if (n.children) collectFolderIds(n.children, acc)
    }
  })
  return acc
}

function countFiles(nodes) {
  return nodes.reduce((sum, n) => {
    if (n.type === 'file') return sum + 1
    if (n.children) return sum + countFiles(n.children)
    return sum
  }, 0)
}

function flattenFiles(nodes, acc = []) {
  nodes.forEach((n) => {
    if (n.type === 'file') acc.push(n)
    if (n.children) flattenFiles(n.children, acc)
  })
  return acc
}

export default function RepoExplorerPage() {
  usePageTitle('Repository Explorer')

  const [searchParams] = useSearchParams()
  const urlOwner = searchParams.get('owner')
  const urlRepo  = searchParams.get('repo')

  const { repo: ctxRepo } = useRepo()

  // Decide data source: real API if owner/repo in URL, else sample
  const owner = urlOwner || ctxRepo?.owner
  const repo  = urlRepo  || ctxRepo?.name
  const useSample = !owner || !repo

  // ── State ──────────────────────────────────────────────────────────────────
  const [treeData,     setTreeData]     = useState(null)
  const [treeLoading,  setTreeLoading]  = useState(false)
  const [treeError,    setTreeError]    = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileContent,  setFileContent]  = useState(null)
  const [fileLoading,  setFileLoading]  = useState(false)
  const [fileError,    setFileError]    = useState('')
  const [expandedIds,  setExpandedIds]  = useState(new Set())
  const [searchQuery,  setSearchQuery]  = useState('')
  const [activePanel,  setActivePanel]  = useState('tree')

  // ── Load tree ──────────────────────────────────────────────────────────────
  const loadTree = useCallback(async () => {
    if (useSample) return
    setTreeLoading(true)
    setTreeError('')
    try {
      const data = await getRepoTree(owner, repo)
      setTreeData(data)
      // Auto-open root folders
      const topLevel = new Set(
        data.tree.filter((n) => n.type === 'folder').map((n) => n.id)
      )
      setExpandedIds(topLevel)
    } catch (err) {
      setTreeError(err.response?.data?.error || err.message || 'Failed to load file tree.')
    } finally {
      setTreeLoading(false)
    }
  }, [owner, repo, useSample])

  useEffect(() => { loadTree() }, [loadTree])

  // ── Load file content ──────────────────────────────────────────────────────
  async function handleSelectFile(file) {
    setSelectedFile(file)
    setActivePanel('preview')
    setFileError('')

    if (useSample) {
      setFileContent(SAMPLE_FILE_CONTENTS[file.id] || null)
      return
    }

    setFileLoading(true)
    try {
      const data = await getFileContent(owner, repo, file.id, treeData?.branch)
      setFileContent({ code: data.content, language: data.language })
    } catch (err) {
      setFileError(err.response?.data?.error || err.message || 'Failed to load file.')
      setFileContent(null)
    } finally {
      setFileLoading(false)
    }
  }

  // ── Derived values ─────────────────────────────────────────────────────────
  const nodes = useSample ? SAMPLE_FILE_TREE : (treeData?.tree ?? [])

  const allFolderIds = useMemo(() => collectFolderIds(nodes), [nodes])
  const allFiles     = useMemo(() => flattenFiles(nodes), [nodes])
  const totalFiles   = useMemo(() => countFiles(nodes), [nodes])

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const effectiveExpandedIds = useMemo(
    () => (normalizedQuery ? allFolderIds : expandedIds),
    [normalizedQuery, allFolderIds, expandedIds]
  )

  const matchCount = normalizedQuery
    ? allFiles.filter((f) => f.name.toLowerCase().includes(normalizedQuery)).length
    : null

  const breadcrumbs = selectedFile ? selectedFile.id.split('/') : []

  function handleToggle(id) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }

  // ── Meta (use real repo info when available, else sample) ──────────────────
  const fileMetadata = useSample
    ? (selectedFile ? SAMPLE_FILE_METADATA[selectedFile.id] : null)
    : (selectedFile && fileContent
        ? {
            path:        selectedFile.id,
            size:        selectedFile.size || '—',
            lines:       fileContent.code?.split('\n').length,
            language:    fileContent.language || selectedFile.ext?.toUpperCase(),
            lastModified: '—',
            complexity:  'N/A',
            imports:     [],
            exports:     [],
            dependencies: [],
            usedBy:      [],
          }
        : null)

  const loading = treeLoading

  return (
    <div className="flex flex-col h-full -m-6 overflow-hidden">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4 px-6 py-3 border-b border-slate-200 bg-white shrink-0 flex-wrap gap-y-2">
        <div>
          <h1 className="text-sm font-bold text-slate-900">
            {useSample ? 'Repository Explorer' : `${owner} / ${repo}`}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
            {useSample
              ? <span className="text-amber-500">⚠ Sample Data — analyze a repository to load real files</span>
              : <>
                  <span>{totalFiles} files</span>
                  {treeData?.branch && <span>· {treeData.branch}</span>}
                  {treeData?.truncated && <span className="text-amber-500">· tree truncated</span>}
                  <a
                    href={`https://github.com/${owner}/${repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                  >
                    <ExternalLink size={10} /> GitHub
                  </a>
                </>
            }
          </p>
        </div>

        {/* Mobile panel switcher */}
        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5 xl:hidden">
          {['tree', 'preview', 'meta'].map((panel) => (
            <button
              key={panel}
              onClick={() => setActivePanel(panel)}
              className={[
                'px-2.5 py-1 rounded-md text-xs font-medium transition-colors capitalize',
                activePanel === panel
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900',
              ].join(' ')}
            >
              {panel === 'tree' ? 'Files' : panel === 'preview' ? 'Code' : 'Info'}
            </button>
          ))}
        </div>

        <div className="hidden xl:flex items-center gap-1 text-xs text-slate-400">
          <Columns3 size={13} />
          <span>Three-panel view</span>
        </div>
      </div>

      {/* ── Three panels ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── LEFT: File Tree ── */}
        <div className={[
          'flex flex-col border-r border-slate-200 bg-white',
          'w-full xl:w-60 2xl:w-72 shrink-0',
          activePanel === 'tree' ? 'flex' : 'hidden xl:flex',
        ].join(' ')}>
          <div className="px-3 py-2.5 border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-500 transition-colors">
              <Search size={12} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search files…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-700">
                  <X size={11} />
                </button>
              )}
            </div>
            {matchCount !== null && (
              <p className="text-[10px] text-slate-400 mt-1.5 pl-1">
                {matchCount} file{matchCount !== 1 ? 's' : ''} matched
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 border-b border-slate-200 shrink-0">
            <button
              onClick={() => setExpandedIds(new Set(allFolderIds))}
              className="text-[10px] text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors"
            >
              <FolderOpen size={11} /> Expand all
            </button>
            <span className="text-slate-200">·</span>
            <button
              onClick={() => setExpandedIds(new Set())}
              className="text-[10px] text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors"
            >
              <ChevronRight size={11} /> Collapse all
            </button>
            {!useSample && (
              <>
                <span className="text-slate-200">·</span>
                <button
                  onClick={loadTree}
                  disabled={treeLoading}
                  className="text-[10px] text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={11} className={treeLoading ? 'animate-spin' : ''} /> Refresh
                </button>
              </>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-2">
            {loading ? (
              <LoadingTree />
            ) : treeError ? (
              <div className="px-2 py-4">
                <ErrorState title="Tree error" message={treeError} onRetry={loadTree} />
              </div>
            ) : (
              <FileTree
                nodes={nodes}
                selectedId={selectedFile?.id}
                expandedIds={effectiveExpandedIds}
                onSelect={handleSelectFile}
                onToggle={handleToggle}
                searchQuery={normalizedQuery}
              />
            )}
          </div>
        </div>

        {/* ── CENTER: Code Preview ── */}
        <div className={[
          'flex flex-col flex-1 min-w-0 border-r border-slate-200',
          activePanel === 'preview' ? 'flex' : 'hidden xl:flex',
        ].join(' ')}>
          {breadcrumbs.length > 0 && (
            <div className="flex items-center gap-1 px-4 py-2 border-b border-[#1E2D45] text-[10px] text-[#64748B] overflow-x-auto shrink-0 bg-[#0F1929]">
              {breadcrumbs.map((seg, i) => (
                <span key={i} className="flex items-center gap-1 shrink-0">
                  <span className={i === breadcrumbs.length - 1 ? 'text-[#F1F5F9] font-medium' : ''}>{seg}</span>
                  {i < breadcrumbs.length - 1 && <ChevronRight size={10} />}
                </span>
              ))}
            </div>
          )}

          {fileLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <LoadingSpinner label="Loading file…" />
            </div>
          ) : fileError ? (
            <div className="flex-1 flex items-center justify-center">
              <ErrorState title="File load error" message={fileError} />
            </div>
          ) : (
            <FilePreview file={selectedFile} content={fileContent} />
          )}
        </div>

        {/* ── RIGHT: File Metadata ── */}
        <div className={[
          'flex flex-col bg-white',
          'w-full xl:w-64 2xl:w-72 shrink-0',
          activePanel === 'meta' ? 'flex' : 'hidden xl:flex',
        ].join(' ')}>
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-200 shrink-0">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              File Details
            </span>
            {selectedFile && (
              <button
                onClick={() => { setSelectedFile(null); setFileContent(null) }}
                className="ml-auto text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {fileLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <LoadingSpinner label="Loading…" />
            </div>
          ) : (
            <FileMetadata file={selectedFile} metadata={fileMetadata} />
          )}
        </div>
      </div>
    </div>
  )
}

function LoadingTree() {
  return (
    <div className="space-y-2 px-1 py-2 animate-pulse">
      {[80, 65, 90, 55, 70, 60, 85].map((w, i) => (
        <div key={i} className="h-6 bg-slate-200 rounded-md animate-pulse" style={{ width: `${w}%`, marginLeft: i > 1 ? 16 : 0 }} />
      ))}
    </div>
  )
}

function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center gap-3 text-slate-400">
      <RefreshCw size={22} className="animate-spin" />
      <span className="text-xs">{label}</span>
    </div>
  )
}
