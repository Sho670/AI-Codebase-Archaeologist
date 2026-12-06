/**
 * expressAnalyzer.js
 *
 * Detects Express route declarations, HTTP methods, route paths, controllers,
 * middleware references, and service/model module references from ParsedFile
 * records produced by astParser.
 *
 * Detection strategy (static analysis only):
 *
 * Routes: calls matching app.<method>(), router.<method>(), or Router().<method>()
 *   where method ∈ { get, post, put, patch, delete, del, options, head, all, use }
 *
 * Controllers: files in paths matching /controllers?/ whose exports are
 *   functions or objects of functions.
 *
 * Services: files in paths matching /services?/ .
 *
 * Middleware: functions referenced via app.use() / router.use() calls.
 *
 * No code is executed. Uncertain items are marked with `resolved: false`.
 */

'use strict'

const parser   = require('@babel/parser')
const traverse = require('@babel/traverse').default
const t        = require('@babel/types')

// ─── Constants ────────────────────────────────────────────────────────────────

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'del', 'options', 'head', 'all'])
const ROUTER_VARS  = new Set(['app', 'router', 'Router'])

// Patterns that indicate a file is a controller / service / model
const CONTROLLER_RE = /\/controllers?\//i
const SERVICE_RE    = /\/services?\//i
const MODEL_RE      = /\/models?\//i
const ROUTE_RE      = /\/routes?\//i
const MIDDLEWARE_RE = /\/middlewares?\//i

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStringValue(node) {
  if (!node) return null
  if (t.isStringLiteral(node))      return node.value
  if (t.isTemplateLiteral(node) && node.quasis.length === 1) {
    return node.quasis[0].value.cooked || node.quasis[0].value.raw
  }
  return null   // dynamic — cannot statically resolve
}

function loc(node) {
  if (!node?.loc) return null
  return { line: node.loc.start.line, col: node.loc.start.column }
}

// ─── Route extractor ──────────────────────────────────────────────────────────

/**
 * Walk a single file's AST for Express route / middleware calls.
 */
function extractRoutes(filePath, code) {
  const routes     = []
  const middleware = []

  let ast
  try {
    ast = parser.parse(code, {
      sourceType:          'unambiguous',
      allowReturnOutsideFunction: true,
      errorRecovery:       true,
      plugins: [
        'jsx', 'dynamicImport', 'classProperties',
        'optionalChaining', 'nullishCoalescingOperator',
        'objectRestSpread',
        // Not adding typescript here — this is for pure-JS backend files
        // TSX / TS files will also work because we set errorRecovery: true
        // and typescript plugin is conditionally applied
        ...(filePath.endsWith('.ts') || filePath.endsWith('.tsx')
          ? [['typescript', { dts: false }]]
          : []),
      ],
    })
  } catch {
    return { routes, middleware }
  }

  try {
    traverse(ast, {
      CallExpression({ node }) {
        const callee = node.callee

        // Pattern: <obj>.<method>(path, ...handlers)
        if (!t.isMemberExpression(callee)) return

        const obj    = callee.object
        const method = callee.property

        const methodName = t.isIdentifier(method) ? method.name.toLowerCase() : null
        if (!methodName) return

        // ── app.use() / router.use() → middleware ──────────────────────────
        if (methodName === 'use') {
          const args = node.arguments
          if (!args.length) return

          // router.use('/path', handler)  or  app.use(handler)
          const pathArg = getStringValue(args[0])
          const handlerArgs = pathArg ? args.slice(1) : args

          middleware.push({
            file:        filePath,
            mountPath:   pathArg || null,
            handlers:    handlerArgs.map((a) => extractHandlerRef(a)).filter(Boolean),
            loc:         loc(node),
          })
          return
        }

        // ── app.get/post/etc.(path, handler) ──────────────────────────────
        if (!HTTP_METHODS.has(methodName)) return
        if (node.arguments.length < 1) return

        const pathArg    = getStringValue(node.arguments[0])
        const handlerArgs = node.arguments.slice(1)

        routes.push({
          file:        filePath,
          method:      methodName.toUpperCase() === 'DEL' ? 'DELETE' : methodName.toUpperCase(),
          path:        pathArg,              // null if dynamic
          pathResolved: pathArg !== null,
          handlers:    handlerArgs.map((a) => extractHandlerRef(a)).filter(Boolean),
          loc:         loc(node),
        })
      },
    })
  } catch {
    // ignore traverse errors
  }

  return { routes, middleware }
}

/**
 * Extract a string identifier or property path from a handler node.
 * Returns a string like "ctrl.getUsers" or "authenticate", or null.
 */
function extractHandlerRef(node) {
  if (t.isIdentifier(node))       return node.name
  if (t.isMemberExpression(node)) {
    const obj  = node.object?.name  || null
    const prop = node.property?.name || null
    return (obj && prop) ? `${obj}.${prop}` : null
  }
  if (t.isArrowFunctionExpression(node) || t.isFunctionExpression(node)) {
    return '<inline>'
  }
  return null
}

// ─── File role classifier ─────────────────────────────────────────────────────

function classifyBackendFile(filePath) {
  if (CONTROLLER_RE.test(filePath)) return 'controller'
  if (SERVICE_RE.test(filePath))    return 'service'
  if (MODEL_RE.test(filePath))      return 'model'
  if (ROUTE_RE.test(filePath))      return 'route'
  if (MIDDLEWARE_RE.test(filePath)) return 'middleware'
  return 'other'
}

// ─── Main analyzer ────────────────────────────────────────────────────────────

/**
 * @param {Array<{path:string, content:string}>} files  — raw backend source files
 * @returns {ExpressAnalysisResult}
 */
function analyzeExpress(files) {
  const allRoutes     = []
  const allMiddleware = []
  const controllers   = []
  const services      = []
  const models        = []
  const routeFiles    = []

  for (const { path, content } of files) {
    const role = classifyBackendFile(path)

    if (role === 'controller') controllers.push({ path, role })
    if (role === 'service')    services.push({ path, role })
    if (role === 'model')      models.push({ path, role })
    if (role === 'route')      routeFiles.push({ path, role })

    // Extract routes from route files and any JS file (app, server, index)
    const baseLower = path.split('/').pop().toLowerCase()
    const isAppFile = ['app.js', 'app.ts', 'server.js', 'server.ts', 'index.js', 'index.ts'].includes(baseLower)

    if (role === 'route' || isAppFile) {
      const { routes, middleware } = extractRoutes(path, content)
      allRoutes.push(...routes)
      allMiddleware.push(...middleware)
    }
  }

  // ── Deduplicate routes by method+path ────────────────────────────────────
  const seen = new Set()
  const uniqueRoutes = []
  for (const r of allRoutes) {
    const key = `${r.method}:${r.path || '?'}`
    if (!seen.has(key)) {
      seen.add(key)
      uniqueRoutes.push(r)
    }
  }

  // ── Route summary (paths that appear dynamic get flagged) ─────────────────
  const routeSummary = uniqueRoutes.map((r) => ({
    method:          r.method,
    path:            r.path || '(dynamic)',
    pathResolved:    r.pathResolved,
    file:            r.file,
    handlerCount:    r.handlers.length,
    handlers:        r.handlers,
    loc:             r.loc,
  }))

  return {
    totalRoutes:     uniqueRoutes.length,
    routes:          routeSummary,
    middleware:      allMiddleware,
    controllers,
    services,
    models,
    routeFiles,
  }
}

module.exports = { analyzeExpress, extractRoutes, classifyBackendFile }
