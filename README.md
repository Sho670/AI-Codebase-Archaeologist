# AI Codebase Archaeologist

A full-stack web application that lets you enter any public GitHub repository URL, fetch its source code, run static analysis, and generate interactive architecture visualizations — all without executing any code or installing any dependencies.

---

---
# 1. 🎯 What Problem Does It Solve?

When developers join an existing project, they often face questions like:

- Where is authentication handled?
- What does this component do?
- How does the frontend communicate with the backend?
- Which file connects to MongoDB?
- How does the login flow work?
- Can you explain this project to me?

Normally, developers have to spend hours reading and understanding the codebase.

The **AI Codebase Explainer** allows developers to upload their project and ask questions about it using natural language.

The goal is to make understanding an unfamiliar codebase much faster.

---

# 2. 👤 User Flow

The complete Version 1 flow:

```text
                    User
                     │
                     ▼
              Create Account
                     │
                     ▼
               Dashboard
                     │
                     ▼
             Upload ZIP File
                     │
                     ▼
             Extract Project
                     │
                     ▼
          Analyze Project Files
                     │
                     ▼
       ┌─────────────┴─────────────┐
       ▼                           ▼
 Project Overview              File Explorer
       │                           │
       ▼                           ▼
 AI Summary                  Select a file
       │                           │
       └──────────────┬────────────┘
                      ▼
                 Ask AI Questions
                      │
                      ▼
                   Gemini
                      │
                      ▼
                  AI Answer


```



3. 🛠️ Tech Stack

   
Frontend
React + Vite
Used for:

```text
                  Dashboard
                     │
                     ▼

                Login/Register
                     │
                     ▼

                File upload
                     │
                     ▼

              Project explorer
                     │
                     ▼

                Chat interface
                     │
                     ▼

                AI responses
                     │
                     ▼

        Additional Frontend Libraries
            React Router → Routing

            Axios → API requests

            Tailwind CSS → Styling

              Lucide React → Icons

```


Backend
Node.js + Express
Responsible for:

```text
              Authentication
                     │
                     ▼

                File uploads
                     │
                     ▼

              ZIP extraction
                     │
                     ▼

            Project processing
                     │
                     ▼

          Gemini API communication
                     │
                     ▼

            Database operations

```
Useful Packages
```text
express
mongoose
jsonwebtoken
bcrypt
multer
unzipper
dotenv
cors

```
Database
MongoDB
Store:
```text
Users
Projects
Files
Chat History
```
---
AI
Google Gemini API
Gemini can be used for:

Project summary:

1. File explanation

2. Code explanation

3. Question answering

4. Technology identification

5. Documentation generation
---

Authentication
JWT + bcrypt
Authentication flow:
```text
Register
   ↓
Hash Password
   ↓
MongoDB

Login
   ↓
Verify Password
   ↓
Generate JWT
   ↓
Frontend Stores Token
Protected routes require a valid JWT.
```
File Processing
Use:
```text
Multer → Receive ZIP files

Unzipper / JSZip → Extract ZIP files

Then inspect files such as:

package.json
src/
routes/
controllers/
models/
components/
README.md

```
## Features

- **Repository Scanning** — detects languages, entry points, config files, and frontend/backend directory roles
- **AST Parsing** — extracts imports, exports, functions, classes, variables, and JSX elements from JavaScript, JSX, TypeScript, and TSX files using Babel
- **React Analysis** — identifies React components, hooks usage, component relationships, and JSX element trees
- **Express Analysis** — detects route declarations (GET/POST/PUT/PATCH/DELETE), controllers, services, models, and middleware
- **Dependency Graph** — builds nodes and edges from resolved imports, detects circular dependencies, isolated modules, and highly-connected modules
- **Package Analysis** — parses `package.json` and `requirements.txt` to detect frameworks, dependencies, and project metadata
- **Architecture JSON** — derives a structured architecture model (frontend modules, backend modules, API routes, entry points, key flows)
- **Mermaid Diagrams** — generates 5 diagram types from actual analysis data: system overview, frontend component architecture, backend module architecture, API request flow, and dependency map
- **React Flow Graph** — interactive dependency graph with custom nodes, zoom/pan, minimap, and node detail panels
- **Tech Stack Page** — live language breakdown, detected frameworks, and dependency table from real analysis data

---

## Technology Stack

### Frontend (`client/`)
| Library | Version | Purpose |
|---|---|---|
| React.js | ^19.3.1 | UI framework |
| Vite | ^8.4.0 | Build tool |
| Tailwind CSS | ^4.3.5 | Utility-first CSS |
| React Router DOM | ^7.18.7 | Client-side routing |
| Axios | ^1.22.0 | HTTP client |
| Lucide React | ^1.87.0 | Icons |
| @xyflow/react | ^13.0.3 | Interactive dependency graph |
| Mermaid.js | ^12.4.1 | Architecture diagram rendering |

### Backend (`server/`)
| Library | Version | Purpose |
|---|---|---|
| Express | ^5.3.0 | HTTP server |
| @octokit/rest | ^22.0.1 | GitHub API client |
| @babel/parser | ^8.1.5 | JS/TS AST parsing |
| @babel/traverse | ^8.1.5 | AST traversal |
| @babel/types | ^8.1.5 | AST type helpers |
| Zod | ^4.6.7 | Request validation |
| dotenv | ^18.0.10 | Environment variables |
| cors | ^2.8.6 | CORS middleware |
| helmet | ^8.3.0 | Security headers |
| express-rate-limit | ^8.7.5 | API rate limiting |

---

## Setup

### Prerequisites
- Node.js ≥ 18
- A GitHub Personal Access Token (optional but recommended — raises API rate limit from 60 to 5 000 req/hr)

### 1. Clone
```bash
git clone <repo-url>
cd <repo>
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set GITHUB_TOKEN=<your_token>
npm run dev        # starts on http://localhost:5000
```

### 3. Frontend setup
```bash
cd client
npm install
cp .env.example .env     # optional — sets VITE_API_BASE_URL
npm run dev              # starts on http://localhost:5173
```

### Environment variables

**`server/.env`**
```env
PORT=5000
NODE_ENV=development
GITHUB_TOKEN=            # optional — set for higher rate limit
CORS_ORIGIN=http://localhost:5173
MAX_FILES=500            # max files in tree
MAX_FILE_SIZE_BYTES=524288   # 512 KB per file
MAX_TREE_DEPTH=8
MAX_FILES_TO_FETCH=80    # files to fetch for analysis
RATE_LIMIT_MAX=60        # requests per 15 min window
```

**`client/.env`** (optional)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Running tests
```bash
cd server
npm test    # node --test tests/analysis.test.js
```

---

## API Endpoints

All endpoints are under `/api/repository`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/analyze` | Quick metadata fetch (fast, no AST) |
| `POST` | `/analyze-full` | Full analysis pipeline — returns `AnalysisResult` |
| `POST` | `/architecture` | Full analysis + architecture JSON + Mermaid diagrams |
| `GET`  | `/:owner/:repo` | Repository metadata |
| `GET`  | `/:owner/:repo/tree` | Nested file tree |
| `GET`  | `/:owner/:repo/file` | Single file content (`?path=...&ref=...`) |
| `GET`  | `/health` | Server health check |

### POST `/api/repository/architecture` — request
```json
{ "url": "https://github.com/owner/repo" }
```

### POST `/api/repository/architecture` — response shape
```json
{
  "success": true,
  "data": {
    "analysis": {
      "meta":            { "analyzedAt", "durationMs", "filesFetched", "filesParsed", "parseErrors" },
      "repository":      { "fullName", "owner", "name", "url", "stars", "forks", ... },
      "languages":       [ { "lang", "bytes", "pct", "color", "fileCount" } ],
      "frameworks":      [ { "name", "category", "packageName", "version" } ],
      "dependencies":    { "all", "production", "development", "peer", "totalCount" },
      "files":           { "total", "entryPoints", "dirRoles", "byLanguage" },
      "parsedFiles":     [ { "path", "imports", "exports", "functions", "classes", "parseError" } ],
      "react":           { "totalComponents", "components", "componentEdges", "hooksUsed" },
      "api":             { "totalRoutes", "routes", "controllers", "services", "models" },
      "dependencyGraph": { "nodes", "edges", "cycles", "isolated", "highlyConnected", "summary" }
    },
    "architecture": {
      "summary":          { "totalComponents", "totalRoutes", "detectedFrameworks", ... },
      "entryPoints":      [ { "path", "name", "dir" } ],
      "frontendModules":  [ { "directory", "components": [ { "name", "type", "file", "hooksUsed" } ] } ],
      "backendModules":   { "controllers", "services", "models", "routeFiles", "middleware" },
      "apiRoutes":        [ { "method", "path", "handlers", "file" } ],
      "internalEdges":    [ { "from", "to", "fromName", "toName" } ],
      "keyFlows":         [ ... ],
      "circularDependencies": [ { "path", "length" } ],
      "unresolvedRelationships": [ { "from", "source", "reason" } ]
    },
    "diagrams": {
      "systemOverview":   "graph TD ...",
      "frontendArch":     "graph TD ...",
      "backendArch":      "graph LR ...",
      "apiFlow":          "sequenceDiagram ...",
      "dependencyMap":    "graph LR ..."
    }
  }
}
```

---

## Analysis Engine

The engine lives in `server/src/services/analysis/` and is composed of independent modules:

| Module | Responsibility |
|---|---|
| `constants.js` | Shared extension→language map, language colors, config file names, framework signals |
| `scanner.js` | Classify tree nodes: language, role, entry points, Python imports |
| `astParser.js` | Babel 8 AST: imports (static/require/dynamic), exports, functions, classes, JSX elements |
| `reactAnalyzer.js` | React components, hooks, component relationships |
| `expressAnalyzer.js` | Express routes, middleware, controller/service/model classification |
| `depGraph.js` | Dependency nodes/edges, circular detection (DFS), isolated modules |
| `packageAnalyzer.js` | `package.json` / `requirements.txt` parsing, framework detection |
| `architectureBuilder.js` | Derives structured architecture JSON from AnalysisResult |
| `diagramBuilder.js` | Generates Mermaid diagram source strings from ArchitectureJSON |
| `index.js` | Orchestrator — runs all stages, never throws on partial failures |

### Analysis constraints
- **No code execution** — only AST traversal
- **No dependency installation** — imports are resolved statically against the file tree
- **No invented relationships** — uncertain/unresolved imports are explicitly flagged
- **File limits** — up to 80 files fetched, 200 files parsed, 256 KB per file
- **Error recovery** — Babel's `errorRecovery: true` mode; each stage has an independent `safeStage()` wrapper

---

## Project Structure

```
├── client/                  React frontend
│   ├── src/
│   │   ├── components/      Reusable UI components
│   │   ├── contexts/        RepoContext (analysis state)
│   │   ├── pages/           Route-level page components
│   │   ├── services/        api.js — Axios wrappers
│   │   └── utils/           Helpers, sample data (dashboard only)
│   └── package.json
│
├── server/                  Express backend
│   ├── src/
│   │   ├── config/          Environment configuration
│   │   ├── controllers/     Request handlers
│   │   ├── middleware/       Error handler, rate limiter
│   │   ├── routes/          Express router definitions
│   │   ├── services/
│   │   │   └── analysis/    Analysis engine (8 modules)
│   │   └── validators/      Zod schemas
│   ├── tests/               analysis.test.js (36 tests)
│   └── package.json
│
└── PROJECT_PROGRESS.md
```

---

## Known Limitations

- **JavaScript/TypeScript only** — Python files get regex-based import extraction only; no AST
- **Static analysis only** — runtime-generated routes, dynamic imports, and conditional requires are not fully resolved
- **80-file fetch limit** — large repositories have partial coverage; the most important files are prioritised
- **Import resolution** — path aliases (e.g. `@/components`) are not resolved; they appear in unresolved imports
- **No authentication** — only public GitHub repositories are supported
- **No data persistence** — analysis results are stored in React context (in-memory); they are lost on page reload
- **Mermaid diagram size** — very large graphs may render slowly; diagrams are capped at 40 nodes
- **React Flow layout** — uses a simple grid layout; no force-directed positioning

---

## Running in Production

```bash
# Backend
cd server && npm start

# Frontend
cd client && npm run build
# Serve client/dist/ with any static file server
```

Set `NODE_ENV=production` in `server/.env` for production error messages.
