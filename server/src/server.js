const express      = require('express')
const cors         = require('cors')
const helmet       = require('helmet')
const config       = require('./config')
const limiter      = require('./middleware/rateLimiter')
const { errorHandler, notFound } = require('./middleware/errorHandler')
const repositoryRouter = require('./routes/repository')

const app = express()


// Trust Vercel's proxy so IP/protocol detection works cleanly
app.set('trust proxy', 1)

// ── Security & parsing ────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false }))

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'ai-codebase-archeologist-api',
    status: 'running',
  })
})

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ai-codebase-archeologist backend is running',
  })
})

// ── Rate limiting (all API routes) ────────────────────────────────────────────
app.use('/api', limiter)

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ai-codebase-archeologist-api',
    timestamp: new Date().toISOString(),
    github_token: config.github.token ? 'configured' : 'not configured (unauthenticated)',
  })
})

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/repository', repositoryRouter)

// ── 404 & error handlers ──────────────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start ─────────────────────────────────────────────────────────────────────
if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  app.listen(config.port, () => {
    console.log(`\n🚀  Server running on http://localhost:${config.port}`)
    console.log(`    ENV: ${config.nodeEnv}`)
    console.log(`    CORS origin: ${config.cors.origin}`)
    console.log(`    GitHub token: ${config.github.token ? '✓ configured' : '✗ not set (rate-limited to 60 req/hr)'}`)
    console.log(`    File limit: ${config.limits.maxFiles} files, ${config.limits.maxFileSizeBytes / 1024} KB max\n`)
  })
}

module.exports = app
