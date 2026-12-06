import { GitFork, FileSearch, Network, BarChart2 } from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: GitFork,
    title: 'Paste a Repository URL',
    description:
      'Enter any public GitHub repository URL. We support projects of any size or language.',
    color: '#6366F1',
  },
  {
    step: '02',
    icon: FileSearch,
    title: 'Fetch & Parse Source Code',
    description:
      'Our engine fetches the repository tree, downloads source files, and runs AST analysis on every module.',
    color: '#38BDF8',
  },
  {
    step: '03',
    icon: Network,
    title: 'Build the Dependency Graph',
    description:
      'Import relationships, module boundaries, and cross-package links are extracted into a structured graph.',
    color: '#A78BFA',
  },
  {
    step: '04',
    icon: BarChart2,
    title: 'Visualize & Explore',
    description:
      'Interact with live React Flow diagrams and Mermaid architecture charts — zoom, filter, and export.',
    color: '#34D399',
  },
]

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 px-4 border-t border-[#1E2D45]">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6366F1]">Process</p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#F1F5F9]">How It Works</h2>
          <p className="text-[#94A3B8] max-w-xl mx-auto">
            From raw repository URL to full architecture map in seconds.
          </p>
        </div>

        {/* Steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ step, icon: Icon, title, description, color }) => (
            <div
              key={step}
              className="bg-[#172033] border border-[#1E2D45] rounded-xl p-6 space-y-4 hover:border-[#6366F1]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon size={20} style={{ color }} />
                </div>
                <span className="text-3xl font-black text-[#1E2D45]">{step}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F1F5F9] mb-1">{title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
