/**
 * depGraph.js
 *
 * Builds a dependency graph from ParsedFile records.
 *
 * Graph model:
 *   Node  — a source file (id = file path)
 *   Edge  — a directed import relationship (from → to)
 *
 * Features:
 *   - Resolves relative imports to absolute paths (best-effort, no FS access)
 *   - Separates internal (project file) edges from external (npm package) edges
 *   - Detects circular dependency chains (DFS-based)
 *   - Identifies isolated modules (no imports, not imported)
 *   - Identifies highly connected modules (top importers / most imported)
 *   - Flags unresolved imports (relative path that doesn't match any known file)
 */

'use strict'

// ─── Path resolution (no filesystem) ─────────────────────────────────────────

/**
 * Resolve a relative import path against a source file path.
 * Returns the normalised path string (no leading ./).
 *
 * e.g.  resolvePath('src/components/Button.jsx', '../utils/cn')
 *       → 'src/utils/cn'
 */
function resolvePath(fromFile, importSource) {
  // Split fromFile into directory segments
  const fromParts = fromFile.split('/')
  fromParts.pop()  // remove filename

  const toParts = importSource.split('/')

  for (const seg of toParts) {
    if (seg === '..')  { fromParts.pop() }
    else if (seg !== '.') { fromParts.push(seg) }
  }

  return fromParts.join('/')
}

/**
 * Given a resolved path (no extension), try to find the best matching
 * file in the known file set.
 *
 * Order tried:
 *   exact match
 *   + .js, .jsx, .ts, .tsx, .mjs, .cjs
 *   + /index.js, /index.jsx, /index.ts, /index.tsx
 */
const RESOLVE_EXTS = ['', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs']
const INDEX_FILES  = ['index.js', 'index.jsx', 'index.ts', 'index.tsx']

function findFile(resolvedPath, fileSet) {
  for (const ext of RESOLVE_EXTS) {
    const candidate = resolvedPath + ext
    if (fileSet.has(candidate)) return candidate
  }
  // Try as directory index
  for (const idx of INDEX_FILES) {
    const candidate = resolvedPath + '/' + idx
    if (fileSet.has(candidate)) return candidate
  }
  return null
}

// ─── Circular dependency detection ───────────────────────────────────────────

/**
 * DFS-based cycle detection.
 * Returns an array of cycle arrays, where each cycle is a list of node ids
 * forming the cycle path (last element re-enters first element).
 */
function detectCycles(adjacency) {
  const visited   = new Set()
  const inStack   = new Set()
  const cycles    = []

  function dfs(node, path) {
    if (inStack.has(node)) {
      // Found a cycle — extract it
      const cycleStart = path.indexOf(node)
      cycles.push(path.slice(cycleStart).concat(node))
      return
    }
    if (visited.has(node)) return

    visited.add(node)
    inStack.add(node)
    path.push(node)

    for (const neighbor of (adjacency.get(node) || [])) {
      dfs(neighbor, path)
    }

    path.pop()
    inStack.delete(node)
  }

  for (const node of adjacency.keys()) {
    if (!visited.has(node)) dfs(node, [])
  }

  // Deduplicate cycles (normalise by rotating to smallest element)
  const seen     = new Set()
  const unique   = []
  for (const cycle of cycles) {
    // cycle has the starting node duplicated at start and end
    const body    = cycle.slice(0, -1)
    const minIdx  = body.indexOf([...body].sort()[0])
    const rotated = [...body.slice(minIdx), ...body.slice(0, minIdx)]
    const key     = rotated.join('->')
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(rotated)
    }
  }
  return unique
}

// ─── Main builder ─────────────────────────────────────────────────────────────

/**
 * @param {ParsedFile[]} parsedFiles
 * @returns {DepGraphResult}
 */
function buildDepGraph(parsedFiles) {
  const fileSet = new Set(parsedFiles.map((f) => f.path))

  // id → ParsedFile lookup
  const fileMap = new Map(parsedFiles.map((f) => [f.path, f]))

  const nodes   = []
  const edges   = []
  const externalEdges = []
  const unresolvedImports = []

  // Track in-degree (how many files import this one) and out-degree (how many it imports)
  const inDegree  = new Map()   // path → count
  const outDegree = new Map()   // path → count
  const adjacency = new Map()   // path → Set<path>  (internal only)

  // Initialise counters
  for (const f of parsedFiles) {
    inDegree.set(f.path, 0)
    outDegree.set(f.path, 0)
    adjacency.set(f.path, new Set())
  }

  for (const parsed of parsedFiles) {
    for (const imp of parsed.imports) {
      if (!imp.isRelative) {
        // External package
        externalEdges.push({
          from:    parsed.path,
          package: imp.source,
          kind:    imp.kind,
        })
        continue
      }

      // Relative import — try to resolve
      const resolved     = resolvePath(parsed.path, imp.source)
      const resolvedPath = findFile(resolved, fileSet)

      if (!resolvedPath) {
        unresolvedImports.push({
          from:   parsed.path,
          source: imp.source,
          resolved,
          reason: 'File not found in tree',
        })
        continue
      }

      // Create internal edge
      const edge = {
        from:     parsed.path,
        to:       resolvedPath,
        kind:     imp.kind,
        resolved: true,
      }
      edges.push(edge)

      outDegree.set(parsed.path, (outDegree.get(parsed.path) || 0) + 1)
      inDegree.set(resolvedPath,  (inDegree.get(resolvedPath)  || 0) + 1)
      adjacency.get(parsed.path).add(resolvedPath)
    }
  }

  // ── Build node list ───────────────────────────────────────────────────────
  for (const f of parsedFiles) {
    nodes.push({
      id:          f.path,
      label:       f.path.split('/').pop(),
      language:    f.language || null,
      ext:         f.ext,
      role:        f.role || 'unknown',
      isEntryPoint: f.isEntryPoint || false,
      inDegree:    inDegree.get(f.path)  || 0,
      outDegree:   outDegree.get(f.path) || 0,
      parseError:  f.parseError || null,
    })
  }

  // ── Circular dependencies ─────────────────────────────────────────────────
  const cycles = detectCycles(adjacency)

  // ── Isolated modules (inDegree = 0, outDegree = 0, not an entry point) ───
  const isolated = nodes.filter(
    (n) => n.inDegree === 0 && n.outDegree === 0 && !n.isEntryPoint
  ).map((n) => n.id)

  // ── Highly connected modules (top 10 by inDegree) ────────────────────────
  const highlyConnected = [...nodes]
    .filter((n) => n.inDegree > 0 || n.outDegree > 0)
    .sort((a, b) => (b.inDegree + b.outDegree) - (a.inDegree + a.outDegree))
    .slice(0, 10)
    .map((n) => ({ id: n.id, inDegree: n.inDegree, outDegree: n.outDegree }))

  // ── Edge deduplication (keep unique from→to pairs) ────────────────────────
  const seenEdges = new Set()
  const uniqueEdges = edges.filter((e) => {
    const key = `${e.from}->${e.to}`
    if (seenEdges.has(key)) return false
    seenEdges.add(key)
    return true
  })

  return {
    nodes,
    edges:              uniqueEdges,
    externalEdges,
    unresolvedImports,
    cycles,
    isolated,
    highlyConnected,
    summary: {
      totalNodes:         nodes.length,
      totalInternalEdges: uniqueEdges.length,
      totalExternalDeps:  new Set(externalEdges.map((e) => e.package)).size,
      totalUnresolved:    unresolvedImports.length,
      hasCycles:          cycles.length > 0,
      cycleCount:         cycles.length,
      isolatedCount:      isolated.length,
    },
  }
}

module.exports = { buildDepGraph, resolvePath, findFile, detectCycles }
