import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Menu, X, GitFork, Layers } from 'lucide-react'
import Button from '../ui/Button'

export default function LandingNav() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 bg-[#0B1020]/80 backdrop-blur-md border-b border-[#1E2D45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1] flex items-center justify-center">
            <Search size={15} className="text-white" />
          </div>
          <span className="font-bold text-sm text-[#F1F5F9] leading-tight hidden sm:block">
            AI Codebase<br />
            <span className="text-[#6366F1]">Archeologist</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1 ml-4">
          {['Features', 'How It Works'].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, '-')}`}
              className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
          >
            <GitFork size={16} />
            <span className="hidden lg:inline">GitHub</span>
          </a>
          <Button size="sm" onClick={() => navigate('/dashboard')}>
            <Layers size={14} />
            Dashboard
          </Button>
          {/* Mobile hamburger */}
          <button
            className="md:hidden p-1.5 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-[#1E2D45] bg-[#0B1020] px-4 py-3 flex flex-col gap-2">
          {['Features', 'How It Works'].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, '-')}`}
              onClick={() => setOpen(false)}
              className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] py-2 border-b border-[#1E2D45] last:border-0"
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}
