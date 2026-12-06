/**
 * analysis/index.js — Orchestrator
 *
 * This is the single public entry point for the analysis engine.
 * It accepts the already-fetched GitHub data (tree + file contents)
 * and returns a fully structured AnalysisResult JSON.
 *
 * Pipeline:
 *   1. scan()           — classify all tree nodes (language, role, entry points)
 *   2. parseFiles()     — Babel AST for JS/JSX/TS/TSX source files
 *   3. analyzeReact()   — component graph from AST results
 *   4. analyzeExpress() — route / controller / service detection
 *   5. buildDepGraph()  — dependency nodes + edges + cycles
 *   6. analyzePackages()— package.json / requirements.txt
 *   7. assemble()       — merge into final AnalysisResult
 *
 * Constraints:
 *   - No code execution
 *   - No dependency installation
 *   - Processing limits applied (MAX_FILES_TO_PARSE, MAX_FILE_CONTENT_BYTES)
 *   - Errors in one stage never abort the whole pipeline
 */

'use strict'

const { scan }             = require('./scanner')
const { parseFiles }       = require('./astParser')
const { analyzeReact }     = require('./reactAnalyzer')
const { analyzeExpress }   = require('./expressAnalyzer')
const { buildDepGraph }    = require('./depGraph')
const { analyzePackages }  = require('./packageAnalyzer')
const { LANG_COLORS }      = require('./constants')

// ─── Limits ───────────────────────────────────────────────────────────────────

const MAX_FILES_TO_PARSE     = 200    // cap Babel parsing
const MAX_FILE_CONTENT_BYTES = 256 * 1024  // 256 KB per file

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeStage(name, fn) {
  try {
    return fn()
  } catch (err) {
    console.error(`[analysis] Stage "${name}" failed:`, err.message)
    return null
  }
}

async function safeStageAsync(name, fn) {
  try {
    return await fn()
  } catch (err) {
    console.error(`[analysis] Stage "${name}" failed:`, err.message)
    return null
  }
}

// ─── Orchestrator ─────────────────────────────────────────────────────────────

/**
 * @param {object} opts
 * @param {object}   opts.repoMeta    — from githubService.getRepoMetadata()
 * @param {object}   opts.treeResult  — from githubService.getRepoTree()  { tree, totalFiles, branch }
 * @param {Array}    opts.fetchedFiles — array of { id, content, language } from getFileContent()
 *                                       Caller is responsible for fetching a representative sample.
 * @returns {AnalysisResult}
 */
function analyzeRepository({ repoMeta, treeResult, fetchedFiles = [] }) {
  const startTime = Date.now()

  // ── Flatten tree to file nodes only ─────────────────────────────────────
  const flatNodes = flattenTree(treeResult.tree)

  // ── 1. Scan ──────────────────────────────────────────────────────────────
  const scanResult = safeStage('scan', () => scan(flatNodes, fetchedFiles)) || {
    sourceFiles: [], configFiles: [], entryPoints: [], skippedFiles: [],
    languages: [], totalSourceFiles: 0, parseableFiles: 0, dirRoles: {},
  }

  // ── 2. Prepare files for AST parsing ─────────────────────────────────────
  const parseableFilePaths = new Set(
    scanResult.sourceFiles.filter((f) => f.parseable).map((f) => f.path)
  )

  // content map: id → content string
  const contentByPath = new Map(
    fetchedFiles
      .filter((f) => f.content && f.content.length <= MAX_FILE_CONTENT_BYTES)
      .map((f) => [f.id || f.path, f.content])
  )

  // Source files that have content AND are parseable
  const filesToParse = []
  for (const [path, content] of contentByPath.entries()) {
    if (parseableFilePaths.has(path)) {
      filesToParse.push({ path, content })
    }
  }

  // Apply parsing limit
  const limitedFiles = filesToParse.slice(0, MAX_FILES_TO_PARSE)
  const parseWarning = filesToParse.length > MAX_FILES_TO_PARSE
    ? `Parsing limited to ${MAX_FILES_TO_PARSE} of ${filesToParse.length} parseable files`
    : null

  // ── 3. AST parse ─────────────────────────────────────────────────────────
  const parsedFiles = safeStage('astParse', () => parseFiles(limitedFiles)) || []

  // Merge scan metadata into parsed results (role, isEntryPoint, etc.)
  const scanMetaMap = new Map(scanResult.sourceFiles.map((f) => [f.path, f]))
  for (const pf of parsedFiles) {
    const meta = scanMetaMap.get(pf.path)
    if (meta) {
      pf.language    = meta.language
      pf.role        = meta.role
      pf.isEntryPoint = meta.isEntryPoint
      pf.ext         = pf.ext || meta.ext
    }
  }

  // ── 4. React analysis ────────────────────────────────────────────────────
  const reactResult = safeStage('reactAnalysis', () => analyzeReact(parsedFiles)) || {
    reactFiles: 0, totalComponents: 0, components: [], componentEdges: [],
    hooksUsed: [], fileAnalyses: [],
  }

  // ── 5. Express analysis ──────────────────────────────────────────────────
  const backendFiles = limitedFiles.filter((f) => {
    const meta = scanMetaMap.get(f.path)
    return meta?.role === 'backend' || isLikelyBackendFile(f.path)
  })

  const expressResult = safeStage('expressAnalysis', () => analyzeExpress(backendFiles)) || {
    totalRoutes: 0, routes: [], middleware: [], controllers: [],
    services: [], models: [], routeFiles: [],
  }

  // ── 6. Dependency graph ───────────────────────────────────────────────────
  const depGraphResult = safeStage('depGraph', () => buildDepGraph(parsedFiles)) || {
    nodes: [], edges: [], externalEdges: [], unresolvedImports: [],
    cycles: [], isolated: [], highlyConnected: [], summary: {},
  }

  // ── 7. Package analysis ───────────────────────────────────────────────────
  const configFilesWithContent = []
  for (const cf of scanResult.configFiles) {
    if (contentByPath.has(cf.path)) {
      configFilesWithContent.push({ path: cf.path, content: contentByPath.get(cf.path) })
    }
  }
  // Also include package.json if it was fetched but classified differently
  for (const [path, content] of contentByPath.entries()) {
    if (path.endsWith('package.json') && !path.includes('node_modules')) {
      if (!configFilesWithContent.find((f) => f.path === path)) {
        configFilesWithContent.push({ path, content })
      }
    }
  }

  const packageResult = safeStage('packageAnalysis', () =>
    analyzePackages(configFilesWithContent)
  ) || { packageJson: null, requirementsTxt: null, allDependencies: [], allFrameworks: [], projectMeta: {} }

  // ── 8. Assemble final result ──────────────────────────────────────────────
  const durationMs = Date.now() - startTime

  return {
    // ── Meta ────────────────────────────────────────────────────────────────
    meta: {
      analyzedAt:    new Date().toISOString(),
      durationMs,
      parseWarning,
      filesFetched:  fetchedFiles.length,
      filesParsed:   parsedFiles.length,
      parseErrors:   parsedFiles.filter((f) => f.parseError).length,
    },

    // ── Repository summary ───────────────────────────────────────────────────
    repository: {
      id:            repoMeta.id,
      fullName:      repoMeta.fullName,
      owner:         repoMeta.owner,
      name:          repoMeta.name,
      description:   repoMeta.description,
      url:           repoMeta.url,
      defaultBranch: repoMeta.defaultBranch,
      stars:         repoMeta.stars,
      forks:         repoMeta.forks,
      openIssues:    repoMeta.openIssues,
      license:       repoMeta.license,
      topics:        repoMeta.topics,
      createdAt:     repoMeta.createdAt,
      updatedAt:     repoMeta.updatedAt,
    },

    // ── Languages ────────────────────────────────────────────────────────────
    languages: scanResult.languages,

    // ── Frameworks ───────────────────────────────────────────────────────────
    frameworks: packageResult.allFrameworks,

    // ── Dependencies ─────────────────────────────────────────────────────────
    dependencies: {
      all:              packageResult.allDependencies,
      production:       packageResult.allDependencies.filter((d) => d.type === 'production'),
      development:      packageResult.allDependencies.filter((d) => d.type === 'development'),
      peer:             packageResult.allDependencies.filter((d) => d.type === 'peer'),
      totalCount:       packageResult.allDependencies.length,
      externalPackages: [...new Set(depGraphResult.externalEdges.map((e) => e.package))],
    },

    // ── File inventory ───────────────────────────────────────────────────────
    files: {
      total:            treeResult.totalFiles,
      sourceFiles:      scanResult.totalSourceFiles,
      configFiles:      scanResult.configFiles.length,
      entryPoints:      scanResult.entryPoints.map((f) => f.path),
      dirRoles:         scanResult.dirRoles,
      byLanguage:       groupByLanguage(scanResult.sourceFiles),
      truncated:        treeResult.truncated || false,
    },

    // ── AST-level file details ───────────────────────────────────────────────
    parsedFiles: parsedFiles.map((f) => ({
      path:        f.path,
      language:    f.language,
      role:        f.role,
      isEntryPoint: f.isEntryPoint,
      importCount: f.imports.length,
      exportCount: f.exports.length,
      functionCount: f.functions.length,
      classCount:  f.classes.length,
      imports:     f.imports,
      exports:     f.exports,
      functions:   f.functions.map(({ name, isAsync, isArrow, params, loc }) => ({
        name, isAsync, isArrow, params, loc,
      })),
      classes:     f.classes,
      parseError:  f.parseError,
    })),

    // ── React ────────────────────────────────────────────────────────────────
    react: {
      reactFiles:      reactResult.reactFiles,
      totalComponents: reactResult.totalComponents,
      components:      reactResult.components,
      componentEdges:  reactResult.componentEdges,
      hooksUsed:       reactResult.hooksUsed,
    },

    // ── Express / API ────────────────────────────────────────────────────────
    api: {
      totalRoutes:  expressResult.totalRoutes,
      routes:       expressResult.routes,
      middleware:   expressResult.middleware,
      controllers:  expressResult.controllers,
      services:     expressResult.services,
      models:       expressResult.models,
      routeFiles:   expressResult.routeFiles,
    },

    // ── Dependency graph ──────────────────────────────────────────────────────
    dependencyGraph: {
      nodes:            depGraphResult.nodes,
      edges:            depGraphResult.edges,
      cycles:           depGraphResult.cycles,
      isolated:         depGraphResult.isolated,
      highlyConnected:  depGraphResult.highlyConnected,
      unresolvedImports: depGraphResult.unresolvedImports,
      summary:          depGraphResult.summary,
    },
  }
}

// ─── Utility functions ────────────────────────────────────────────────────────

/**
 * Recursively flatten a nested tree (from githubService.getRepoTree)
 * into a flat array of leaf + folder nodes.
 */
function flattenTree(nodes, acc = []) {
  for (const node of nodes) {
    acc.push(node)
    if (node.children) flattenTree(node.children, acc)
  }
  return acc
}

/**
 * Group source file paths by language for summary.
 */
function groupByLanguage(sourceFiles) {
  const map = {}
  for (const f of sourceFiles) {
    if (!map[f.language]) map[f.language] = { count: 0, files: [] }
    map[f.language].count++
    map[f.language].files.push(f.path)
  }
  return map
}

function isLikelyBackendFile(path) {
  return /\/(server|backend|api|controllers?|services?|routes?|middleware)\//i.test(path)
    || /\/(server|app|index)\.(js|ts)$/.test(path)
}

module.exports = { analyzeRepository }
