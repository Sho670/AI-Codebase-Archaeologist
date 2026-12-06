const { z } = require('zod')

// ── GitHub URL ─────────────────────────────────────────────────────────────
const githubUrlSchema = z
  .string()
  .min(1, 'URL is required')
  .refine((val) => {
    try {
      const u = new URL(val.trim())
      const parts = u.pathname.split('/').filter(Boolean)
      return (
        (u.hostname === 'github.com' || u.hostname === 'www.github.com') &&
        parts.length >= 2
      )
    } catch {
      return false
    }
  }, 'Must be a valid public GitHub repository URL (https://github.com/owner/repo)')

// ── Analyze body ──────────────────────────────────────────────────────────
const analyzeBodySchema = z.object({
  url: githubUrlSchema,
})

// ── Owner / repo params ──────────────────────────────────────────────────
const repoParamsSchema = z.object({
  owner: z.string().min(1).max(100).regex(/^[a-zA-Z0-9._-]+$/),
  repo:  z.string().min(1).max(100).regex(/^[a-zA-Z0-9._-]+$/),
})

// ── File query ────────────────────────────────────────────────────────────
const fileQuerySchema = z.object({
  path: z.string().min(1, 'File path is required'),
  ref:  z.string().optional(),
})

// ── Tree query ────────────────────────────────────────────────────────────
const treeQuerySchema = z.object({
  ref:  z.string().optional(),
  path: z.string().optional(),
})

/**
 * Returns Express middleware that validates req[source] against schema.
 * On failure, responds 400 with structured errors.
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      const issues = result.error.issues ?? result.error.errors ?? []
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      })
    }
    req[source] = result.data
    next()
  }
}

module.exports = {
  githubUrlSchema,
  analyzeBodySchema,
  repoParamsSchema,
  fileQuerySchema,
  treeQuerySchema,
  validate,
}
