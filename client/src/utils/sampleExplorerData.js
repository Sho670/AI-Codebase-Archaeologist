/**
 * SAMPLE EXPLORER DATA — clearly labelled placeholder content.
 * Replace with real GitHub API + AST analysis responses in Phase 3.
 */

// ─── File tree ────────────────────────────────────────────────────────────────
// Each node: { id, name, type:'folder'|'file', ext, children?, size?, lines? }
export const SAMPLE_FILE_TREE = [
  {
    id: 'src',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: 'src/components',
        name: 'components',
        type: 'folder',
        children: [
          { id: 'src/components/App.jsx',      name: 'App.jsx',      type: 'file', ext: 'jsx', size: '3.2 KB', lines: 112 },
          { id: 'src/components/Button.jsx',   name: 'Button.jsx',   type: 'file', ext: 'jsx', size: '1.8 KB', lines: 58 },
          { id: 'src/components/Modal.jsx',    name: 'Modal.jsx',    type: 'file', ext: 'jsx', size: '2.4 KB', lines: 84 },
          { id: 'src/components/Navbar.jsx',   name: 'Navbar.jsx',   type: 'file', ext: 'jsx', size: '4.1 KB', lines: 143 },
        ],
      },
      {
        id: 'src/hooks',
        name: 'hooks',
        type: 'folder',
        children: [
          { id: 'src/hooks/useAuth.js',        name: 'useAuth.js',   type: 'file', ext: 'js',  size: '1.1 KB', lines: 42 },
          { id: 'src/hooks/useFetch.js',       name: 'useFetch.js',  type: 'file', ext: 'js',  size: '0.9 KB', lines: 35 },
        ],
      },
      {
        id: 'src/pages',
        name: 'pages',
        type: 'folder',
        children: [
          { id: 'src/pages/Home.jsx',          name: 'Home.jsx',     type: 'file', ext: 'jsx', size: '5.7 KB', lines: 198 },
          { id: 'src/pages/Dashboard.jsx',     name: 'Dashboard.jsx',type: 'file', ext: 'jsx', size: '8.2 KB', lines: 287 },
          { id: 'src/pages/Settings.jsx',      name: 'Settings.jsx', type: 'file', ext: 'jsx', size: '3.4 KB', lines: 119 },
        ],
      },
      {
        id: 'src/utils',
        name: 'utils',
        type: 'folder',
        children: [
          { id: 'src/utils/api.js',            name: 'api.js',       type: 'file', ext: 'js',  size: '2.0 KB', lines: 71 },
          { id: 'src/utils/format.js',         name: 'format.js',    type: 'file', ext: 'js',  size: '0.7 KB', lines: 24 },
        ],
      },
      {
        id: 'src/styles',
        name: 'styles',
        type: 'folder',
        children: [
          { id: 'src/styles/globals.css',      name: 'globals.css',  type: 'file', ext: 'css', size: '1.2 KB', lines: 48 },
          { id: 'src/styles/theme.css',        name: 'theme.css',    type: 'file', ext: 'css', size: '0.6 KB', lines: 22 },
        ],
      },
      { id: 'src/index.js',                    name: 'index.js',     type: 'file', ext: 'js',  size: '0.3 KB', lines: 10 },
      { id: 'src/main.tsx',                    name: 'main.tsx',     type: 'file', ext: 'tsx', size: '0.4 KB', lines: 14 },
    ],
  },
  {
    id: 'public',
    name: 'public',
    type: 'folder',
    children: [
      { id: 'public/index.html',               name: 'index.html',   type: 'file', ext: 'html',size: '1.0 KB', lines: 32 },
      { id: 'public/favicon.ico',              name: 'favicon.ico',  type: 'file', ext: 'ico', size: '4.2 KB', lines: null },
    ],
  },
  {
    id: 'tests',
    name: 'tests',
    type: 'folder',
    children: [
      { id: 'tests/App.test.js',               name: 'App.test.js',  type: 'file', ext: 'js',  size: '1.6 KB', lines: 54 },
      { id: 'tests/Button.test.js',            name: 'Button.test.js',type: 'file',ext: 'js',  size: '0.9 KB', lines: 31 },
    ],
  },
  { id: 'package.json',                        name: 'package.json', type: 'file', ext: 'json',size: '1.8 KB', lines: 56 },
  { id: 'tsconfig.json',                       name: 'tsconfig.json',type: 'file', ext: 'json',size: '0.6 KB', lines: 20 },
  { id: 'README.md',                           name: 'README.md',    type: 'file', ext: 'md',  size: '3.1 KB', lines: 87 },
  { id: '.gitignore',                          name: '.gitignore',   type: 'file', ext: 'txt', size: '0.3 KB', lines: 15 },
  { id: 'vite.config.ts',                      name: 'vite.config.ts',type:'file', ext: 'ts',  size: '0.5 KB', lines: 18 },
]

// ─── File content samples ─────────────────────────────────────────────────────
export const SAMPLE_FILE_CONTENTS = {
  'src/components/App.jsx': {
    language: 'jsx',
    code: `import React, { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './Navbar'
import LoadingSpinner from './LoadingSpinner'

const Home = lazy(() => import('../pages/Home'))
const Dashboard = lazy(() => import('../pages/Dashboard'))
const Settings = lazy(() => import('../pages/Settings'))

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </Router>
  )
}

export default App`,
  },
  'src/components/Button.jsx': {
    language: 'jsx',
    code: `import React from 'react'
import PropTypes from 'prop-types'
import clsx from 'clsx'

const variants = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
}

export default function Button({ children, variant = 'primary', onClick, disabled, className }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'px-4 py-2 rounded-lg font-medium transition-colors',
        variants[variant],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {children}
    </button>
  )
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger']),
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  className: PropTypes.string,
}`,
  },
  'src/hooks/useFetch.js': {
    language: 'javascript',
    code: `import { useState, useEffect } from 'react'

/**
 * Custom hook for data fetching with loading and error states.
 * @param {string} url - The endpoint to fetch from
 * @param {object} options - Fetch options
 */
export function useFetch(url, options = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!url) return

    const controller = new AbortController()

    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(\`HTTP \${response.status}\`)
        const json = await response.json()
        setData(json)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    return () => controller.abort()
  }, [url])

  return { data, loading, error }
}`,
  },
  'src/utils/api.js': {
    language: 'javascript',
    code: `import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message ?? error.message
    return Promise.reject(new Error(message))
  }
)

export const getRepoTree = (repoUrl) =>
  api.post('/repo/tree', { url: repoUrl })

export const analyzeFile = (repoUrl, filePath) =>
  api.post('/repo/analyze-file', { url: repoUrl, path: filePath })

export const getFullAnalysis = (repoUrl) =>
  api.post('/analyze', { url: repoUrl })`,
  },
  'package.json': {
    language: 'json',
    code: `{
  "name": "my-react-app",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "jest --watchAll"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "clsx": "^2.1.0",
    "prop-types": "^15.8.1",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.1",
    "jest": "^29.7.0",
    "typescript": "^5.3.3",
    "vite": "^5.0.0"
  }
}`,
  },
  'README.md': {
    language: 'markdown',
    code: `# My React Application

A modern React application built with Vite and TypeScript.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Project Structure

\`\`\`
src/
  components/   Reusable UI components
  pages/        Route-level page components
  hooks/        Custom React hooks
  utils/        Utility functions and API client
  styles/       Global CSS and theme variables
\`\`\`

## Tech Stack

- **React 18** — UI framework
- **TypeScript** — Type safety
- **Vite** — Build tooling
- **React Router** — Client-side routing
- **Axios** — HTTP client`,
  },
}

// ─── File metadata samples ────────────────────────────────────────────────────
export const SAMPLE_FILE_METADATA = {
  'src/components/App.jsx': {
    path: 'src/components/App.jsx',
    size: '3.2 KB',
    lines: 112,
    language: 'JSX',
    lastModified: '2 hours ago',
    complexity: 'Medium',
    imports: [
      { name: 'React', from: 'react', type: 'default' },
      { name: 'Suspense, lazy', from: 'react', type: 'named' },
      { name: 'BrowserRouter, Routes, Route', from: 'react-router-dom', type: 'named' },
      { name: 'Navbar', from: './Navbar', type: 'default' },
      { name: 'LoadingSpinner', from: './LoadingSpinner', type: 'default' },
    ],
    exports: [
      { name: 'App', type: 'default', kind: 'function' },
    ],
    dependencies: ['react', 'react-router-dom', './Navbar', './LoadingSpinner', '../pages/Home', '../pages/Dashboard', '../pages/Settings'],
    usedBy: ['src/index.js', 'src/main.tsx'],
  },
  'src/components/Button.jsx': {
    path: 'src/components/Button.jsx',
    size: '1.8 KB',
    lines: 58,
    language: 'JSX',
    lastModified: '1 day ago',
    complexity: 'Low',
    imports: [
      { name: 'React', from: 'react', type: 'default' },
      { name: 'PropTypes', from: 'prop-types', type: 'default' },
      { name: 'clsx', from: 'clsx', type: 'default' },
    ],
    exports: [
      { name: 'Button', type: 'default', kind: 'function' },
    ],
    dependencies: ['react', 'prop-types', 'clsx'],
    usedBy: ['src/components/Modal.jsx', 'src/components/Navbar.jsx', 'src/pages/Home.jsx', 'src/pages/Settings.jsx'],
  },
  'src/hooks/useFetch.js': {
    path: 'src/hooks/useFetch.js',
    size: '0.9 KB',
    lines: 35,
    language: 'JavaScript',
    lastModified: '3 days ago',
    complexity: 'Medium',
    imports: [
      { name: 'useState, useEffect', from: 'react', type: 'named' },
    ],
    exports: [
      { name: 'useFetch', type: 'named', kind: 'function' },
    ],
    dependencies: ['react'],
    usedBy: ['src/pages/Dashboard.jsx', 'src/pages/Home.jsx'],
  },
  'src/utils/api.js': {
    path: 'src/utils/api.js',
    size: '2.0 KB',
    lines: 71,
    language: 'JavaScript',
    lastModified: '5 days ago',
    complexity: 'Low',
    imports: [
      { name: 'axios', from: 'axios', type: 'default' },
    ],
    exports: [
      { name: 'api', type: 'named', kind: 'const' },
      { name: 'getRepoTree', type: 'named', kind: 'const' },
      { name: 'analyzeFile', type: 'named', kind: 'const' },
      { name: 'getFullAnalysis', type: 'named', kind: 'const' },
    ],
    dependencies: ['axios'],
    usedBy: ['src/hooks/useAuth.js', 'src/pages/Dashboard.jsx'],
  },
  'package.json': {
    path: 'package.json',
    size: '1.8 KB',
    lines: 56,
    language: 'JSON',
    lastModified: '1 week ago',
    complexity: 'N/A',
    imports: [],
    exports: [],
    dependencies: [],
    usedBy: [],
  },
}
