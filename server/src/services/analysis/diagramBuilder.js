/**
 * diagramBuilder.js
 *
 * Generates Mermaid diagram source strings from an ArchitectureJSON.
 * All diagrams are generated from actual analysis data — never invented.
 *
 * Diagrams produced:
 *   systemOverview    — high-level C4-style block diagram
 *   frontendArch      — React component hierarchy (graph TD)
 *   backendArch       — Express controller/service/model layers (graph LR)
 *   apiFlow           — HTTP request flow through routes → handlers (sequenceDiagram)
 *   dependencyMap     — top-N module dependencies (graph LR)
 *
 * Safety rules:
 *   - Node IDs are sanitised (alphanumeric + underscore only)
 *   - Labels are truncated at 40 chars to prevent huge diagrams
 *   - Each diagram caps at MAX_NODES to stay renderable
 *   - Returns null for a diagram type when insufficient data exists
 */

'use strict'

const MAX_NODES = 40
const MAX_LABEL = 40

// ─── Sanitisation helpers ──────────────────────────────────────────────────────

function sanitiseId(str) {
  return String(str).replace(/[^a-zA-Z0-9_]/g, '_').replace(/^(\d)/, '_$1')
}

function truncate(str, len = MAX_LABEL) {
  const s = String(str || '')
  return s.length > len ? s.slice(0, len - 1) + '…' : s
}

function q(str) {
  // Mermaid label — escape quotes
  return `"${String(str || '').replace(/"/g, "'").slice(0, MAX_LABEL)}"`
}

// ─── 1. System Overview ───────────────────────────────────────────────────────

/**
 * High-level block diagram: entry points, frontend modules, backend services,
 * external dependencies.
 */
function systemOverview(arch) {
  const { summary, entryPoints, frontendModules, backendModules, externalDeps } = arch

  const lines = ['graph TD']
  lines.push(`  subgraph Entry["Entry Points"]`)
  const eps = entryPoints.slice(0, 4)
  if (eps.length === 0) {
    lines.push(`    EP["(no entry points detected)"]`)
  } else {
    for (const ep of eps) {
      lines.push(`    ${sanitiseId(ep.path)}[${q(ep.name)}]`)
    }
  }
  lines.push(`  end`)

  // Frontend subgraph
  const totalComps = summary.totalComponents
  if (totalComps > 0) {
    lines.push(`  subgraph Frontend["Frontend (${totalComps} components)"]`)
    const dirs = frontendModules.slice(0, 6)
    for (const mod of dirs) {
      const id  = sanitiseId('FE_' + mod.directory)
      const lbl = truncate(mod.directory)
      lines.push(`    ${id}["📁 ${lbl} (${mod.components.length})"]`)
    }
    if (dirs.length === 0) lines.push(`    FE_empty["(no React components)"]`)
    lines.push(`  end`)
  }

  // Backend subgraph
  const hasBackend = backendModules.controllers.length + backendModules.services.length +
                     backendModules.models.length > 0
  if (hasBackend) {
    lines.push(`  subgraph Backend["Backend"]`)
    if (backendModules.controllers.length > 0) {
      lines.push(`    BE_ctrl["Controllers (${backendModules.controllers.length})"]`)
    }
    if (backendModules.services.length > 0) {
      lines.push(`    BE_svc["Services (${backendModules.services.length})"]`)
    }
    if (backendModules.models.length > 0) {
      lines.push(`    BE_mdl["Models (${backendModules.models.length})"]`)
    }
    if (summary.totalRoutes > 0) {
      lines.push(`    BE_routes["API Routes (${summary.totalRoutes})"]`)
    }
    lines.push(`  end`)
  }

  // External deps subgraph (top frameworks)
  const fwDeps = externalDeps.filter((d) => d.framework).slice(0, 6)
  if (fwDeps.length > 0) {
    lines.push(`  subgraph External["External Dependencies"]`)
    for (const dep of fwDeps) {
      lines.push(`    ${sanitiseId('EXT_' + dep.name)}["${dep.name}"]`)
    }
    lines.push(`  end`)
  }

  // Connect entry points to frontend/backend
  for (const ep of eps) {
    const epId = sanitiseId(ep.path)
    if (totalComps > 0 && frontendModules.length > 0) {
      lines.push(`  ${epId} --> ${sanitiseId('FE_' + frontendModules[0].directory)}`)
    }
    if (hasBackend && backendModules.routeFiles.length > 0) {
      lines.push(`  ${epId} --> BE_routes`)
    }
  }

  if (hasBackend) {
    if (backendModules.controllers.length > 0 && backendModules.services.length > 0) {
      lines.push(`  BE_routes --> BE_ctrl`)
      lines.push(`  BE_ctrl --> BE_svc`)
    }
    if (backendModules.services.length > 0 && backendModules.models.length > 0) {
      lines.push(`  BE_svc --> BE_mdl`)
    }
  }

  return lines.join('\n')
}

// ─── 2. Frontend Component Architecture ──────────────────────────────────────

function frontendArch(arch) {
  const { frontendModules, componentEdges } = arch

  const allComponents = frontendModules.flatMap((m) => m.components)
  if (allComponents.length === 0) return null

  const lines = ['graph TD']

  // Add component nodes, grouped by directory
  for (const mod of frontendModules.slice(0, 8)) {
    if (mod.components.length === 0) continue
    const sgId = sanitiseId('DIR_' + mod.directory)
    lines.push(`  subgraph ${sgId}[${q(mod.directory || 'root')}]`)
    for (const comp of mod.components.slice(0, MAX_NODES / 4)) {
      const id  = sanitiseId('C_' + comp.name)
      const typ = comp.type === 'ClassComponent' ? '{{' : '['
      const typEnd = comp.type === 'ClassComponent' ? '}}' : ']'
      lines.push(`    ${id}${typ}${q(comp.name)}${typEnd}`)
    }
    lines.push(`  end`)
  }

  // Add component relationship edges (capped)
  const edgesSeen = new Set()
  for (const edge of (componentEdges || []).slice(0, 30)) {
    const fromId = sanitiseId('C_' + edge.from)
    const toId   = sanitiseId('C_' + edge.to)
    const key    = `${fromId}->${toId}`
    if (!edgesSeen.has(key)) {
      edgesSeen.add(key)
      lines.push(`  ${fromId} --> ${toId}`)
    }
  }

  return lines.join('\n')
}

// ─── 3. Backend Module Architecture ──────────────────────────────────────────

function backendArch(arch) {
  const { backendModules, apiRoutes } = arch

  const hasData = backendModules.controllers.length + backendModules.services.length +
                  backendModules.models.length + backendModules.routeFiles.length > 0

  if (!hasData && apiRoutes.length === 0) return null

  const lines = ['graph LR']

  // Routes
  if (apiRoutes.length > 0) {
    lines.push(`  subgraph Routes["API Routes"]`)
    for (const route of apiRoutes.slice(0, 10)) {
      const id  = sanitiseId('R_' + route.method + '_' + (route.path || 'dyn'))
      const lbl = `${route.method} ${truncate(route.path || '(dynamic)', 25)}`
      lines.push(`    ${id}[${q(lbl)}]`)
    }
    lines.push(`  end`)
  }

  // Controllers
  if (backendModules.controllers.length > 0) {
    lines.push(`  subgraph Controllers["Controllers"]`)
    for (const c of backendModules.controllers.slice(0, 10)) {
      const id = sanitiseId('CTRL_' + c.path)
      lines.push(`    ${id}[${q(c.path.split('/').pop())}]`)
    }
    lines.push(`  end`)
  }

  // Services
  if (backendModules.services.length > 0) {
    lines.push(`  subgraph Services["Services"]`)
    for (const s of backendModules.services.slice(0, 10)) {
      const id = sanitiseId('SVC_' + s.path)
      lines.push(`    ${id}[${q(s.path.split('/').pop())}]`)
    }
    lines.push(`  end`)
  }

  // Models
  if (backendModules.models.length > 0) {
    lines.push(`  subgraph Models["Models"]`)
    for (const m of backendModules.models.slice(0, 8)) {
      const id = sanitiseId('MDL_' + m.path)
      lines.push(`    ${id}[(${q(m.path.split('/').pop())})]`)
    }
    lines.push(`  end`)
  }

  // Connect layers
  if (apiRoutes.length > 0 && backendModules.controllers.length > 0) {
    const firstRoute = sanitiseId('R_' + apiRoutes[0].method + '_' + (apiRoutes[0].path || 'dyn'))
    const firstCtrl  = sanitiseId('CTRL_' + backendModules.controllers[0].path)
    lines.push(`  ${firstRoute} --> ${firstCtrl}`)
    lines.push(`  ...Routes --> ...Controllers`)
  }
  if (backendModules.controllers.length > 0 && backendModules.services.length > 0) {
    lines.push(`  Controllers --> Services`)
  }
  if (backendModules.services.length > 0 && backendModules.models.length > 0) {
    lines.push(`  Services --> Models`)
  }

  return lines.join('\n')
}

// ─── 4. API Request Flow ──────────────────────────────────────────────────────

function apiFlow(arch) {
  const { apiRoutes, backendModules } = arch
  if (apiRoutes.length === 0) return null

  const lines = ['sequenceDiagram']
  lines.push('  participant Client')
  lines.push('  participant Router')

  // Collect unique handler names
  const handlers = [...new Set(
    apiRoutes.flatMap((r) => r.handlers).filter((h) => h && h !== '<inline>')
  )].slice(0, 6)

  for (const h of handlers) {
    lines.push(`  participant ${sanitiseId(h)}`)
  }

  // Emit representative request flows
  for (const route of apiRoutes.slice(0, 6)) {
    const path = truncate(route.path || '(dynamic)', 20)
    lines.push(`  Client->>Router: ${route.method} ${path}`)
    for (const h of route.handlers.slice(0, 2)) {
      if (h && h !== '<inline>') {
        lines.push(`  Router->>+${sanitiseId(h)}: dispatch`)
        lines.push(`  ${sanitiseId(h)}-->>-Router: response`)
      }
    }
    lines.push(`  Router-->>Client: JSON response`)
  }

  return lines.join('\n')
}

// ─── 5. Dependency Map ────────────────────────────────────────────────────────

function dependencyMap(arch) {
  const { internalEdges, externalDeps } = arch

  if (internalEdges.length === 0 && externalDeps.length === 0) return null

  const lines = ['graph LR']

  // Top internal edges (by most-imported target)
  const targetCount = {}
  for (const e of internalEdges) {
    targetCount[e.to] = (targetCount[e.to] || 0) + 1
  }

  const topEdges = [...internalEdges]
    .sort((a, b) => (targetCount[b.to] || 0) - (targetCount[a.to] || 0))
    .slice(0, MAX_NODES)

  const nodes = new Set()
  for (const e of topEdges) {
    nodes.add(e.from)
    nodes.add(e.to)
  }

  for (const n of nodes) {
    const id  = sanitiseId('N_' + n)
    const lbl = truncate(n.split('/').pop(), 25)
    lines.push(`  ${id}[${q(lbl)}]`)
  }

  for (const e of topEdges) {
    const fromId = sanitiseId('N_' + e.from)
    const toId   = sanitiseId('N_' + e.to)
    lines.push(`  ${fromId} --> ${toId}`)
  }

  // External deps (framework only)
  const fwDeps = externalDeps.filter((d) => d.framework).slice(0, 8)
  if (fwDeps.length > 0) {
    lines.push(`  subgraph ExternalPkgs["External Packages"]`)
    for (const dep of fwDeps) {
      lines.push(`    ${sanitiseId('PKG_' + dep.name)}[${q(dep.name)}]`)
    }
    lines.push(`  end`)
  }

  return lines.join('\n')
}

// ─── Main entry ───────────────────────────────────────────────────────────────

/**
 * @param {ArchitectureJSON} arch
 * @returns {{ systemOverview, frontendArch, backendArch, apiFlow, dependencyMap }}
 *   Each value is a Mermaid diagram source string, or null if no data.
 */
function buildDiagrams(arch) {
  return {
    systemOverview: systemOverview(arch),
    frontendArch:   frontendArch(arch),
    backendArch:    backendArch(arch),
    apiFlow:        apiFlow(arch),
    dependencyMap:  dependencyMap(arch),
  }
}

module.exports = { buildDiagrams }
