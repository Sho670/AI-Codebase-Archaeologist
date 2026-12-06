const { Octokit } = require('@octokit/rest')
const config = require('../config')

// Singleton — reused across requests
const octokit = new Octokit({
  auth: config.github.token || undefined,
  userAgent: 'ai-codebase-archeologist/1.0',
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Extract { owner, repo } from a GitHub URL.
 * Throws a 400-style error on invalid input.
 */
function parseGithubUrl(url) {
  try {
    const u = new URL(url.trim())
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts.length < 2) throw new Error('invalid')
    return { owner: parts[0], repo: parts[1].replace(/\.git$/, '') }
  } catch {
    const err = new Error('Invalid GitHub repository URL')
    err.status = 400
    throw err
  }
}

/**
 * Map GitHub language string to a hex color (best-effort).
 */
const LANG_COLORS = {
  JavaScript: '#F7DF1E', TypeScript: '#3178C6', Python: '#3B82F6',
  Java: '#B07219', 'C++': '#F34B7D', C: '#555555', 'C#': '#178600',
  Ruby: '#CC342D', Go: '#00ADD8', Rust: '#DEA584', PHP: '#4F5D95',
  Swift: '#FA7343', Kotlin: '#A97BFF', Dart: '#00B4AB', Shell: '#89E051',
  HTML: '#E34C26', CSS: '#563D7C', SCSS: '#C6538C', Vue: '#41B883',
  Svelte: '#FF3E00', Dockerfile: '#384D54', Makefile: '#427819',
}

function langColor(lang) {
  return LANG_COLORS[lang] || '#64748B'
}

/**
 * Convert a GitHub file-size number to a human-readable string.
 */
function humanSize(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

/**
 * Get file extension from path.
 */
function extOf(path) {
  const dot = path.lastIndexOf('.')
  const slash = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  if (dot > slash && dot !== -1) return path.slice(dot + 1).toLowerCase()
  return ''
}

// ─── Service functions ────────────────────────────────────────────────────────

/**
 * Fetch repository metadata.
 * Throws if repo is not found, private, or inaccessible.
 */
async function getRepoMetadata(owner, repo) {
  const { data } = await octokit.repos.get({ owner, repo })

  if (data.private) {
    const err = new Error('Repository is private — only public repositories are supported.')
    err.status = 403
    throw err
  }

  const languages = await getLanguages(owner, repo)

  return {
    id:            data.id,
    name:          data.name,
    fullName:      data.full_name,
    owner:         data.owner.login,
    ownerAvatar:   data.owner.avatar_url,
    description:   data.description || '',
    url:           data.html_url,
    defaultBranch: data.default_branch,
    language:      data.language,
    langColor:     langColor(data.language),
    languages,
    stars:         data.stargazers_count,
    forks:         data.forks_count,
    openIssues:    data.open_issues_count,
    size:          data.size, // in KB
    createdAt:     data.created_at,
    updatedAt:     data.updated_at,
    pushedAt:      data.pushed_at,
    topics:        data.topics || [],
    license:       data.license?.spdx_id || null,
    isPrivate:     data.private,
    isFork:        data.fork,
    hasIssues:     data.has_issues,
    hasWiki:       data.has_wiki,
  }
}

/**
 * Fetch language breakdown for a repository.
 */
async function getLanguages(owner, repo) {
  try {
    const { data } = await octokit.repos.listLanguages({ owner, repo })
    const total = Object.values(data).reduce((s, v) => s + v, 0)
    return Object.entries(data).map(([lang, bytes]) => ({
      lang,
      bytes,
      pct: total ? Math.round((bytes / total) * 100) : 0,
      color: langColor(lang),
    }))
  } catch {
    return []
  }
}

/**
 * Fetch repository file tree (recursive git tree).
 * Returns a nested node structure compatible with the FileTree component.
 *
 * Limits: MAX_FILES files total, MAX_TREE_DEPTH folder depth.
 */
async function getRepoTree(owner, repo, ref) {
  // Resolve branch/ref
  const branch = ref || (await octokit.repos.get({ owner, repo })).data.default_branch

  const { data } = await octokit.git.getTree({
    owner, repo,
    tree_sha: branch,
    recursive: '1',
  })

  if (data.truncated) {
    console.warn(`[github] Tree truncated for ${owner}/${repo}`)
  }

  const { maxFiles, maxTreeDepth } = config.limits

  // Filter to blobs (files) only, apply limits
  const allItems = data.tree.filter((item) => item.type === 'blob' || item.type === 'tree')

  // Build nested structure
  const root = []
  const map = {}  // path → node

  // Sort so parents come before children
  const sorted = [...allItems].sort((a, b) => a.path.localeCompare(b.path))

  let fileCount = 0

  for (const item of sorted) {
    const parts = item.path.split('/')
    if (parts.length > maxTreeDepth) continue

    if (item.type === 'blob') {
      if (fileCount >= maxFiles) continue
      fileCount++

      const fileNode = {
        id:   item.path,
        name: parts[parts.length - 1],
        type: 'file',
        ext:  extOf(item.path),
        size: humanSize(item.size || 0),
        sha:  item.sha,
      }

      if (parts.length === 1) {
        root.push(fileNode)
      } else {
        const parentPath = parts.slice(0, -1).join('/')
        const parent = map[parentPath]
        if (parent) parent.children.push(fileNode)
      }
    } else if (item.type === 'tree') {
      const folderNode = {
        id:       item.path,
        name:     parts[parts.length - 1],
        type:     'folder',
        children: [],
      }
      map[item.path] = folderNode

      if (parts.length === 1) {
        root.push(folderNode)
      } else {
        const parentPath = parts.slice(0, -1).join('/')
        const parent = map[parentPath]
        if (parent) parent.children.push(folderNode)
      }
    }
  }

  return { tree: root, totalFiles: fileCount, truncated: data.truncated, branch }
}

/**
 * Fetch a single file's content.
 * Returns decoded text and metadata.
 */
async function getFileContent(owner, repo, filePath, ref) {
  const params = { owner, repo, path: filePath }
  if (ref) params.ref = ref

  const { data } = await octokit.repos.getContent(params)

  if (data.type !== 'file') {
    const err = new Error('Path points to a directory, not a file.')
    err.status = 400
    throw err
  }

  if (data.size > config.limits.maxFileSizeBytes) {
    const err = new Error(
      `File too large (${humanSize(data.size)}). Maximum is ${humanSize(config.limits.maxFileSizeBytes)}.`
    )
    err.status = 413
    throw err
  }

  const content = Buffer.from(data.content, 'base64').toString('utf-8')

  return {
    path:     data.path,
    name:     data.name,
    ext:      extOf(data.path),
    size:     humanSize(data.size),
    sizeRaw:  data.size,
    sha:      data.sha,
    language: detectLanguage(data.name),
    content,
    lines:    content.split('\n').length,
    url:      data.html_url,
  }
}

/**
 * Map filename to language label for the code viewer.
 */
const EXT_LANG = {
  js: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'tsx',
  py: 'python', rb: 'ruby', go: 'go', rs: 'rust', java: 'java',
  c: 'c', cpp: 'cpp', cs: 'csharp', php: 'php', swift: 'swift',
  kt: 'kotlin', dart: 'dart', sh: 'bash', yml: 'yaml', yaml: 'yaml',
  json: 'json', md: 'markdown', html: 'html', css: 'css', scss: 'scss',
  vue: 'vue', svelte: 'svelte', toml: 'toml', xml: 'xml', sql: 'sql',
}

function detectLanguage(filename) {
  const ext = extOf(filename)
  return EXT_LANG[ext] || 'text'
}

module.exports = { parseGithubUrl, getRepoMetadata, getRepoTree, getFileContent, getLanguages }
