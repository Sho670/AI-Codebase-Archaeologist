/**
 * Centralised error handler — must be registered last in Express.
 */
function errorHandler(err, req, res, next) {
  // GitHub API rate-limit
  if (err.status === 403 && err.message?.includes('rate limit')) {
    return res.status(429).json({
      success: false,
      error: 'GitHub API rate limit exceeded. Please try again later.',
    })
  }

  // GitHub not-found / private repo
  if (err.status === 404) {
    return res.status(404).json({
      success: false,
      error: err.message || 'Repository not found or is private.',
    })
  }

  // Octokit HTTP errors carry status
  if (err.status) {
    return res.status(err.status).json({
      success: false,
      error: err.message || 'GitHub API error',
    })
  }

  console.error('[error]', err)
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  })
}

/**
 * 404 handler for unmatched routes.
 */
function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route ${req.path} not found` })
}

module.exports = { errorHandler, notFound }
