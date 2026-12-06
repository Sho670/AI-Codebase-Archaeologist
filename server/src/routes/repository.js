const router  = require('express').Router()
const ctrl    = require('../controllers/repositoryController')
const { validate, analyzeBodySchema, repoParamsSchema, fileQuerySchema, treeQuerySchema } = require('../validators/repository')

// POST /api/repository/analyze
// Quick metadata fetch (existing, fast)
router.post(
  '/analyze',
  validate(analyzeBodySchema, 'body'),
  ctrl.analyze
)

// POST /api/repository/analyze-full
// Full analysis pipeline: metadata + tree + AST + React + Express + DepGraph + packages
router.post(
  '/analyze-full',
  validate(analyzeBodySchema, 'body'),
  ctrl.analyzeFull
)

// POST /api/repository/architecture
// Full analysis + architecture JSON derivation
router.post(
  '/architecture',
  validate(analyzeBodySchema, 'body'),
  ctrl.getArchitecture
)

// GET /api/repository/:owner/:repo
router.get(
  '/:owner/:repo',
  validate(repoParamsSchema, 'params'),
  ctrl.getRepo
)

// GET /api/repository/:owner/:repo/tree
router.get(
  '/:owner/:repo/tree',
  validate(repoParamsSchema, 'params'),
  validate(treeQuerySchema, 'query'),
  ctrl.getTree
)

// GET /api/repository/:owner/:repo/file
router.get(
  '/:owner/:repo/file',
  validate(repoParamsSchema, 'params'),
  validate(fileQuerySchema, 'query'),
  ctrl.getFile
)

module.exports = router
