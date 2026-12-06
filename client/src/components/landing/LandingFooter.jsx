import { Search, GitFork, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function LandingFooter() {
  return (
    <footer className="border-t border-[#1E2D45] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#6366F1] flex items-center justify-center">
                <Search size={14} className="text-white" />
              </div>
              <span className="font-bold text-sm text-[#F1F5F9]">
                AI Codebase Archeologist
              </span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed max-w-xs">
              An AI-powered platform that transforms any GitHub repository into interactive
              architecture visualizations and dependency maps.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#64748B] hover:text-[#F1F5F9] transition-colors"
                aria-label="GitHub"
              >
                <GitFork size={18} />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#64748B] hover:text-[#F1F5F9] transition-colors"
                aria-label="Source"
              >
                <ExternalLink size={18} />
              </a>
            </div>
          </div>

          {/* Product column */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B]">Product</p>
            <ul className="space-y-2">
              {[
                { label: 'Features', href: '#features' },
                { label: 'How It Works', href: '#how-it-works' },
                { label: 'Dashboard', to: '/dashboard' },
                { label: 'Analyze', to: '/dashboard/analyze' },
                { label: 'Architecture', to: '/dashboard/architecture' },
              ].map(({ label, href, to }) =>
                to ? (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ) : (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Tech column */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B]">Built With</p>
            <ul className="space-y-2 text-sm text-[#94A3B8]">
              {['React + Vite', 'Tailwind CSS', 'React Flow', 'Mermaid.js', 'Express.js'].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[#1E2D45] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[#64748B]">
            © {new Date().getFullYear()} AI Codebase Archeologist. All rights reserved.
          </p>
          <p className="text-xs text-[#64748B]">v0.1.0 · Phase 1</p>
        </div>
      </div>
    </footer>
  )
}
