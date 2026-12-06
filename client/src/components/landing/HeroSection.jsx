import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ArrowRight, GitFork, AlertCircle } from 'lucide-react'
import Button from '../ui/Button'

function isValidGithubUrl(url) {
  try {
    const u = new URL(url.trim())
    return (
      (u.hostname === 'github.com' || u.hostname === 'www.github.com') &&
      u.pathname.split('/').filter(Boolean).length >= 2
    )
  } catch {
    return false
  }
}

export default function HeroSection() {
  const [url, setUrl] = useState('')
  const [touched, setTouched] = useState(false)
  const navigate = useNavigate()

  const invalid = touched && url.trim() !== '' && !isValidGithubUrl(url)
  const empty = touched && url.trim() === ''

  function handleAnalyze(e) {
    e.preventDefault()
    setTouched(true)
    if (!isValidGithubUrl(url)) return
    // Phase 2 will pass the URL as state/query param
    navigate('/dashboard')
  }

  return (
    <section className="relative overflow-hidden py-24 md:py-36 px-4">
      {/* Background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-start justify-center"
      >
        <div className="w-[700px] h-[400px] rounded-full blur-3xl opacity-20 bg-[#6366F1] -translate-y-1/3" />
      </div>

      <div className="relative max-w-4xl mx-auto text-center space-y-8">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 bg-[#6366F1]/10 border border-[#6366F1]/30 text-[#6366F1] text-xs font-semibold px-3 py-1.5 rounded-full">
          <Search size={12} />
          AI-Powered Repository Analysis
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#F1F5F9] leading-tight tracking-tight">
          Understand Any Codebase.{' '}
          <span className="text-[#6366F1]">Visualize</span> Every{' '}
          <span className="text-[#38BDF8]">Connection.</span>
        </h1>

        {/* Description */}
        <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
          Paste a GitHub repository URL and instantly generate interactive architecture
          diagrams, dependency graphs, and technology breakdowns — no cloning, no setup.
        </p>

        {/* URL input */}
        <form onSubmit={handleAnalyze} className="max-w-2xl mx-auto space-y-2">
          <div
            className={[
              'flex items-center gap-2 rounded-xl border bg-[#111827] px-4 py-3 transition-colors',
              invalid || empty
                ? 'border-red-500/60 focus-within:border-red-500'
                : 'border-[#1E2D45] focus-within:border-[#6366F1]',
            ].join(' ')}
          >
            <GitFork size={18} className="text-[#64748B] shrink-0" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="https://github.com/owner/repository"
              className="flex-1 bg-transparent text-sm text-[#F1F5F9] placeholder:text-[#64748B] outline-none"
              autoComplete="url"
            />
            <Button type="submit" size="sm" className="shrink-0">
              <span className="hidden sm:inline">Analyze Repository</span>
              <span className="sm:hidden">Analyze</span>
              <ArrowRight size={14} />
            </Button>
          </div>

          {(invalid || empty) && (
            <p className="flex items-center gap-1.5 text-xs text-red-400 pl-1">
              <AlertCircle size={12} />
              {empty
                ? 'Please enter a GitHub repository URL.'
                : 'Enter a valid GitHub URL, e.g. https://github.com/owner/repo'}
            </p>
          )}
        </form>

        {/* Social proof line */}
        <p className="text-xs text-[#64748B]">
          Works with any public GitHub repository · No account required
        </p>
      </div>
    </section>
  )
}
