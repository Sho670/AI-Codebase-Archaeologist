/**
 * scanner.js
 *
 * Classifies a flat list of tree nodes (from githubService.getRepoTree)
 * into source files, config files, entry points, and directory roles.
 *
 * Input:  flat array of { id, name, type, ext, size, sha } nodes from the GitHub tree
 * Output: ScanResult (see bottom of file)
 *
 * No I/O — works purely on the metadata already fetched.
 */

'use strict'

const {
  EXT_LANGUAGE,
  LANG_COLORS,
  PARSEABLE_EXTS,
  PYTHON_EXTS,
  CONFIG_FILES,
} = require('./constants')

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extOf(filePath) {
  const dot   = filePath.lastIndexOf('.')
  const slash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  if (dot > slash && dot !== -1) return filePath.slice(dot + 1).toLowerCase()
  return ''
}

function basenameOf(filePath) {
  return filePath.split('/').pop() || filePath
}

function topDir(filePath) {
  const parts = filePath.split('/')
  return parts.length > 1 ? parts[0] : ''
}

// ─── Entry-point detection ────────────────────────────────────────────────────

const ENTRY_BASENAMES = new Set([
  'index.js', 'index.jsx', 'index.ts', 'index.tsx',
  'main.js',  'main.jsx',  'main.ts',  'main.tsx',
  'app.js',   'app.jsx',   'app.ts',   'app.tsx',
  'server.js','server.ts',
  'index.html',
])

function isEntryPoint(filePath) {
  const base = basenameOf(filePath).toLowerCase()
  return ENTRY_BASENAMES.has(base)
}

// ─── Frontend / backend directory heuristics ─────────────────────────────────

const FRONTEND_DIRS = new Set(['client', 'frontend', 'web', 'ui', 'src/client', 'app/client'])
const BACKEND_DIRS  = new Set(['server', 'backend', 'api', 'src/server', 'src/api', 'app/server'])

function guessRole(filePath) {
  const top  = topDir(filePath)
  const full = filePath.toLowerCase()

  if (FRONTEND_DIRS.has(top.toLowerCase())) return 'frontend'
  if (BACKEND_DIRS.has(top.toLowerCase()))  return 'backend'

  // second-level
  const seg2 = filePath.split('/').slice(0, 2).join('/').toLowerCase()
  if (FRONTEND_DIRS.has(seg2)) return 'frontend'
  if (BACKEND_DIRS.has(seg2))  return 'backend'

  // path fragment clues
  if (/\/components\/|\/pages\/|\/views\/|\/layouts\//.test(full)) return 'frontend'
  if (/\/routes\/|\/controllers\/|\/middleware\/|\/services\//.test(full)) return 'backend'

  return 'unknown'
}

// ─── Python import extraction (regex-based, no AST) ─────────────────────────

function extractPythonImports(content) {
  const imports = []
  const lines   = content.split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    // import foo, import foo as bar
    let m = trimmed.match(/^import\s+([\w.,\s]+)/)
    if (m) {
      m[1].split(',').forEach((s) => {
        const pkg = s.trim().split(/\s+as\s+/)[0].trim().split('.')[0]
        if (pkg) imports.push({ source: pkg, kind: 'import', isRelative: false })
      })
      continue
    }
    // from foo import bar
    m = trimmed.match(/^from\s+(\S+)\s+import/)
    if (m) {
      const src       = m[1]
      const isRelative = src.startsWith('.')
      const pkg       = isRelative ? src : src.split('.')[0]
      imports.push({ source: pkg, kind: 'import', isRelative })
    }
  }
  return imports
}

// ─── Main scanner ─────────────────────────────────────────────────────────────

/**
 * @param {Array<{id:string, name:string, type:string, ext:string, size:string, sha:string}>} nodes
 *   Flat list of ALL nodes (files + folders) from githubService.getRepoTree().tree
 * @param {Array<{id:string, content:string, language:string}>} [fetchedContents]
 *   Optional pre-fetched file contents. When supplied, Python files get import analysis.
 * @returns {ScanResult}
 */
function scan(nodes, fetchedContents = []) {
  const contentMap = new Map(fetchedContents.map((f) => [f.id, f]))

  // language byte counters (approximate from size field)
  const langBytes = {}

  const sourceFiles   = []
  const configFiles   = []
  const entryPoints   = []
  const skippedFiles  = []

  for (const node of nodes) {
    if (node.type !== 'file') continue

    const ext      = node.ext || extOf(node.id)
    const base     = basenameOf(node.id).toLowerCase()
    const language = EXT_LANGUAGE[ext] || null

    // Track language bytes (strip non-numeric from "12.3 KB" etc.)
    if (language) {
      const raw = parseFloat(String(node.size).replace(/[^0-9.]/g, '')) || 0
      const unit = String(node.size).toUpperCase()
      const bytes = unit.includes('KB') ? raw * 1024
        : unit.includes('MB') ? raw * 1024 * 1024
        : raw
      langBytes[language] = (langBytes[language] || 0) + bytes
    }

    // Config check
    if (CONFIG_FILES.has(base)) {
      configFiles.push({ path: node.id, name: node.name, ext, language })
      continue
    }

    if (!language) {
      skippedFiles.push({ path: node.id, reason: 'unsupported extension' })
      continue
    }

    const role       = guessRole(node.id)
    const entry      = isEntryPoint(node.id)
    const parseable  = PARSEABLE_EXTS.has(ext)
    const isPython   = PYTHON_EXTS.has(ext)

    const fileRecord = {
      path:        node.id,
      name:        node.name,
      ext,
      language,
      role,         // 'frontend' | 'backend' | 'unknown'
      isEntryPoint: entry,
      parseable,    // true if Babel can process
      isPython,
      size:         node.size,
      sha:          node.sha,
      pythonImports: [],
    }

    if (isPython && contentMap.has(node.id)) {
      fileRecord.pythonImports = extractPythonImports(contentMap.get(node.id).content || '')
    }

    sourceFiles.push(fileRecord)
    if (entry) entryPoints.push(fileRecord)
  }

  // Build language summary
  const totalBytes  = Object.values(langBytes).reduce((s, v) => s + v, 0)
  const languages   = Object.entries(langBytes)
    .sort(([, a], [, b]) => b - a)
    .map(([lang, bytes]) => ({
      lang,
      bytes,
      pct:   totalBytes ? Math.round((bytes / totalBytes) * 100) : 0,
      color: LANG_COLORS[lang] || '#64748B',
      fileCount: sourceFiles.filter((f) => f.language === lang).length,
    }))

  // Detect directory roles
  const dirRoles = detectDirectoryRoles(nodes, sourceFiles)

  return {
    sourceFiles,
    configFiles,
    entryPoints,
    skippedFiles,
    languages,
    totalSourceFiles: sourceFiles.length,
    parseableFiles:   sourceFiles.filter((f) => f.parseable).length,
    dirRoles,
  }
}

/**
 * Heuristically detect which top-level directories serve as frontend/backend roots.
 */
function detectDirectoryRoles(nodes, sourceFiles) {
  const dirCount = {}
  for (const f of sourceFiles) {
    const top = topDir(f.path)
    if (!top) continue
    if (!dirCount[top]) dirCount[top] = { frontend: 0, backend: 0, total: 0 }
    dirCount[top].total++
    if (f.role === 'frontend') dirCount[top].frontend++
    if (f.role === 'backend')  dirCount[top].backend++
  }

  const roles = {}
  for (const [dir, counts] of Object.entries(dirCount)) {
    if (counts.frontend > counts.backend && counts.frontend > counts.total * 0.3) {
      roles[dir] = 'frontend'
    } else if (counts.backend > counts.frontend && counts.backend > counts.total * 0.3) {
      roles[dir] = 'backend'
    } else {
      roles[dir] = 'mixed'
    }
  }
  return roles
}

module.exports = { scan, extOf, basenameOf, isEntryPoint }
