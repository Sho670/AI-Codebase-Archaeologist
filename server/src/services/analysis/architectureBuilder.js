/**
 * architectureBuilder.js
 *
 * Derives a structured software architecture JSON from an AnalysisResult.
 * Does NOT re-analyse source code — only transforms already-computed data.
 *
 * Outputs:
 *   - frontendModules  : React components grouped by directory
 *   - backendModules   : controllers / services / models / route files
 *   - entryPoints      : detected application entry-point paths
 *   - apiRoutes        : Express route definitions with handler names
 *   - externalDeps     : npm packages categorised by framework signal
 *   - internalEdges    : file → file import relationships (internal only)
 *   - keyFlows         : top-N most-traversed import paths (for diagram)
 *   - summary          : counts for display
 */

'use strict'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function topDir(path) {
  return path.split('/')[0] || ''
}

function parentDir(path) {
  const parts = path.split('/')
  return parts.length > 1 ? parts.slice(0, -1).join('/') : ''
}

function basename(path) {
  return path.split('/').pop() || path
}

/** Group an array of items by a key function */
function groupBy(arr, keyFn) {
  const map = {}
  for (const item of arr) {
    const k = keyFn(item)
    if (!map[k]) map[k] = []
    map[k].push(item)
  }
  return map
}

// ─── Main builder ─────────────────────────────────────────────────────────────

/**
 * @param {AnalysisResult} analysis — full result from analyzeRepository()
 * @returns {ArchitectureJSON}
 */
function buildArchitecture(analysis) {
  const { react, api, dependencyGraph, files, frameworks, dependencies, parsedFiles, repository } = analysis

  // ── Frontend modules ───────────────────────────────────────────────────────
  const componentsByDir = groupBy(react.components || [], (c) => parentDir(c.file))
  const frontendModules = Object.entries(componentsByDir).map(([dir, components]) => ({
    directory: dir || '(root)',
    components: components.map((c) => ({
      name:           c.name,
      type:           c.type,
      file:           c.file,
      isExported:     c.isExported,
      isDefaultExport: c.isDefaultExport,
      hooksUsed:      c.hooksUsed || [],
      jsxElements:    (c.jsxElements || []).filter((el) => /^[A-Z]/.test(el)),
    })),
  })).sort((a, b) => a.directory.localeCompare(b.directory))

  // ── Backend modules ────────────────────────────────────────────────────────
  const backendModules = {
    controllers: api.controllers?.map((c) => ({ path: c.path, role: 'controller' })) || [],
    services:    api.services?.map((s) => ({ path: s.path, role: 'service' })) || [],
    models:      api.models?.map((m) => ({ path: m.path, role: 'model' })) || [],
    routeFiles:  api.routeFiles?.map((r) => ({ path: r.path, role: 'route' })) || [],
    middleware:  api.middleware?.map((m) => ({
      mountPath: m.mountPath || null,
      handlers:  m.handlers || [],
      file:      m.file,
    })) || [],
  }

  // ── API routes ─────────────────────────────────────────────────────────────
  const apiRoutes = (api.routes || []).map((r) => ({
    method:       r.method,
    path:         r.path || '(dynamic)',
    pathResolved: r.pathResolved,
    file:         r.file,
    handlers:     r.handlers || [],
  }))

  // ── Entry points ───────────────────────────────────────────────────────────
  const entryPoints = (files.entryPoints || []).map((ep) => ({
    path: ep,
    name: basename(ep),
    dir:  topDir(ep),
  }))

  // ── External dependencies (from dep graph + package analysis) ──────────────
  const externalPackages = new Set(dependencyGraph.externalEdges?.map((e) => e.package) || [])
  const externalDeps = (dependencies.all || [])
    .filter((d) => externalPackages.has(d.name) || d.type === 'production')
    .map((d) => ({
      name:      d.name,
      version:   d.version,
      type:      d.type,
      framework: d.framework ? { name: d.framework.name, category: d.framework.category } : null,
    }))
    .slice(0, 60) // limit for diagram legibility

  // ── Internal module relationships (edges) ─────────────────────────────────
  const internalEdges = (dependencyGraph.edges || []).map((e) => ({
    from:     e.from,
    fromName: basename(e.from),
    to:       e.to,
    toName:   basename(e.to),
    kind:     e.kind,
  }))

  // ── Key flows: top 10 edges by in-degree of target ─────────────────────────
  // Count how often each file is imported
  const targetCount = {}
  for (const e of internalEdges) {
    targetCount[e.to] = (targetCount[e.to] || 0) + 1
  }
  const keyFlows = [...internalEdges]
    .sort((a, b) => (targetCount[b.to] || 0) - (targetCount[a.to] || 0))
    .slice(0, 10)

  // ── Unresolved / uncertain relationships ───────────────────────────────────
  const unresolvedRelationships = (dependencyGraph.unresolvedImports || []).map((u) => ({
    from:   u.from,
    source: u.source,
    reason: u.reason,
  }))

  // ── Circular dependencies ──────────────────────────────────────────────────
  const circularDependencies = (dependencyGraph.cycles || []).map((cycle) => ({
    path:   cycle,
    length: cycle.length,
  }))

  // ── Summary ────────────────────────────────────────────────────────────────
  const summary = {
    totalComponents:    react.totalComponents || 0,
    totalRoutes:        api.totalRoutes || 0,
    totalControllers:   backendModules.controllers.length,
    totalServices:      backendModules.services.length,
    totalModels:        backendModules.models.length,
    totalInternalEdges: internalEdges.length,
    totalExternalDeps:  externalDeps.length,
    hasCycles:          circularDependencies.length > 0,
    cycleCount:         circularDependencies.length,
    isolatedModules:    dependencyGraph.isolated?.length || 0,
    entryPointCount:    entryPoints.length,
    detectedFrameworks: frameworks?.map((f) => f.name) || [],
    dirRoles:           files.dirRoles || {},
    hooksUsed:          react.hooksUsed || [],
  }

  return {
    generatedAt:           new Date().toISOString(),
    repository: {
      fullName: repository?.fullName || '',
      url:      repository?.url || '',
    },
    summary,
    entryPoints,
    frontendModules,
    backendModules,
    apiRoutes,
    externalDeps,
    internalEdges,
    keyFlows,
    unresolvedRelationships,
    circularDependencies,
    componentEdges:  react.componentEdges || [],
  }
}

module.exports = { buildArchitecture }
