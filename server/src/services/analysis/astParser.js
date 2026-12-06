/**
 * astParser.js
 *
 * Babel-based AST parser for JavaScript, JSX, TypeScript, and TSX files.
 *
 * Given a file path and its source code string, produces a structured
 * ParsedFile record containing:
 *   - imports (source, specifiers, kind, isRelative, isExternalPackage)
 *   - exports (name, kind, isDefault)
 *   - functions (name, isAsync, isArrow, params, loc)
 *   - classes (name, superClass, loc)
 *   - variables (name, kind, loc)
 *   - rawJsxElements (tag names found in JSX)
 *
 * Errors during parsing are caught and returned in the `parseError` field;
 * the analysis continues on remaining files.
 *
 * No code is executed — only AST traversal.
 */

'use strict'

const parser   = require('@babel/parser')
const traverse = require('@babel/traverse').default
const t        = require('@babel/types')

// ─── Babel parser config ──────────────────────────────────────────────────────

const BASE_PLUGINS = [
  'jsx',
  'importAttributes',       // Babel 8 name (replaces removed importAssertions)
  'exportDefaultFrom',
  'dynamicImport',
  'classProperties',
  'classPrivateProperties',
  'classPrivateMethods',
  'classStaticBlock',
  'optionalChaining',
  'nullishCoalescingOperator',
  'logicalAssignment',
  'numericSeparator',
  'objectRestSpread',
  'optionalCatchBinding',
  'asyncGenerators',
  ['decorators', { decoratorsBeforeExport: true }],
  'doExpressions',
]

function getPlugins(ext) {
  if (ext === 'ts' || ext === 'tsx') {
    return [...BASE_PLUGINS, ['typescript', { dts: false }]]
  }
  return BASE_PLUGINS
}

function parseSource(code, ext) {
  return parser.parse(code, {
    sourceType:          'unambiguous',
    allowImportExportEverywhere: true,
    allowReturnOutsideFunction:  true,
    allowSuperOutsideMethod:     true,
    allowUndeclaredExports:      true,
    errorRecovery:               true,   // continue past syntax errors
    plugins:                     getPlugins(ext),
  })
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isRelativeImport(src) {
  return src.startsWith('.') || src.startsWith('/')
}

function extractName(node) {
  if (!node) return null
  if (t.isIdentifier(node))  return node.name
  if (t.isStringLiteral(node)) return node.value
  return null
}

function extractParamNames(params) {
  return params.map((p) => {
    if (t.isIdentifier(p))            return p.name
    if (t.isAssignmentPattern(p))     return extractName(p.left) || '?'
    if (t.isRestElement(p))           return `...${extractName(p.argument) || '?'}`
    if (t.isObjectPattern(p))         return '{}'
    if (t.isArrayPattern(p))          return '[]'
    return '?'
  })
}

function loc(node) {
  if (!node?.loc) return null
  return { line: node.loc.start.line, col: node.loc.start.column }
}

// ─── Main parse function ──────────────────────────────────────────────────────

/**
 * @param {string} filePath
 * @param {string} code
 * @returns {ParsedFile}
 */
function parseFile(filePath, code) {
  const ext = filePath.split('.').pop().toLowerCase()

  const result = {
    path:        filePath,
    ext,
    imports:     [],
    exports:     [],
    functions:   [],
    classes:     [],
    variables:   [],
    jsxElements: [],
    parseError:  null,
  }

  // Hard size guard — skip enormous files
  if (code.length > 512 * 1024) {
    result.parseError = 'File too large for AST analysis (> 512 KB)'
    return result
  }

  let ast
  try {
    ast = parseSource(code, ext)
  } catch (err) {
    result.parseError = `Parse failed: ${err.message}`
    return result
  }

  // ── Collect AST errors (errorRecovery mode) ───────────────────────────────
  if (ast.errors?.length) {
    result.parseError = `${ast.errors.length} syntax error(s): ${ast.errors[0].reasonCode}`
  }

  // ── Traverse ──────────────────────────────────────────────────────────────
  try {
    traverse(ast, {

      // ── Import declarations ───────────────────────────────────────────────
      ImportDeclaration({ node }) {
        const src       = node.source.value
        const isRelative = isRelativeImport(src)
        const specifiers = node.specifiers.map((s) => {
          if (t.isImportDefaultSpecifier(s)) return { name: s.local.name, kind: 'default' }
          if (t.isImportNamespaceSpecifier(s)) return { name: s.local.name, kind: 'namespace' }
          return {
            name:    s.local.name,
            imported: t.isStringLiteral(s.imported) ? s.imported.value : (s.imported?.name || s.local.name),
            kind:    'named',
          }
        })

        result.imports.push({
          source:          src,
          specifiers,
          kind:            'static',
          isRelative,
          isExternalPackage: !isRelative,
          loc:             loc(node),
        })
      },

      // ── Dynamic import() calls ────────────────────────────────────────────
      CallExpression({ node }) {
        if (node.callee.type === 'Import' ||
            (t.isIdentifier(node.callee) && node.callee.name === 'require')) {
          const arg = node.arguments[0]
          if (t.isStringLiteral(arg)) {
            const src        = arg.value
            const isRelative = isRelativeImport(src)
            result.imports.push({
              source:          src,
              specifiers:      [],
              kind:            t.isIdentifier(node.callee) ? 'require' : 'dynamic',
              isRelative,
              isExternalPackage: !isRelative,
              loc:             loc(node),
            })
          }
        }
      },

      // ── Export declarations ───────────────────────────────────────────────
      ExportDefaultDeclaration({ node }) {
        const decl = node.declaration
        const name = extractName(decl) ||
          (t.isFunctionDeclaration(decl) && decl.id?.name) ||
          (t.isClassDeclaration(decl) && decl.id?.name) ||
          'default'
        result.exports.push({ name, kind: 'default', isDefault: true, loc: loc(node) })
      },

      ExportNamedDeclaration({ node }) {
        if (node.declaration) {
          const decl = node.declaration
          if (t.isFunctionDeclaration(decl) || t.isClassDeclaration(decl)) {
            const name = decl.id?.name
            if (name) result.exports.push({ name, kind: 'named', isDefault: false, loc: loc(node) })
          }
          if (t.isVariableDeclaration(decl)) {
            decl.declarations.forEach((d) => {
              const name = extractName(d.id)
              if (name) result.exports.push({ name, kind: 'named', isDefault: false, loc: loc(node) })
            })
          }
        }
        if (node.specifiers) {
          node.specifiers.forEach((s) => {
            const name = t.isStringLiteral(s.exported) ? s.exported.value : (s.exported?.name || '')
            if (name) result.exports.push({ name, kind: 'named', isDefault: false, loc: loc(node) })
          })
        }
      },

      ExportAllDeclaration({ node }) {
        result.exports.push({
          name:      `* from ${node.source.value}`,
          kind:      're-export-all',
          isDefault: false,
          source:    node.source.value,
          loc:       loc(node),
        })
      },

      // ── Function declarations ─────────────────────────────────────────────
      FunctionDeclaration({ node }) {
        const name = node.id?.name
        if (name) {
          result.functions.push({
            name,
            isAsync: node.async,
            isArrow: false,
            params:  extractParamNames(node.params),
            loc:     loc(node),
          })
        }
      },

      // ── Arrow function / function expressions assigned to variables ────────
      VariableDeclarator({ node }) {
        const name = extractName(node.id)
        if (!name) return

        const init = node.init
        if (t.isArrowFunctionExpression(init) || t.isFunctionExpression(init)) {
          result.functions.push({
            name,
            isAsync: init.async,
            isArrow: t.isArrowFunctionExpression(init),
            params:  extractParamNames(init.params),
            loc:     loc(node),
          })
        } else {
          result.variables.push({
            name,
            kind: node.parent?.kind || 'var',
            loc:  loc(node),
          })
        }
      },

      // ── Class declarations ────────────────────────────────────────────────
      ClassDeclaration({ node }) {
        const name       = node.id?.name
        const superClass = extractName(node.superClass)
        if (name) {
          result.classes.push({ name, superClass, loc: loc(node) })
        }
      },

      // ── JSX element names ─────────────────────────────────────────────────
      JSXOpeningElement({ node }) {
        const nameNode = node.name
        let tagName
        if (t.isJSXIdentifier(nameNode))  tagName = nameNode.name
        if (t.isJSXMemberExpression(nameNode)) {
          tagName = `${nameNode.object.name}.${nameNode.property.name}`
        }
        if (tagName && !result.jsxElements.includes(tagName)) {
          result.jsxElements.push(tagName)
        }
      },
    })
  } catch (err) {
    result.parseError = (result.parseError ? result.parseError + '; ' : '') +
      `Traverse error: ${err.message}`
  }

  return result
}

/**
 * Parse multiple files, never throwing.
 * @param {Array<{path:string, content:string}>} files
 * @returns {ParsedFile[]}
 */
function parseFiles(files) {
  return files.map(({ path, content }) => {
    try {
      return parseFile(path, content)
    } catch (err) {
      return {
        path,
        ext:         path.split('.').pop().toLowerCase(),
        imports:     [],
        exports:     [],
        functions:   [],
        classes:     [],
        variables:   [],
        jsxElements: [],
        parseError:  `Unexpected error: ${err.message}`,
      }
    }
  })
}

module.exports = { parseFile, parseFiles }
