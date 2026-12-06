import {
  Network,
  FileCode2,
  BarChart3,
  GitBranch,
  Zap,
  Lock,
} from 'lucide-react'

const features = [
  {
    icon: Network,
    title: 'Interactive Dependency Graphs',
    description:
      'Explore module relationships with a fully interactive React Flow canvas. Pan, zoom, and click nodes to inspect details.',
    color: '#6366F1',
  },
  {
    icon: FileCode2,
    title: 'Multi-Language AST Analysis',
    description:
      'Supports JavaScript, TypeScript, Python, and more. Source files are parsed with Babel and tree-sitter for precise extraction.',
    color: '#38BDF8',
  },
  {
    icon: BarChart3,
    title: 'Technology Distribution',
    description:
      'See a breakdown of every language, framework, and tool detected in the repository at a glance.',
    color: '#A78BFA',
  },
  {
    icon: GitBranch,
    title: 'Architecture Diagrams',
    description:
      'Auto-generated Mermaid.js class, sequence, and component diagrams give you a living blueprint of the codebase.',
    color: '#34D399',
  },
  {
    icon: Zap,
    title: 'Instant Analysis',
    description:
      'No cloning, no installs. Analysis runs server-side and results are streamed back to your browser in real time.',
    color: '#FBBF24',
  },
  {
    icon: Lock,
    title: 'Public Repos Only',
    description:
      'Designed for open-source exploration. Analyze any public GitHub repository without authentication.',
    color: '#F472B6',
  },
]

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 px-4 border-t border-[#1E2D45]">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6366F1]">Features</p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#F1F5F9]">
            Everything you need to understand a codebase
          </h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">
            Built for engineers, architects, and open-source explorers.
          </p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, description, color }) => (
            <div
              key={title}
              className="bg-[#172033] border border-[#1E2D45] rounded-xl p-6 space-y-3 hover:border-[#6366F1]/40 transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon size={20} style={{ color }} />
              </div>
              <h3 className="text-sm font-semibold text-[#F1F5F9]">{title}</h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
