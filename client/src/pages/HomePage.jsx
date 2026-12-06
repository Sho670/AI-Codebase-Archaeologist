import { Search, GitBranch, Layers, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

const features = [
  {
    icon: Search,
    title: 'Fetch Repository',
    description: 'Enter any public GitHub URL and instantly fetch its file tree and source contents.',
  },
  {
    icon: GitBranch,
    title: 'Analyze Dependencies',
    description: 'AST-powered analysis extracts modules, imports, and dependency relationships.',
  },
  {
    icon: Layers,
    title: 'Visualize Architecture',
    description: 'Interactive React Flow graphs and Mermaid diagrams bring the codebase to life.',
  },
]

export default function HomePage() {
  usePageTitle('Home')

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      {/* Hero */}
      <div className="text-center space-y-4 pt-6">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
          <Search size={12} />
          AI Codebase Archeologist
        </div>
        <h1 className="text-4xl font-bold text-slate-900 leading-tight">
          Understand any codebase<br />
          <span className="text-indigo-600">instantly.</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          Paste a GitHub repository URL and get a fully interactive software architecture diagram — no cloning required.
        </p>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          Start Analyzing
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Feature cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {features.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 hover:shadow-sm transition-shadow"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Icon size={18} className="text-indigo-600" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
