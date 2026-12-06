/**
 * SAMPLE TECH STACK DATA — clearly labelled placeholder content.
 * Replace with real analysis results in Phase 3.
 */

export const SAMPLE_LANGUAGES = [
  { name: 'TypeScript', pct: 42, color: '#3178C6', files: 538, size: '1.2 MB', trend: 8 },
  { name: 'JavaScript', pct: 28, color: '#F7DF1E', files: 359, size: '0.8 MB', trend: -4 },
  { name: 'CSS',        pct: 14, color: '#38BDF8', files: 179, size: '0.3 MB', trend: 2 },
  { name: 'Python',     pct:  9, color: '#3B82F6', files: 115, size: '0.2 MB', trend: 12 },
  { name: 'HTML',       pct:  5, color: '#F97316', files:  64, size: '0.1 MB', trend: 0 },
  { name: 'Other',      pct:  2, color: '#64748B', files:  29, size: '0.05 MB', trend: null },
]

export const SAMPLE_FRAMEWORKS = [
  {
    id: 'react',
    name: 'React',
    category: 'UI Framework',
    version: '18.2.0',
    description: 'Component-based UI library for building interactive interfaces.',
    color: '#61DAFB',
    bgColor: '#61DAFB15',
    confidence: 'high',
    detectedBy: ['package.json', 'JSX syntax', 'ReactDOM.render'],
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'Build Tool',
    version: '5.0.0',
    description: 'Next-generation frontend build tooling with native ESM and HMR.',
    color: '#A855F7',
    bgColor: '#A855F715',
    confidence: 'high',
    detectedBy: ['vite.config.ts', 'package.json'],
  },
  {
    id: 'react-router',
    name: 'React Router',
    category: 'Routing',
    version: '6.21.0',
    description: 'Declarative routing library for React applications.',
    color: '#CA4245',
    bgColor: '#CA424515',
    confidence: 'high',
    detectedBy: ['package.json', 'BrowserRouter usage'],
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Styling',
    version: '3.4.0',
    description: 'Utility-first CSS framework for rapid UI development.',
    color: '#38BDF8',
    bgColor: '#38BDF815',
    confidence: 'high',
    detectedBy: ['tailwind.config.js', 'className patterns'],
  },
  {
    id: 'jest',
    name: 'Jest',
    category: 'Testing',
    version: '29.7.0',
    description: 'JavaScript testing framework with built-in mocking and assertions.',
    color: '#C21325',
    bgColor: '#C2132515',
    confidence: 'medium',
    detectedBy: ['jest.config.js', 'package.json devDependencies'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Language',
    version: '5.3.3',
    description: 'Typed superset of JavaScript that compiles to plain JS.',
    color: '#3178C6',
    bgColor: '#3178C615',
    confidence: 'high',
    detectedBy: ['tsconfig.json', '.tsx/.ts files'],
  },
]

export const SAMPLE_DEPENDENCIES = {
  production: [
    { name: 'react',            version: '^18.2.0', description: 'UI component library',              license: 'MIT',     size: '6.4 kB' },
    { name: 'react-dom',        version: '^18.2.0', description: 'React DOM renderer',                license: 'MIT',     size: '130 kB' },
    { name: 'react-router-dom', version: '^6.21.0', description: 'Declarative routing',               license: 'MIT',     size: '50 kB'  },
    { name: 'axios',            version: '^1.6.0',  description: 'Promise-based HTTP client',         license: 'MIT',     size: '32 kB'  },
    { name: 'clsx',             version: '^2.1.0',  description: 'Conditional className utility',     license: 'MIT',     size: '0.6 kB' },
    { name: 'prop-types',       version: '^15.8.1', description: 'Runtime type checking for React',   license: 'MIT',     size: '15 kB'  },
    { name: 'date-fns',         version: '^3.0.6',  description: 'Modern JS date utility library',    license: 'MIT',     size: '75 kB'  },
    { name: 'zustand',          version: '^4.4.7',  description: 'Lightweight state management',      license: 'MIT',     size: '3.2 kB' },
  ],
  development: [
    { name: 'vite',               version: '^5.0.0',  description: 'Next-gen frontend build tool',    license: 'MIT',     size: '— dev'  },
    { name: '@vitejs/plugin-react',version: '^4.2.1', description: 'Vite React plugin (SWC)',         license: 'MIT',     size: '— dev'  },
    { name: 'typescript',         version: '^5.3.3',  description: 'TypeScript compiler',             license: 'Apache-2',size: '— dev'  },
    { name: '@types/react',       version: '^18.2.0', description: 'React TypeScript definitions',    license: 'MIT',     size: '— dev'  },
    { name: 'jest',               version: '^29.7.0', description: 'JavaScript testing framework',    license: 'MIT',     size: '— dev'  },
    { name: 'eslint',             version: '^8.56.0', description: 'JavaScript linter',               license: 'MIT',     size: '— dev'  },
    { name: 'prettier',           version: '^3.1.1',  description: 'Opinionated code formatter',      license: 'MIT',     size: '— dev'  },
    { name: 'tailwindcss',        version: '^3.4.0',  description: 'Utility-first CSS framework',     license: 'MIT',     size: '— dev'  },
  ],
  peer: [
    { name: 'react',              version: '>=18.0.0', description: 'Required peer for react-dom',    license: 'MIT',     size: '— peer' },
    { name: 'react-dom',          version: '>=18.0.0', description: 'Required peer for React Router', license: 'MIT',     size: '— peer' },
  ],
}

export const SAMPLE_TECH_SUMMARY = {
  totalDependencies: 134,
  productionDeps: 8,
  devDeps: 8,
  peerDeps: 2,
  outdatedDeps: 3,
  vulnerabilities: 0,
  licenseTypes: ['MIT', 'Apache-2.0', 'ISC'],
  nodeVersion: '>=18.0.0',
  packageManager: 'npm',
}
