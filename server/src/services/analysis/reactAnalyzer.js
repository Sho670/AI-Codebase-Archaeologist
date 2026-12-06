/**
 * reactAnalyzer.js
 *
 * Detects React components, hooks usage, JSX elements, and component
 * relationships from an array of ParsedFile records produced by astParser.
 *
 * Rules applied (static analysis only):
 *
 * Component candidate: a function or class whose name starts with an uppercase
 * letter and either (a) returns JSX (presence of jsxElements in the same file),
 * or (b) is exported, or (c) is imported from another component file.
 *
 * Hook usage: any function call matching /^use[A-Z]/ imported from react or
 * called within the file's import list.
 *
 * No runtime execution. Uncertain relationships are marked with
 * `resolved: false`.
 */

'use strict'

const REACT_PACKAGES = new Set(['react', 'react-dom', 'react-native', 'react-dom/client'])
const ROUTER_PACKAGES = new Set([
  'react-router', 'react-router-dom', 'react-router-native', '@reach/router',
])

// Well-known built-in React hooks
const BUILTIN_HOOKS = new Set([
  'useState', 'useEffect', 'useContext', 'useReducer', 'useCallback',
  'useMemo', 'useRef', 'useImperativeHandle', 'useLayoutEffect',
  'useDebugValue', 'useDeferredValue', 'useId', 'useSyncExternalStore',
  'useTransition', 'useInsertionEffect', 'useFormState', 'useFormStatus',
  'useOptimistic',
])

function isUpperCase(name) {
  return name && /^[A-Z]/.test(name)
}

function isHookName(name) {
  return /^use[A-Z]/.test(name)
}

/**
 * Determine if a ParsedFile is a React-related file.
 * True when: imports react, has JSX elements, or file ext is jsx/tsx.
 */
function isReactFile(parsed) {
  if (parsed.ext === 'jsx' || parsed.ext === 'tsx') return true
  return parsed.imports.some((imp) => REACT_PACKAGES.has(imp.source))
}

/**
 * Analyse one ParsedFile and return a ReactFileAnalysis.
 */
function analyzeReactFile(parsed) {
  if (!isReactFile(parsed)) return null

  // ── Component candidates ────────────────────────────────────────────────
  const componentCandidates = []

  // From function declarations and arrow functions
  for (const fn of parsed.functions) {
    if (!isUpperCase(fn.name)) continue
    const hasJsx = parsed.jsxElements.length > 0
    componentCandidates.push({
      name:          fn.name,
      type:          fn.isArrow ? 'ArrowFunctionComponent' : 'FunctionComponent',
      isAsync:       fn.isAsync,
      isExported:    parsed.exports.some((e) => e.name === fn.name),
      isDefaultExport: parsed.exports.some((e) => e.name === fn.name && e.isDefault),
      hasJsx,
      loc:           fn.loc,
    })
  }

  // From class declarations (class-based components)
  for (const cls of parsed.classes) {
    if (!isUpperCase(cls.name)) continue
    const extendsComponent = cls.superClass
      ? /Component|PureComponent/.test(cls.superClass)
      : false
    componentCandidates.push({
      name:          cls.name,
      type:          'ClassComponent',
      isAsync:       false,
      superClass:    cls.superClass,
      extendsComponent,
      isExported:    parsed.exports.some((e) => e.name === cls.name),
      isDefaultExport: parsed.exports.some((e) => e.name === cls.name && e.isDefault),
      hasJsx:        parsed.jsxElements.length > 0,
      loc:           cls.loc,
    })
  }

  // ── Hooks used ──────────────────────────────────────────────────────────
  const hooksUsed = new Set()

  // From React import specifiers
  for (const imp of parsed.imports) {
    if (!REACT_PACKAGES.has(imp.source)) continue
    for (const spec of imp.specifiers) {
      if (isHookName(spec.imported || spec.name)) {
        hooksUsed.add(spec.imported || spec.name)
      }
    }
  }

  // From local function names (custom hooks)
  for (const fn of parsed.functions) {
    if (isHookName(fn.name)) hooksUsed.add(fn.name)
  }

  // ── Component imports (what React components this file uses) ───────────
  const componentImports = []
  for (const imp of parsed.imports) {
    for (const spec of imp.specifiers) {
      const importedName = spec.imported || spec.name
      if (isUpperCase(importedName) && parsed.jsxElements.includes(importedName)) {
        componentImports.push({
          name:     importedName,
          source:   imp.source,
          resolved: !imp.isRelative ? false : null, // null = needs resolution
        })
      }
    }
  }

  // ── Router usage ──────────────────────────────────────────────────────
  const usesRouter = parsed.imports.some((imp) => ROUTER_PACKAGES.has(imp.source))

  return {
    path:              parsed.path,
    isReactFile:       true,
    components:        componentCandidates,
    hooksUsed:         [...hooksUsed],
    builtinHooks:      [...hooksUsed].filter((h) => BUILTIN_HOOKS.has(h)),
    customHooks:       [...hooksUsed].filter((h) => !BUILTIN_HOOKS.has(h)),
    componentImports,
    jsxElements:       parsed.jsxElements,
    usesRouter,
  }
}

/**
 * Run React analysis across all parsed files.
 *
 * @param {ParsedFile[]} parsedFiles
 * @returns {ReactAnalysisResult}
 */
function analyzeReact(parsedFiles) {
  const fileAnalyses = []
  const allComponents = []
  const componentByName = {}

  for (const parsed of parsedFiles) {
    const analysis = analyzeReactFile(parsed)
    if (!analysis) continue
    fileAnalyses.push(analysis)

    for (const comp of analysis.components) {
      const record = {
        name:           comp.name,
        type:           comp.type,
        file:           parsed.path,
        isExported:     comp.isExported,
        isDefaultExport: comp.isDefaultExport,
        hooksUsed:      analysis.hooksUsed,
        componentImports: analysis.componentImports.map((ci) => ci.name),
        jsxElements:    analysis.jsxElements,
      }
      allComponents.push(record)
      componentByName[comp.name] = record
    }
  }

  // ── Build component dependency edges ────────────────────────────────────
  // Edge: A → B means component A uses component B
  const edges = []
  for (const analysis of fileAnalyses) {
    const sourceComps = analysis.components.map((c) => c.name)
    for (const ci of analysis.componentImports) {
      if (!componentByName[ci.name]) continue    // skip unresolved externals
      for (const src of sourceComps) {
        edges.push({
          from:     src,
          fromFile: analysis.path,
          to:       ci.name,
          toFile:   componentByName[ci.name]?.file || null,
          resolved: true,
        })
      }
    }
  }

  // ── Summary stats ────────────────────────────────────────────────────────
  const allHooks = new Set(fileAnalyses.flatMap((f) => f.hooksUsed))
  const reactFiles = fileAnalyses.length

  return {
    reactFiles,
    totalComponents: allComponents.length,
    components:      allComponents,
    componentEdges:  edges,
    hooksUsed:       [...allHooks],
    fileAnalyses,
  }
}

module.exports = { analyzeReact, analyzeReactFile, isReactFile }
