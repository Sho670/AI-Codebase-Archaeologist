const github   = require('../services/githubService')
const config   = require('../config')
const { analyzeRepository } = require('../services/analysis')
const { buildArchitecture }  = require('../services/analysis/architectureBuilder')
const { buildDiagrams }      = require('../services/analysis/diagramBuilder')

/**
 * POST /api/repository/analyze
 * Body: { url: "https://github.com/owner/repo" }
 *
 * Validates URL, checks repo existence, returns metadata.
 */
async function analyze(req, res, next) {
  try {
    const { url } = req.body
    const { owner, repo } = github.parseGithubUrl(url)
    const metadata = await github.getRepoMetadata(owner, repo)
    res.json({ success: true, data: metadata })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/repository/analyze-full
 * Body: { url: "https://github.com/owner/repo" }
 *
 * Full analysis pipeline:
 *   1. Fetch repository metadata
 *   2. Fetch file tree
 *   3. Fetch content for a representative sample of source files
 *   4. Run analysis engine (scan → AST → React → Express → DepGraph → packages)
 *   5. Return structured AnalysisResult
 */
async function analyzeFull(req, res, next) {
  try {
    const { url } = req.body
    const { owner, repo } = github.parseGithubUrl(url)

    // Step 1 — metadata
    const repoMeta = await github.getRepoMetadata(owner, repo)

    // Step 2 — file tree
    const treeResult = await github.getRepoTree(owner, repo)

    // Step 3 — fetch content for parseable / config files
    const fetchedFiles = await fetchRepresentativeSample(
      owner, repo, treeResult, config.limits.maxFilesToFetch
    )

    // Step 4 — run analysis engine (synchronous, no I/O)
    const analysisResult = analyzeRepository({ repoMeta, treeResult, fetchedFiles })

    res.json({ success: true, data: analysisResult })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/repository/:owner/:repo
 * Returns repository metadata.
 */
async function getRepo(req, res, next) {
  try {
    const { owner, repo } = req.params
    const metadata = await github.getRepoMetadata(owner, repo)
    res.json({ success: true, data: metadata })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/repository/:owner/:repo/tree
 * Query: ?ref=main&path=src
 *
 * Returns the nested file tree.
 */
async function getTree(req, res, next) {
  try {
    const { owner, repo } = req.params
    const { ref } = req.query
    const result = await github.getRepoTree(owner, repo, ref)
    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/repository/:owner/:repo/file
 * Query: ?path=src/index.js&ref=main
 *
 * Returns file content and metadata.
 */
async function getFile(req, res, next) {
  try {
    const { owner, repo } = req.params
    const { path, ref } = req.query
    const result = await github.getFileContent(owner, repo, path, ref)
    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

// ─── File fetching helper ─────────────────────────────────────────────────────

/**
 * Flatten a nested tree and fetch content for the most useful files.
 *
 * Priority order:
 *   1. package.json (root-level only)
 *   2. requirements.txt
 *   3. Parseable source files (js, jsx, ts, tsx) — smallest files first
 *      so we fit as many files as possible within the limit
 *
 * @param {string} owner
 * @param {string} repo
 * @param {{tree: Array, branch: string}} treeResult
 * @param {number} limit
 * @returns {Promise<Array<{id, content, language}>>}
 */
async function fetchRepresentativeSample(owner, repo, treeResult, limit) {
  const PARSEABLE = new Set(['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs'])
  const CONFIG    = new Set(['package.json', 'requirements.txt'])

  // Flatten tree
  const flat = []
  function flatten(nodes) {
    for (const n of nodes) {
      flat.push(n)
      if (n.children) flatten(n.children)
    }
  }
  flatten(treeResult.tree)

  const fileNodes = flat.filter((n) => n.type === 'file')

  // Priority 1 — config files
  const configNodes = fileNodes.filter((n) => CONFIG.has(n.name.toLowerCase()))
  // Priority 2 — parseable source files, sorted by size ascending (smallest first)
  const sourceNodes = fileNodes
    .filter((n) => PARSEABLE.has((n.ext || '').toLowerCase()))
    .sort((a, b) => {
      const sizeA = parseRawSize(a.size)
      const sizeB = parseRawSize(b.size)
      return sizeA - sizeB
    })

  const toFetch = [...configNodes]
  for (const n of sourceNodes) {
    if (toFetch.length >= limit) break
    if (!toFetch.find((f) => f.id === n.id)) toFetch.push(n)
  }

  // Fetch in parallel with error isolation
  const results = await Promise.allSettled(
    toFetch.map(async (node) => {
      try {
        const data = await github.getFileContent(owner, repo, node.id, treeResult.branch)
        return { id: node.id, path: node.id, content: data.content, language: data.language }
      } catch {
        return null
      }
    })
  )

  return results
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value)
}

function parseRawSize(sizeStr) {
  if (!sizeStr) return 0
  const n    = parseFloat(sizeStr.replace(/[^0-9.]/g, '')) || 0
  const unit = String(sizeStr).toUpperCase()
  if (unit.includes('MB')) return n * 1024 * 1024
  if (unit.includes('KB')) return n * 1024
  return n
}

/**
 * POST /api/repository/architecture
 * Body: { url: "https://github.com/owner/repo" }
 *
 * Runs the full analysis pipeline and then derives a structured
 * ArchitectureJSON from the AnalysisResult. Returns both.
 */
async function getArchitecture(req, res, next) {
  try {
    const { url } = req.body
    const { owner, repo } = github.parseGithubUrl(url)

    const repoMeta   = await github.getRepoMetadata(owner, repo)
    const treeResult = await github.getRepoTree(owner, repo)
    const fetchedFiles = await fetchRepresentativeSample(
      owner, repo, treeResult, config.limits.maxFilesToFetch
    )

    const analysisResult   = analyzeRepository({ repoMeta, treeResult, fetchedFiles })
    const architectureJSON = buildArchitecture(analysisResult)
    const diagrams         = buildDiagrams(architectureJSON)

    res.json({ success: true, data: { analysis: analysisResult, architecture: architectureJSON, diagrams } })
  } catch (err) {
    next(err)
  }
}

module.exports = { analyze, analyzeFull, getArchitecture, getRepo, getTree, getFile }
