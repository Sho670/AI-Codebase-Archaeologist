/**
 * packageAnalyzer.js
 *
 * Parses package.json and requirements.txt content (already fetched as strings)
 * to extract:
 *   - dependencies / devDependencies / peerDependencies
 *   - framework signals
 *   - scripts
 *   - project metadata (name, version, license)
 *
 * Input:  raw file content strings
 * Output: PackageAnalysis
 */

'use strict'

const { FRAMEWORK_SIGNALS } = require('./constants')

/**
 * Parse a package.json string.
 * Returns null and records an error if the JSON is invalid.
 */
function parsePackageJson(content) {
  let pkg
  try {
    pkg = JSON.parse(content)
  } catch (e) {
    return { error: `Invalid JSON: ${e.message}`, raw: null }
  }

  const deps     = normalise(pkg.dependencies    || {}, 'production')
  const devDeps  = normalise(pkg.devDependencies  || {}, 'development')
  const peerDeps = normalise(pkg.peerDependencies || {}, 'peer')
  const all      = [...deps, ...devDeps, ...peerDeps]

  const frameworks = detectFrameworks(all)

  return {
    name:         pkg.name         || null,
    version:      pkg.version      || null,
    description:  pkg.description  || null,
    license:      pkg.license      || null,
    main:         pkg.main         || null,
    type:         pkg.type         || null,  // 'module' | 'commonjs'
    scripts:      pkg.scripts      || {},
    engines:      pkg.engines      || {},
    dependencies:     deps,
    devDependencies:  devDeps,
    peerDependencies: peerDeps,
    frameworks,
    totalDeps:    all.length,
    error:        null,
  }
}

/**
 * Convert a { name: versionRange } record into an array of DependencyRecord.
 */
function normalise(depsObj, type) {
  return Object.entries(depsObj).map(([name, version]) => ({
    name,
    version,
    type,                                           // 'production' | 'development' | 'peer'
    framework: FRAMEWORK_SIGNALS[name] || null,
  }))
}

/**
 * Walk all deps and collect unique framework detections.
 */
function detectFrameworks(deps) {
  const seen    = new Set()
  const results = []

  for (const dep of deps) {
    if (!dep.framework) continue
    const key = dep.framework.name
    if (seen.has(key)) continue
    seen.add(key)
    results.push({
      name:         dep.framework.name,
      category:     dep.framework.category,
      packageName:  dep.name,
      version:      dep.version,
      type:         dep.type,
    })
  }

  return results
}

/**
 * Parse a requirements.txt string (Python).
 * Handles: pkg, pkg==1.0, pkg>=1.0, pkg[extra], # comments, -r includes.
 */
function parseRequirementsTxt(content) {
  const deps = []

  for (const rawLine of content.split('\n')) {
    const line = rawLine.split('#')[0].trim()
    if (!line || line.startsWith('-')) continue

    const m = line.match(/^([A-Za-z0-9_.-]+(\[.*?\])?)([><=!~^].+)?$/)
    if (m) {
      deps.push({
        name:    m[1].split('[')[0].toLowerCase(), // strip extras
        version: (m[3] || '').trim() || '*',
        type:    'production',
        framework: null,
      })
    }
  }

  return {
    name:        null,
    version:     null,
    description: null,
    license:     null,
    main:        null,
    type:        'python',
    scripts:     {},
    engines:     {},
    dependencies:     deps,
    devDependencies:  [],
    peerDependencies: [],
    frameworks:       [],
    totalDeps:        deps.length,
    error:            null,
  }
}

/**
 * High-level entry point.
 * Accepts an array of { path, content } objects (fetched config files).
 * Returns a consolidated PackageAnalysis.
 */
function analyzePackages(configFiles) {
  const result = {
    packageJson:     null,
    requirementsTxt: null,
    allDependencies: [],
    allFrameworks:   [],
    projectMeta:     {},
  }

  for (const { path, content } of configFiles) {
    const base = path.split('/').pop().toLowerCase()

    if (base === 'package.json' && !path.includes('node_modules')) {
      // Prefer root-level package.json (path has exactly 1 segment, e.g. "package.json")
      const depth  = path.split('/').length
      const isRoot = depth === 1
      if (isRoot || !result.packageJson) {
        result.packageJson = parsePackageJson(content)
      }
    }

    if (base === 'requirements.txt') {
      result.requirementsTxt = parseRequirementsTxt(content)
    }
  }

  // Merge
  const sources = [result.packageJson, result.requirementsTxt].filter(Boolean)
  for (const src of sources) {
    result.allDependencies.push(
      ...(src.dependencies || []),
      ...(src.devDependencies || []),
      ...(src.peerDependencies || []),
    )
    result.allFrameworks.push(...(src.frameworks || []))
  }

  // Deduplicate frameworks
  const seen = new Set()
  result.allFrameworks = result.allFrameworks.filter(({ name }) => {
    if (seen.has(name)) return false
    seen.add(name)
    return true
  })

  if (result.packageJson) {
    result.projectMeta = {
      name:        result.packageJson.name,
      version:     result.packageJson.version,
      description: result.packageJson.description,
      license:     result.packageJson.license,
      type:        result.packageJson.type,
      scripts:     result.packageJson.scripts,
    }
  }

  return result
}

module.exports = { analyzePackages, parsePackageJson, parseRequirementsTxt }
