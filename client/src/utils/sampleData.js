/**
 * SAMPLE DATA — clearly labelled.
 * Replace with real API responses in Phase 2.
 */

export const SAMPLE_STATS = [
  { id: 'files',    label: 'Total Files',        value: '1,284',  trend: 12 },
  { id: 'langs',    label: 'Languages Detected',  value: '7',      trend: null },
  { id: 'deps',     label: 'Dependencies',        value: '134',    trend: -3 },
  { id: 'modules',  label: 'Modules Detected',    value: '89',     trend: 8 },
]

export const SAMPLE_REPOS = [
  {
    id: 1,
    name: 'facebook/react',
    url: 'https://github.com/facebook/react',
    language: 'JavaScript',
    langColor: '#F7DF1E',
    files: 1284,
    deps: 48,
    analyzedAt: '2 minutes ago',
    status: 'complete',
  },
  {
    id: 2,
    name: 'vercel/next.js',
    url: 'https://github.com/vercel/next.js',
    language: 'TypeScript',
    langColor: '#3178C6',
    files: 3102,
    deps: 134,
    analyzedAt: '1 hour ago',
    status: 'complete',
  },
  {
    id: 3,
    name: 'tailwindlabs/tailwindcss',
    url: 'https://github.com/tailwindlabs/tailwindcss',
    language: 'JavaScript',
    langColor: '#F7DF1E',
    files: 428,
    deps: 22,
    analyzedAt: 'Yesterday',
    status: 'complete',
  },
  {
    id: 4,
    name: 'vitejs/vite',
    url: 'https://github.com/vitejs/vite',
    language: 'TypeScript',
    langColor: '#3178C6',
    files: 912,
    deps: 67,
    analyzedAt: '3 days ago',
    status: 'complete',
  },
]

export const SAMPLE_TECH_DIST = [
  { lang: 'TypeScript', pct: 42, color: '#3178C6' },
  { lang: 'JavaScript', pct: 28, color: '#F7DF1E' },
  { lang: 'CSS',        pct: 14, color: '#38BDF8' },
  { lang: 'Python',     pct: 9,  color: '#3B82F6' },
  { lang: 'HTML',       pct: 5,  color: '#F97316' },
  { lang: 'Other',      pct: 2,  color: '#64748B' },
]

export const SAMPLE_ACTIVITY = [
  {
    id: 1,
    type: 'analysis',
    repo: 'facebook/react',
    message: 'Full analysis completed — 1,284 files, 48 dependencies',
    time: '2 min ago',
    icon: 'check',
  },
  {
    id: 2,
    type: 'analysis',
    repo: 'vercel/next.js',
    message: 'Dependency graph generated — 134 packages resolved',
    time: '1 hr ago',
    icon: 'network',
  },
  {
    id: 3,
    type: 'analysis',
    repo: 'tailwindlabs/tailwindcss',
    message: 'Architecture diagram exported as SVG',
    time: 'Yesterday',
    icon: 'download',
  },
  {
    id: 4,
    type: 'analysis',
    repo: 'vitejs/vite',
    message: 'Module graph built — 89 modules detected',
    time: '3 days ago',
    icon: 'check',
  },
]
