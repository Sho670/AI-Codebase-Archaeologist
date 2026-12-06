import { useEffect, useState } from 'react'
import { Search, GitFork, FileSearch, Network, BarChart2, CheckCircle2 } from 'lucide-react'

const STEPS = [
  { id: 'fetch',    icon: GitFork,     label: 'Fetching repository tree',       duration: 1400 },
  { id: 'parse',    icon: FileSearch,  label: 'Parsing source files',           duration: 1800 },
  { id: 'graph',    icon: Network,     label: 'Building dependency graph',      duration: 1600 },
  { id: 'arch',     icon: BarChart2,   label: 'Generating architecture map',    duration: 1200 },
]

/**
 * AnalysisLoadingScreen
 *
 * Full-screen overlay shown while a repository is being analyzed.
 * Accepts:
 *   repoUrl  — the URL being analyzed (shown in the UI)
 *   onDone   — callback fired when the simulated sequence completes
 *              (replace simulation with real API progress in Phase 4)
 */
export default function AnalysisLoadingScreen({ repoUrl = '', onDone }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState(new Set())

  const repoName = repoUrl
    ? repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '')
    : 'repository'

  useEffect(() => {
    let stepIdx = 0
    let timer

    function advance() {
      if (stepIdx >= STEPS.length) {
        // All steps done
        setTimeout(() => onDone?.(), 400)
        return
      }
      setCurrentStep(stepIdx)
      timer = setTimeout(() => {
        setCompletedSteps((prev) => new Set([...prev, STEPS[stepIdx].id]))
        stepIdx += 1
        advance()
      }, STEPS[stepIdx].duration)
    }

    advance()
    return () => clearTimeout(timer)
  }, [onDone])

  const pct = Math.round((completedSteps.size / STEPS.length) * 100)

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1020] flex flex-col items-center justify-center px-6">
      {/* Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-96 h-96 rounded-full bg-[#6366F1] opacity-10 blur-3xl" />
      </div>

      <div className="relative max-w-md w-full space-y-8 text-center">
        {/* Brand icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-[#6366F1]/20 border border-[#6366F1]/30 flex items-center justify-center">
            <Search size={28} className="text-[#6366F1]" />
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#F1F5F9]">Analyzing Repository</h1>
          <p className="text-sm text-[#64748B] font-mono break-all">{repoName}</p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#64748B]">
            <span>Progress</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-[#1E2D45] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#6366F1] rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Step list */}
        <div className="space-y-3 text-left">
          {STEPS.map((step, idx) => {
            const done = completedSteps.has(step.id)
            const active = currentStep === idx && !done
            const Icon = step.icon

            return (
              <div
                key={step.id}
                className={[
                  'flex items-center gap-3 p-3 rounded-xl border transition-all duration-300',
                  done
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : active
                    ? 'bg-[#6366F1]/10 border-[#6366F1]/25'
                    : 'bg-transparent border-[#1E2D45]',
                ].join(' ')}
              >
                <div
                  className={[
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                    done
                      ? 'bg-emerald-500/15'
                      : active
                      ? 'bg-[#6366F1]/15'
                      : 'bg-[#1E2D45]',
                  ].join(' ')}
                >
                  {done ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : (
                    <Icon
                      size={16}
                      className={active ? 'text-[#6366F1] animate-pulse' : 'text-[#64748B]'}
                    />
                  )}
                </div>

                <span
                  className={[
                    'text-sm font-medium',
                    done
                      ? 'text-emerald-400'
                      : active
                      ? 'text-[#F1F5F9]'
                      : 'text-[#64748B]',
                  ].join(' ')}
                >
                  {step.label}
                  {active && <span className="ml-1 animate-pulse">…</span>}
                </span>
              </div>
            )
          })}
        </div>

        <p className="text-xs text-[#64748B]">
          This is a simulated flow — real analysis will be available in Phase 4.
        </p>
      </div>
    </div>
  )
}
