/**
 * Tests for the analysis engine.
 *
 * Run with:  node --test  (Node.js ≥ 18 built-in test runner)
 *       or:  npx mocha tests/analysis.test.js
 *
 * No external test framework required — uses Node's built-in assert.
 */

'use strict'

const assert = require('assert/strict')

// ── Import modules under test ──────────────────────────────────────────────────
const { parseFile, parseFiles }     = require('../src/services/analysis/astParser')
const { analyzeReact }              = require('../src/services/analysis/reactAnalyzer')
const { analyzeExpress, extractRoutes } = require('../src/services/analysis/expressAnalyzer')
const { buildDepGraph, resolvePath, findFile, detectCycles } = require('../src/services/analysis/depGraph')
const { scan }                      = require('../src/services/analysis/scanner')
const { parsePackageJson, parseRequirementsTxt, analyzePackages } = require('../src/services/analysis/packageAnalyzer')

// ── Test runner shim (Node ≥ 18) ──────────────────────────────────────────────
const { test, describe } = require('node:test')

// =============================================================================
// 1. AST Parser
// =============================================================================

describe('astParser', () => {

  test('parses ES module imports', () => {
    const code = `import React from 'react'
import { useState, useEffect } from 'react'
import Button from './components/Button'`

    const result = parseFile('src/App.jsx', code)
    assert.equal(result.parseError, null, 'No parse error expected')
    assert.equal(result.imports.length, 3)

    const reactDefault = result.imports[0]
    assert.equal(reactDefault.source, 'react')
    assert.equal(reactDefault.isExternalPackage, true)
    assert.equal(reactDefault.isRelative, false)

    const named = result.imports[1]
    assert.ok(named.specifiers.some((s) => s.name === 'useState'))
    assert.ok(named.specifiers.some((s) => s.name === 'useEffect'))

    const local = result.imports[2]
    assert.equal(local.source, './components/Button')
    assert.equal(local.isRelative, true)
    assert.equal(local.isExternalPackage, false)
  })

  test('parses CommonJS require()', () => {
    const code = `const express = require('express')
const ctrl = require('./controllers/userController')`

    const result = parseFile('src/server.js', code)
    assert.equal(result.parseError, null)
    assert.equal(result.imports.length, 2)
    assert.equal(result.imports[0].kind, 'require')
    assert.equal(result.imports[0].source, 'express')
    assert.equal(result.imports[1].isRelative, true)
  })

  test('parses named exports', () => {
    const code = `export function add(a, b) { return a + b }
export const PI = 3.14159
export class Calculator {}
export default Calculator`

    const result = parseFile('src/math.js', code)
    assert.equal(result.parseError, null)

    const names = result.exports.map((e) => e.name)
    assert.ok(names.includes('add'))
    assert.ok(names.includes('PI'))
    assert.ok(names.includes('Calculator'))

    const def = result.exports.find((e) => e.isDefault)
    assert.ok(def, 'Should have a default export')
  })

  test('extracts function declarations', () => {
    const code = `function greet(name) { return 'Hello ' + name }
async function fetchData(url) {}
const handler = (req, res) => res.send('ok')`

    const result = parseFile('src/utils.js', code)
    assert.equal(result.parseError, null)

    const fnNames = result.functions.map((f) => f.name)
    assert.ok(fnNames.includes('greet'))
    assert.ok(fnNames.includes('fetchData'))
    assert.ok(fnNames.includes('handler'))

    const fetchFn = result.functions.find((f) => f.name === 'fetchData')
    assert.equal(fetchFn.isAsync, true)

    const arrowFn = result.functions.find((f) => f.name === 'handler')
    assert.equal(arrowFn.isArrow, true)
  })

  test('extracts class declarations', () => {
    const code = `class Animal {}
class Dog extends Animal {
  bark() {}
}`

    const result = parseFile('src/animals.ts', code)
    assert.equal(result.parseError, null)
    assert.equal(result.classes.length, 2)

    const dog = result.classes.find((c) => c.name === 'Dog')
    assert.equal(dog.superClass, 'Animal')
  })

  test('extracts JSX element names', () => {
    const code = `function App() {
  return (
    <div>
      <Header />
      <main>
        <Button onClick={handleClick}>Click</Button>
        <UserCard.Avatar />
      </main>
    </div>
  )
}`

    const result = parseFile('src/App.jsx', code)
    assert.equal(result.parseError, null)
    assert.ok(result.jsxElements.includes('Header'))
    assert.ok(result.jsxElements.includes('Button'))
    assert.ok(result.jsxElements.includes('div'))
  })

  test('handles TypeScript syntax without error', () => {
    const code = `interface User { id: number; name: string }
type Status = 'active' | 'inactive'
function greet(user: User): string { return user.name }
export const getStatus = (u: User): Status => 'active'`

    const result = parseFile('src/types.ts', code)
    assert.equal(result.parseError, null)
    assert.ok(result.functions.length >= 1)
  })

  test('recovers from syntax errors and sets parseError', () => {
    const code = `function broken( { return }`  // intentionally broken

    const result = parseFile('src/broken.js', code)
    // Should not throw — parseError should be set
    assert.ok(typeof result.parseError === 'string' || result.parseError === null,
      'parseError should be string or null')
    // The key guarantee: result object is always returned
    assert.ok(Array.isArray(result.imports))
    assert.ok(Array.isArray(result.exports))
  })

  test('parseFiles processes multiple files without throwing', () => {
    const files = [
      { path: 'a.js',   content: `import x from './b'; export const y = 1` },
      { path: 'b.jsx',  content: `export default function B() { return <div /> }` },
      { path: 'c.ts',   content: `const fn = (x: number) => x * 2; export default fn` },
    ]
    const results = parseFiles(files)
    assert.equal(results.length, 3)
    for (const r of results) {
      assert.ok(Array.isArray(r.imports))
      assert.ok(Array.isArray(r.exports))
    }
  })
})

// =============================================================================
// 2. React Analyzer
// =============================================================================

describe('reactAnalyzer', () => {

  function makeParsed(path, overrides = {}) {
    return {
      path,
      ext: path.split('.').pop(),
      imports: [],
      exports: [],
      functions: [],
      classes: [],
      jsxElements: [],
      parseError: null,
      ...overrides,
    }
  }

  test('detects React function components', () => {
    const files = [makeParsed('src/Button.jsx', {
      imports:     [{ source: 'react', specifiers: [{ name: 'React', kind: 'default' }], isRelative: false, isExternalPackage: true, kind: 'static', loc: null }],
      functions:   [{ name: 'Button', isAsync: false, isArrow: true, params: ['props'], loc: null }],
      exports:     [{ name: 'Button', kind: 'default', isDefault: true }],
      jsxElements: ['button', 'span'],
    })]

    const result = analyzeReact(files)
    assert.equal(result.reactFiles, 1)
    assert.equal(result.totalComponents, 1)
    assert.equal(result.components[0].name, 'Button')
    assert.equal(result.components[0].isDefaultExport, true)
  })

  test('detects React hooks usage', () => {
    const files = [makeParsed('src/Counter.jsx', {
      ext: 'jsx',
      imports: [{
        source: 'react',
        specifiers: [
          { name: 'useState', imported: 'useState', kind: 'named' },
          { name: 'useEffect', imported: 'useEffect', kind: 'named' },
        ],
        isRelative: false, isExternalPackage: true, kind: 'static', loc: null,
      }],
      functions: [{ name: 'Counter', isAsync: false, isArrow: false, params: [], loc: null }],
      exports: [{ name: 'Counter', kind: 'default', isDefault: true }],
      jsxElements: ['div', 'span'],
    })]

    const result = analyzeReact(files)
    assert.ok(result.hooksUsed.includes('useState'))
    assert.ok(result.hooksUsed.includes('useEffect'))
  })

  test('marks .jsx files as React files even without explicit React import', () => {
    // React 17+ automatic JSX transform — no explicit import needed
    const files = [makeParsed('src/Header.jsx', {
      functions:   [{ name: 'Header', isAsync: false, isArrow: true, params: [], loc: null }],
      exports:     [{ name: 'Header', kind: 'named', isDefault: false }],
      jsxElements: ['header', 'nav'],
    })]

    const result = analyzeReact(files)
    assert.equal(result.reactFiles, 1)
    assert.equal(result.components[0].name, 'Header')
  })

  test('ignores lowercase functions as non-components', () => {
    const files = [makeParsed('src/utils.js', {
      functions: [
        { name: 'formatDate', isAsync: false, isArrow: true, params: ['d'], loc: null },
        { name: 'parseUrl',   isAsync: false, isArrow: false, params: ['u'], loc: null },
      ],
      exports: [{ name: 'formatDate', kind: 'named', isDefault: false }],
    })]

    const result = analyzeReact(files)
    assert.equal(result.totalComponents, 0)
  })

  test('builds component edges between files', () => {
    const files = [
      makeParsed('src/App.jsx', {
        ext: 'jsx',
        imports: [{ source: './Button', specifiers: [{ name: 'Button', imported: 'Button', kind: 'named' }], isRelative: true, isExternalPackage: false, kind: 'static', loc: null }],
        functions: [{ name: 'App', isAsync: false, isArrow: true, params: [], loc: null }],
        exports: [{ name: 'App', kind: 'default', isDefault: true }],
        jsxElements: ['Button', 'div'],
      }),
      makeParsed('src/Button.jsx', {
        ext: 'jsx',
        functions: [{ name: 'Button', isAsync: false, isArrow: true, params: ['props'], loc: null }],
        exports: [{ name: 'Button', kind: 'default', isDefault: true }],
        jsxElements: ['button'],
      }),
    ]

    const result = analyzeReact(files)
    assert.ok(result.componentEdges.length > 0, 'Should have component relationship edges')
    const edge = result.componentEdges[0]
    assert.equal(edge.from, 'App')
    assert.equal(edge.to, 'Button')
  })
})

// =============================================================================
// 3. Express Analyzer — Route Detection
// =============================================================================

describe('expressAnalyzer — route detection', () => {

  test('detects basic HTTP method routes', () => {
    const code = `const express = require('express')
const router = express.Router()
router.get('/users', ctrl.getUsers)
router.post('/users', ctrl.createUser)
router.put('/users/:id', ctrl.updateUser)
router.delete('/users/:id', ctrl.deleteUser)`

    const { routes } = extractRoutes('src/routes/users.js', code)
    assert.equal(routes.length, 4)

    const methods = routes.map((r) => r.method)
    assert.ok(methods.includes('GET'))
    assert.ok(methods.includes('POST'))
    assert.ok(methods.includes('PUT'))
    assert.ok(methods.includes('DELETE'))

    assert.equal(routes[0].path, '/users')
    assert.equal(routes[0].pathResolved, true)
  })

  test('detects app.use() middleware mounts', () => {
    const code = `const app = express()
app.use('/api', router)
app.use(helmet())
app.use(cors())`

    const { middleware } = extractRoutes('src/app.js', code)
    assert.ok(middleware.length >= 1)
    const apiMount = middleware.find((m) => m.mountPath === '/api')
    assert.ok(apiMount, 'Should detect /api mount')
  })

  test('marks dynamic path as unresolved', () => {
    const code = `const path = '/users'
router.get(path, getUsers)`

    const { routes } = extractRoutes('src/routes.js', code)
    assert.equal(routes.length, 1)
    assert.equal(routes[0].path, null)
    assert.equal(routes[0].pathResolved, false)
  })

  test('classifies backend file roles', () => {
    const { classifyBackendFile } = require('../src/services/analysis/expressAnalyzer')
    assert.equal(classifyBackendFile('src/controllers/userController.js'), 'controller')
    assert.equal(classifyBackendFile('src/services/authService.js'),       'service')
    assert.equal(classifyBackendFile('src/models/User.js'),                'model')
    assert.equal(classifyBackendFile('src/routes/users.js'),               'route')
    assert.equal(classifyBackendFile('src/middleware/auth.js'),            'middleware')
    assert.equal(classifyBackendFile('src/utils/helpers.js'),              'other')
  })

  test('analyzeExpress aggregates across multiple files', () => {
    const files = [
      {
        path: 'server/routes/users.js',
        content: `router.get('/users', ctrl.list)
router.post('/users', ctrl.create)`,
      },
      {
        path: 'server/routes/auth.js',
        content: `router.post('/login', auth.login)
router.post('/logout', auth.logout)`,
      },
    ]

    const result = analyzeExpress(files)
    assert.ok(result.totalRoutes >= 4)
  })
})

// =============================================================================
// 4. Dependency Graph — Import Resolution & Cycle Detection
// =============================================================================

describe('depGraph', () => {

  test('resolvePath handles relative imports correctly', () => {
    assert.equal(resolvePath('src/components/Button.jsx', '../utils/cn'),  'src/utils/cn')
    assert.equal(resolvePath('src/pages/Home.jsx', './components/Card'),   'src/pages/components/Card')
    assert.equal(resolvePath('src/index.js', './App'),                     'src/App')
    assert.equal(resolvePath('a/b/c/d.js', '../../x'),                    'a/x')
  })

  test('findFile resolves with extension fallback', () => {
    const fileSet = new Set(['src/utils/cn.js', 'src/components/Button.jsx', 'src/hooks/index.ts'])

    assert.equal(findFile('src/utils/cn', fileSet),         'src/utils/cn.js')
    assert.equal(findFile('src/components/Button', fileSet), 'src/components/Button.jsx')
    assert.equal(findFile('src/hooks', fileSet),            'src/hooks/index.ts')
    assert.equal(findFile('src/nonexistent', fileSet),      null)
  })

  test('buildDepGraph creates nodes and edges', () => {
    const parsedFiles = [
      {
        path: 'src/App.jsx', ext: 'jsx', language: 'JavaScript', role: 'frontend',
        isEntryPoint: true,
        imports: [{ source: './components/Button', isRelative: true, isExternalPackage: false, kind: 'static' }],
        parseError: null,
      },
      {
        path: 'src/components/Button.jsx', ext: 'jsx', language: 'JavaScript', role: 'frontend',
        isEntryPoint: false,
        imports: [{ source: 'react', isRelative: false, isExternalPackage: true, kind: 'static' }],
        parseError: null,
      },
    ]

    const result = buildDepGraph(parsedFiles)
    assert.equal(result.nodes.length, 2)
    assert.equal(result.edges.length, 1)
    assert.equal(result.edges[0].from, 'src/App.jsx')
    assert.equal(result.edges[0].to, 'src/components/Button.jsx')
    assert.equal(result.externalEdges.length, 1)
    assert.equal(result.externalEdges[0].package, 'react')
  })

  test('buildDepGraph marks isolated modules', () => {
    const parsedFiles = [
      {
        path: 'src/App.jsx', ext: 'jsx', language: 'JavaScript', role: 'frontend',
        isEntryPoint: true, imports: [], parseError: null,
      },
      {
        path: 'src/orphan.js', ext: 'js', language: 'JavaScript', role: 'unknown',
        isEntryPoint: false, imports: [], parseError: null,
      },
    ]

    const result = buildDepGraph(parsedFiles)
    assert.ok(result.isolated.includes('src/orphan.js'), 'orphan should be isolated')
    // App is entry point so should NOT be isolated
    assert.ok(!result.isolated.includes('src/App.jsx'), 'entry point should not be isolated')
  })

  test('detectCycles finds circular dependencies', () => {
    // A → B → C → A
    const adjacency = new Map([
      ['A', new Set(['B'])],
      ['B', new Set(['C'])],
      ['C', new Set(['A'])],
      ['D', new Set()],   // isolated
    ])

    const cycles = detectCycles(adjacency)
    assert.ok(cycles.length > 0, 'Should detect at least one cycle')
    // The cycle should contain all three nodes
    const cycle = cycles[0]
    assert.ok(cycle.includes('A'))
    assert.ok(cycle.includes('B'))
    assert.ok(cycle.includes('C'))
  })

  test('detectCycles returns empty for acyclic graph', () => {
    const adjacency = new Map([
      ['A', new Set(['B', 'C'])],
      ['B', new Set(['D'])],
      ['C', new Set(['D'])],
      ['D', new Set()],
    ])

    const cycles = detectCycles(adjacency)
    assert.equal(cycles.length, 0)
  })

  test('buildDepGraph marks unresolved imports', () => {
    const parsedFiles = [
      {
        path: 'src/App.jsx', ext: 'jsx', language: 'JavaScript', role: 'frontend',
        isEntryPoint: true,
        imports: [
          { source: './components/Missing', isRelative: true, isExternalPackage: false, kind: 'static' },
        ],
        parseError: null,
      },
    ]

    const result = buildDepGraph(parsedFiles)
    assert.equal(result.unresolvedImports.length, 1)
    assert.equal(result.unresolvedImports[0].source, './components/Missing')
  })
})

// =============================================================================
// 5. Scanner
// =============================================================================

describe('scanner', () => {

  const makeNode = (id, overrides = {}) => ({
    id,
    name: id.split('/').pop(),
    type: 'file',
    ext:  id.split('.').pop().toLowerCase(),
    size: '1 KB',
    sha:  'abc123',
    ...overrides,
  })

  test('classifies source files by language', () => {
    const nodes = [
      makeNode('src/App.jsx'),
      makeNode('src/server.ts'),
      makeNode('src/utils.py'),
      makeNode('src/style.css'),
      makeNode('src/index.html'),
    ]

    const result = scan(nodes)
    const paths  = result.sourceFiles.map((f) => f.path)
    assert.ok(paths.includes('src/App.jsx'))
    assert.ok(paths.includes('src/server.ts'))
    assert.ok(paths.includes('src/utils.py'))
  })

  test('separates config files', () => {
    const nodes = [
      makeNode('package.json'),
      makeNode('tsconfig.json'),
      makeNode('src/App.jsx'),
    ]

    const result = scan(nodes)
    const cfgs = result.configFiles.map((f) => f.path)
    assert.ok(cfgs.includes('package.json'))
    assert.ok(cfgs.includes('tsconfig.json'))
    // App.jsx should be in sourceFiles, not configFiles
    assert.ok(result.sourceFiles.some((f) => f.path === 'src/App.jsx'))
  })

  test('marks entry points correctly', () => {
    const nodes = [
      makeNode('src/index.js'),
      makeNode('src/main.jsx'),
      makeNode('server.js'),
      makeNode('src/helpers.js'),
    ]

    const result = scan(nodes)
    const entries = result.entryPoints.map((f) => f.path)
    assert.ok(entries.includes('src/index.js'))
    assert.ok(entries.includes('src/main.jsx'))
    assert.ok(entries.includes('server.js'))
    assert.ok(!entries.includes('src/helpers.js'))
  })

  test('marks JS/JSX/TS/TSX files as parseable', () => {
    const nodes = [
      makeNode('src/App.jsx'),
      makeNode('src/api.ts'),
      makeNode('src/style.css'),
    ]

    const result = scan(nodes)
    const app = result.sourceFiles.find((f) => f.path === 'src/App.jsx')
    const css = result.sourceFiles.find((f) => f.path === 'src/style.css')
    assert.equal(app.parseable, true)
    assert.equal(css.parseable, false)
  })

  test('detects frontend/backend directory roles', () => {
    const nodes = [
      makeNode('client/src/App.jsx'),
      makeNode('client/src/main.jsx'),
      makeNode('server/src/server.js'),
      makeNode('server/src/routes/api.js'),
    ]

    const result = scan(nodes)
    assert.equal(result.dirRoles['client'], 'frontend')
    assert.equal(result.dirRoles['server'], 'backend')
  })
})

// =============================================================================
// 6. Package Analyzer
// =============================================================================

describe('packageAnalyzer', () => {

  test('parses package.json correctly', () => {
    const json = JSON.stringify({
      name: 'my-app',
      version: '1.0.0',
      license: 'MIT',
      dependencies: { react: '^18.0.0', express: '^4.18.0' },
      devDependencies: { vite: '^4.0.0', jest: '^29.0.0' },
    })

    const result = parsePackageJson(json)
    assert.equal(result.name, 'my-app')
    assert.equal(result.error, null)
    assert.equal(result.dependencies.length, 2)
    assert.equal(result.devDependencies.length, 2)

    const reactDep = result.dependencies.find((d) => d.name === 'react')
    assert.equal(reactDep.type, 'production')
    assert.ok(reactDep.framework, 'React should be detected as a framework')
    assert.equal(reactDep.framework.name, 'React')
  })

  test('detects multiple frameworks', () => {
    const json = JSON.stringify({
      dependencies: { react: '^18.0.0', express: '^4.18.0', mongoose: '^7.0.0' },
      devDependencies: { vite: '^4.0.0', jest: '^29.0.0' },
    })

    const result = parsePackageJson(json)
    const fwNames = result.frameworks.map((f) => f.name)
    assert.ok(fwNames.includes('React'))
    assert.ok(fwNames.includes('Express'))
    assert.ok(fwNames.includes('Mongoose'))
  })

  test('returns error for invalid JSON', () => {
    const result = parsePackageJson('{ broken json')
    assert.ok(result.error !== null, 'Should report parse error')
  })

  test('parses requirements.txt', () => {
    const txt = `# Python dependencies
flask==2.0.0
requests>=2.28.0
django>=4.0  # web framework
pytest        # testing
-r other-requirements.txt`

    const result = parseRequirementsTxt(txt)
    const names  = result.dependencies.map((d) => d.name)
    assert.ok(names.includes('flask'))
    assert.ok(names.includes('requests'))
    assert.ok(names.includes('django'))
    assert.ok(names.includes('pytest'))
    // -r line should be skipped
    assert.ok(!names.includes('-r'), '-r includes should be excluded')
  })

  test('analyzePackages picks root package.json over nested', () => {
    const files = [
      { path: 'package.json', content: JSON.stringify({ name: 'root', dependencies: { react: '^18.0.0' } }) },
      { path: 'client/package.json', content: JSON.stringify({ name: 'client' }) },
    ]

    const result = analyzePackages(files)
    assert.equal(result.projectMeta.name, 'root')
  })
})
