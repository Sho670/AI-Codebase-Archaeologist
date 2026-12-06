import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 60_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Repository endpoints ──────────────────────────────────────────────────────

/**
 * POST /api/repository/analyze
 * Validate URL, fetch metadata, return repo info (fast).
 */
export async function analyzeRepo(url) {
  const { data } = await api.post('/repository/analyze', { url })
  return data.data
}

/**
 * POST /api/repository/analyze-full
 * Full analysis pipeline: metadata + AST + React + Express routes + dependency graph.
 * Returns a structured AnalysisResult JSON.
 */
export async function analyzeRepoFull(url) {
  const { data } = await api.post('/repository/analyze-full', { url })
  return data.data
}

/**
 * POST /api/repository/architecture
 * Full analysis + architecture JSON + Mermaid diagrams.
 * Returns { analysis, architecture, diagrams }
 */
export async function getRepoArchitecture(url) {
  const { data } = await api.post('/repository/architecture', { url })
  return data.data
}

/**
 * GET /api/repository/:owner/:repo
 */
export async function getRepo(owner, repo) {
  const { data } = await api.get(`/repository/${owner}/${repo}`)
  return data.data
}

/**
 * GET /api/repository/:owner/:repo/tree
 * Returns the nested file tree.
 */
export async function getRepoTree(owner, repo, ref) {
  const params = ref ? { ref } : {}
  const { data } = await api.get(`/repository/${owner}/${repo}/tree`, { params })
  return data.data
}

/**
 * GET /api/repository/:owner/:repo/file?path=...&ref=...
 * Returns file content and metadata.
 */
export async function getFileContent(owner, repo, filePath, ref) {
  const params = { path: filePath }
  if (ref) params.ref = ref
  const { data } = await api.get(`/repository/${owner}/${repo}/file`, { params })
  return data.data
}

export default api
