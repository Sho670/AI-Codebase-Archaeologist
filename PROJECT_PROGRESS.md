# AI Codebase Archeologist — Project Progress

## Overview
A full-stack web application that allows users to enter a GitHub repository URL, fetch repository contents, analyze source code, and automatically generate a structured software architecture with interactive visualizations.

---

## Technology Stack

### Frontend (client/)
| Library | Version | Purpose |
|---|---|---|
| React.js | ^19.3.1 | UI framework |
| Vite | ^8.4.0 | Build tool & dev server |
| Tailwind CSS | ^4.3.5 | Utility-first CSS |
| React Router DOM | ^7.18.7 | Client-side routing |
| Axios | ^1.22.0 | HTTP requests |
| Lucide React | ^1.87.0 | Icon library |
| @xyflow/react (React Flow) | ^13.0.3 | Interactive node graphs |
| Mermaid.js | ^12.4.1 | Diagram rendering |

### Backend (server/)
| Library | Version | Purpose |
|---|---|---|
| Express | ^5.3.0 | HTTP server |
| @octokit/rest | ^22.0.1 | GitHub API client |
| @babel/parser | ^8.1.5 | JS/TS AST parsing |
| @babel/traverse | ^8.1.5 | AST traversal |
| dependency-cruiser | ^18.9.0 | Dependency analysis |
| fast-glob | ^3.3.3 | File globbing |
| dotenv | ^18.0.10 | Environment variables |
| cors | ^2.8.6 | Cross-origin support |

---

## Design System
- **Background:** `#0B1020`
- **Sidebar / Topbar:** `#111827`
- **Cards / Surfaces:** `#172033`
- **Borders:** `#1E2D45`
- **Primary accent:** `#6366F1` (indigo)
- **Secondary accent:** `#38BDF8` (sky blue)
- **Text:** `#F1F5F9` / `#94A3B8` / `#64748B`

---

## Milestones

### ✅ Phase 1 — Frontend Foundation (complete)
- [x] Inspected existing project structure and confirmed all dependencies installed
- [x] Tailwind CSS v4 already configured via `@tailwindcss/vite` plugin — no changes needed
- [x] Created `client/src/` folder structure: `components/`, `pages/`, `layouts/`, `routes/`, `services/`, `hooks/`, `utils/`, `assets/`
- [x] Created `AppLayout` — persistent shell with header, sidebar nav, and main content area
- [x] Created pages: `HomePage`, `AnalyzePage`, `NotFoundPage`
- [x] Configured React Router DOM v7 with `createBrowserRouter` in `routes/index.jsx`
- [x] Wired router into `main.jsx` via `RouterProvider`
- [x] Updated `index.html` title to "AI Codebase Archeologist"
- [x] Application runs without errors

---

### ✅ Phase 2 — Landing Page & Dashboard UI (complete)

#### Landing Page (`/`)
- [x] `LandingNav` — sticky navbar with brand, anchor links, and Dashboard CTA
- [x] `HeroSection` — headline, description, GitHub URL input with live validation, error messages
- [x] `HowItWorksSection` — 4-step process cards (Paste URL → Parse → Graph → Visualize)
- [x] `FeaturesSection` — 6-feature grid (Dep. Graphs, AST Analysis, Tech Distribution, Mermaid Diagrams, Instant Analysis, Public Repos)
- [x] `LandingFooter` — brand, product links, tech stack, copyright
- [x] Full dark theme: `#0B1020` background, `#6366F1` primary, `#38BDF8` secondary
- [x] Fully responsive (mobile hamburger menu)

#### Dashboard (`/dashboard`)
- [x] `DashboardLayout` — full-screen layout with sidebar + topbar, `<Outlet />`
- [x] `DashboardSidebar` — collapsible on mobile, active-link highlighting, grouped nav sections
- [x] `DashboardTopbar` — mobile hamburger, page title, search bar, notifications, avatar
- [x] `DashboardStats` — 4 stat cards: Total Files, Languages Detected, Dependencies, Modules Detected
- [x] `RecentRepos` — table of last-analyzed repos with language, file count, deps, timestamps
- [x] `TechDistribution` — stacked bar + per-language progress rows
- [x] `RecentActivity` — timeline of analysis events with icons

#### Reusable UI Components (`components/ui/`)
- [x] `Button` — 4 variants (primary, secondary, ghost, danger) × 3 sizes
- [x] `Badge` — 6 color variants, used for labels and "⚠ Sample Data" callouts
- [x] `Card` — dark surface wrapper
- [x] `StatCard` — KPI card with icon, value, label, optional trend badge

#### Routing (updated)
| Route | Component | Layout |
|---|---|---|
| `/` | `LandingPage` | None (full-page) |
| `/dashboard` | `DashboardPage` | `DashboardLayout` |
| `/analyze` | `AnalyzePage` | `DashboardLayout` |
| `*` | `NotFoundPage` | None |

#### Sample Data
All dashboard content uses clearly-labelled placeholder data in `utils/sampleData.js`.
Every section carries a `⚠ Sample Data` amber badge.

---

### ✅ Phase 3 — Repository Explorer & Technology Stack (complete)

#### Repository Explorer (`/dashboard/explorer`)
- [x] `FileTree` component — expandable/collapsible folder tree with file-type icons (JSX=cyan, TS=blue, JSON=yellow, CSS=sky, etc.)
- [x] Filename search with match highlighting and auto-expand-all during search
- [x] Expand-all / Collapse-all controls
- [x] File selection with active highlight and line count badge
- [x] `FilePreview` — code viewer with per-language token colouring (keywords, strings, JSX tags, JSON)
- [x] Copy-to-clipboard button, language badge, line count in footer
- [x] `FileMetadata` — imports list (pkg vs local badges), exports list, dependencies chips, "used by" list
- [x] Three-panel layout: tree ↔ code ↔ metadata with responsive mobile panel switcher
- [x] Loading skeleton (tree) and spinner (preview/metadata) states
- [x] Breadcrumb path display above code panel
- [x] Sample data in `utils/sampleExplorerData.js` with file content for 5 key files

#### Technology Stack (`/dashboard/tech-stack`)
- [x] `TechSummaryCards` — 6 KPI stats (total deps, production, dev, peer, outdated, vulnerabilities) + runtime, licenses, top-languages meta cards
- [x] `LanguagesPanel` — stacked progress bar + per-language rows with file count, size, trend
- [x] `FrameworksPanel` — grid of detected frameworks/tools with version, category, confidence badge, and detection signals
- [x] `DependenciesPanel` — tabbed table (Production / Development / Peer) with package name, version, description, license, size
- [x] Sample data in `utils/sampleTechData.js` — 6 languages, 6 frameworks, 18 dependencies
- [x] All sections carry `⚠ Sample Data` amber notice

#### Routing & Sidebar (updated)
| Route | Component |
|---|---|
| `/dashboard/explorer` | `RepoExplorerPage` |
| `/dashboard/tech-stack` | `TechStackPage` |

Sidebar now has 4 groups: Main · Explorer · Visualizations · System.
Dashboard quick-action buttons: Explorer, Tech Stack, Analyze Repo.

---

### ✅ Phase 4 — Frontend Integration & Architecture Page (complete)

#### New shared UI components (`components/ui/`)
- [x] `ErrorState` — error panel with optional retry callback
- [x] `EmptyState` — zero-results placeholder with icon, message, and optional action slot
- [x] `LoadingState` — spinner + `SkeletonLine` / `SkeletonCard` shimmer variants
- [x] `PageHeader` — consistent page-level heading (title + subtitle + actions slot)

#### Analysis Loading Screen
- [x] `AnalysisLoadingScreen` — full-screen overlay with 4-step progress: Fetch → Parse → Graph → Visualize
- [x] Animated step-state transitions (pending → active → complete with emerald check)
- [x] Animated progress bar; fires `onDone` callback when sequence completes
- [x] Triggered from `AnalyzePage` on valid URL submit; navigates to dashboard on completion

#### Architecture Page (`/dashboard/architecture`)
- [x] `ArchitecturePage` with four tab sections:
  - **System Overview** — summary card, 4 KPI stats, key data flow table
  - **Frontend Architecture** — layered diagram (Entry → Public API → Reconciler → Renderer) with design pattern badges
  - **Backend Architecture** — 4 service cards (Build, Test, Package Registry, CI/CD)
  - **Dependency Graph** — static node map + edge table (React Flow placeholder for Phase 5)
- [x] All sections use sample placeholder data, clearly labelled

#### Stub pages (connected sidebar links)
- [x] `SettingsPage` — `Coming Soon` badges per setting group
- [x] `DependencyGraphPage` — `EmptyState` with Phase 5 note
- [x] `ModuleMapPage` — `EmptyState` with Phase 4 note

#### Routing consolidation
- [x] All app pages now nested under single `/dashboard` parent with one `DashboardLayout` instance
- [x] Legacy `/analyze` redirects to `/dashboard/analyze` via `<Navigate replace />`
- [x] No duplicate `DashboardLayout` wrappers
- [x] Complete route table:

| Route | Page |
|---|---|
| `/` | Landing Page |
| `/dashboard` | Dashboard |
| `/dashboard/analyze` | Analyze Repository |
| `/dashboard/explorer` | Repository Explorer |
| `/dashboard/tech-stack` | Technology Stack |
| `/dashboard/architecture` | Architecture |
| `/dashboard/graph` | Dependency Graph |
| `/dashboard/modules` | Module Map |
| `/dashboard/settings` | Settings |
| `*` | 404 |

#### Sidebar updated
- 4 nav groups: Main · Explorer · Visualizations · System
- All items link to real, working routes (no broken links)
- `Analyze Repo` updated to `/dashboard/analyze`
- Architecture added to Explorer group

#### Bug fixes
- `StatCard` — trend badge no longer renders `+0%` on neutral trend; uses grey neutral style
- Removed `Database` unused import from `ArchitecturePage`

---

### ✅ Phase 5 — GitHub Repository Fetching & Analysis Engine (complete)

#### Backend Analysis Engine (`server/src/services/analysis/`)
- [x] `constants.js` — single source of truth for extension→language maps, lang colors, config file patterns, framework signals
- [x] `scanner.js` — file classification: language detection, config vs source, entry-point detection, frontend/backend directory role heuristics, Python import extraction (regex)
- [x] `astParser.js` — Babel 8 parser for JS/JSX/TS/TSX: extracts imports (static, require, dynamic), exports (default, named, re-export-all), function declarations (including arrow), class declarations, variable declarators, JSX element names; `errorRecovery:true` so a bad file never aborts the pipeline
- [x] `reactAnalyzer.js` — detects React components (function + class), hooks usage (built-in + custom), component imports, component-to-component relationship edges; marks unresolved external components
- [x] `expressAnalyzer.js` — detects Express route declarations (all HTTP methods), app.use() middleware mounts, classifies files as controller/service/model/route/middleware; handles static and dynamic paths
- [x] `depGraph.js` — builds dependency graph: nodes (all source files), internal edges (resolved relative imports), external edges (npm packages); DFS cycle detection; isolated module detection; highly-connected module ranking; path resolution with extension + index fallback; unresolved import flagging
- [x] `packageAnalyzer.js` — parses `package.json` and `requirements.txt`; normalises deps (production/development/peer); detects 40+ frameworks/tools via `FRAMEWORK_SIGNALS` map; root package.json preferred over nested

#### Analysis Orchestrator (`server/src/services/analysis/index.js`)
- [x] Single `analyzeRepository({ repoMeta, treeResult, fetchedFiles })` function
- [x] 7-stage pipeline: scan → AST parse → React → Express → DepGraph → package analysis → assemble
- [x] Per-stage `safeStage()` wrapper: one stage failing never kills the pipeline
- [x] Processing limits: `MAX_FILES_TO_PARSE=200`, `MAX_FILE_CONTENT_BYTES=256 KB`
- [x] Returns fully structured `AnalysisResult` JSON (see schema below)

#### New API Endpoint
- [x] `POST /api/repository/analyze-full` — accepts `{ url }`, runs full pipeline, returns `AnalysisResult`
- [x] Reuses existing `analyzeBodySchema` Zod validation
- [x] `fetchRepresentativeSample()` helper: fetches config files first, then smallest parseable files up to `MAX_FILES_TO_FETCH=80` limit; uses `Promise.allSettled` for resilience
- [x] Existing `POST /api/repository/analyze` unchanged (fast metadata-only path)

#### Frontend
- [x] `analyzeRepoFull(url)` added to `client/src/services/api.js`

#### AnalysisResult JSON Schema
```
{
  meta:            { analyzedAt, durationMs, parseWarning, filesFetched, filesParsed, parseErrors }
  repository:      { id, fullName, owner, name, description, url, stars, forks, ... }
  languages:       [ { lang, bytes, pct, color, fileCount } ]
  frameworks:      [ { name, category, packageName, version, type } ]
  dependencies:    { all, production, development, peer, totalCount, externalPackages }
  files:           { total, sourceFiles, configFiles, entryPoints, dirRoles, byLanguage, truncated }
  parsedFiles:     [ { path, language, role, imports, exports, functions, classes, parseError } ]
  react:           { reactFiles, totalComponents, components, componentEdges, hooksUsed }
  api:             { totalRoutes, routes, middleware, controllers, services, models, routeFiles }
  dependencyGraph: { nodes, edges, cycles, isolated, highlyConnected, unresolvedImports, summary }
}
```

#### Tests (`server/tests/analysis.test.js`)
- [x] 36 tests, 6 describe blocks — all passing (`node --test tests/analysis.test.js`)
- [x] AST parser: imports (ES module + CJS require), exports, functions, classes, JSX, TypeScript, error recovery
- [x] React analyzer: component detection, hooks, JSX-only files, lowercase exclusion, component edges
- [x] Express analyzer: HTTP methods, middleware mounts, dynamic paths, file role classification, multi-file aggregation
- [x] Dep graph: `resolvePath`, `findFile` extension fallback, node/edge creation, isolated detection, circular detection, unresolved imports
- [x] Scanner: language classification, config separation, entry point detection, parseable flag, dir roles
- [x] Package analyzer: `package.json` parsing, framework detection, `requirements.txt`, root-preference logic

#### Config updated
- [x] `server/src/config/index.js` — `limits.maxFilesToFetch` (default 80, env `MAX_FILES_TO_FETCH`)
- [x] `server/.env.example` — `MAX_FILES_TO_FETCH=80` added

---

### ✅ Phase 6 — Visualizations & End-to-End Integration (complete)

#### Architecture JSON & Diagram Generation
- [x] `architectureBuilder.js` — derives structured architecture JSON from `AnalysisResult` without re-running analysis
  - Frontend modules grouped by directory, backend modules (controllers/services/models/routes), entry points, API routes, key import flows, circular dependencies, unresolved relationships
- [x] `diagramBuilder.js` — generates 5 Mermaid diagram source strings from `ArchitectureJSON`
  - `systemOverview` — high-level block diagram (entry points → frontend → backend → external)
  - `frontendArch` — component hierarchy grouped by directory
  - `backendArch` — routes → controllers → services → models flow
  - `apiFlow` — sequence diagram of HTTP request flow through handlers
  - `dependencyMap` — top-N most-imported module relationships
  - Sanitised IDs, 40-char label truncation, MAX_NODES=40 cap

#### New Backend Endpoint
- [x] `POST /api/repository/architecture` — runs full analysis + architecture build + diagram generation in one request
- [x] Returns `{ analysis, architecture, diagrams }` in a single JSON response

#### ArchitecturePage — fully data-driven
- [x] 5 tabs: System Overview, Frontend Architecture, Backend Architecture, API Flow, Dependency Map
- [x] Each tab powered by real `architecture` and `diagrams` data from `RepoContext`
- [x] `MermaidDiagram` component — renders Mermaid source asynchronously with error boundary and loading state
- [x] `EmptyState` shown per-tab when no relevant data was detected
- [x] `NoAnalysisPrompt` when no repository has been analysed
- [x] Circular dependency list, unresolved import list, entry point list all shown with explicit labels
- [x] Footer note clarifies static-only analysis limitations
- [x] All previous hardcoded sample data removed

#### DependencyGraphPage — React Flow interactive graph
- [x] Custom `FileNode` with language/role colouring, in/out degree labels, entry-point marker
- [x] Grid layout of up to 150 nodes sorted by connectivity
- [x] `NodeDetail` panel on click: path, language, role, degrees, imports, importedBy
- [x] `MiniMap` and `Controls` (zoom/pan/fit)
- [x] Cycle warning banner, isolated count, unresolved import count stats
- [x] `HighlyConnected` module list below canvas
- [x] `EmptyState` prompt when no analysis loaded
- [x] Stale `/analyze` link fixed to `/dashboard/analyze`

#### TechStackPage — real data
- [x] Uses `analysis.languages`, `analysis.frameworks`, `analysis.dependencies` from `RepoContext`
- [x] `LanguagesPanelLive` — stacked bar + per-language rows with actual file counts
- [x] `FrameworksPanelLive` — framework cards with version, category, detection package
- [x] `DependenciesPanelLive` — tabbed table with framework badges from real data
- [x] `EmptyState` prompt when no analysis loaded
- [x] All `⚠ Sample Data` notices removed

#### AnalyzePage — full pipeline
- [x] Calls `getRepoArchitecture(url)` (single endpoint)
- [x] 4-stage animated progress indicator while request is in-flight
- [x] Stores `{ analysis, architecture, diagrams }` in `RepoContext` via `setArchitecture()`
- [x] Navigates to `/dashboard/architecture` on success

#### RepoContext — extended
- [x] `analysis`, `architecture`, `diagrams` added to context state
- [x] `setAnalysisData()`, `setArchitectureData()` callbacks
- [x] `clearRepo()` resets all fields

#### DashboardPage — cleaned up
- [x] Uses `analysis.languages` for language breakdown when available
- [x] `⚠ Sample Data` amber notice replaced with neutral "no repo" prompt
- [x] `TechDistribution` sample component removed from import chain

#### Build & Test results
- Frontend build: ✅ `vite build` — zero errors (warnings: mermaid bundle size, expected)
- Backend tests: ✅ 36/36 passing (`node --test tests/analysis.test.js`)

---

### 🔲 Phase 7 — Polish & Production (pending)
- [ ] Authentication (JWT / GitHub OAuth)
- [ ] Error boundaries
- [ ] Diagram export (PNG / SVG)
- [ ] Data persistence (session storage or IndexedDB for analysis reload)
- [ ] Final build & deployment config

---

## Known Limitations
- JavaScript/TypeScript only — Python gets regex import extraction only; no AST
- Static analysis only — runtime routes, dynamic imports, conditional requires not fully resolved
- 80-file fetch limit — large repositories have partial coverage
- Path aliases (e.g. `@/components`) appear as unresolved imports
- No data persistence — analysis results lost on page reload
- Mermaid diagrams capped at 40 nodes; very large graphs may render slowly
- React Flow uses simple grid layout; no force-directed positioning

---

## Notes
- Server entry point: `server/src/server.js`
- Client dev server: `cd client && npm run dev`
- Run tests: `cd server && npm test`
- Root `package.json` is a plain Node package — run frontend and backend separately
- Build output: `client/dist/` — 1.4 MB JS (gzip 400 kB), 55 kB CSS (mermaid adds ~1 MB gzip)
- Analysis engine: no code execution, no dependency installation, no MongoDB
