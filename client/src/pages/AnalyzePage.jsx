import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  GitBranch, AlertCircle, ArrowRight, GitFork, Lightbulb,
  CheckCircle2, Loader2,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRepo } from '../contexts/RepoContext'
import { getRepoArchitecture } from '../services/api'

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

const EXAMPLES = [
  'https://github.com/facebook/react',
  'https://github.com/expressjs/express',
  'https://github.com/vitejs/vite',
]

// Analysis stages displayed during progress
const STAGES = [
  { id: 'fetch',   label: 'Fetching repository metadata' },
  { id: 'tree',    label: 'Fetching file tree' },
  { id: 'parse',   label: 'Parsing source files' },
  { id: 'analyze', label: 'Analysing architecture' },
]

export default function AnalyzePage() {
  usePageTitle('Analyze Repository')

  const { setRepo, setArchitecture, setLoading } = useRepo()
  const navigate = useNavigate()

  const [url, setUrl]         = useState('')
  const [touched, setTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [stage, setStage]     = useState(null)   // current stage id
  const [doneStages, setDoneStages] = useState([])
  const [apiError, setApiError] = useState('')

  const invalid = touched && url.trim() !== '' && !isValidGithubUrl(url)
  const empty   = touched && url.trim() === ''

  function markDone(id) {
    setDoneStages((prev) => [...prev, id])
  }

  async function handleAnalyze(e) {
    e.preventDefault()
    setTouched(true)
    setApiError('')
    setDoneStages([])
    if (!isValidGithubUrl(url)) return

    setSubmitting(true)
    setLoading(true)

    try {
      setStage('fetch')
      // The backend runs all stages; we simulate stage progress on the frontend
      // by advancing stages on a short delay while the request is in-flight.
      const advance = async (id, delay) => {
        await new Promise((r) => setTimeout(r, delay))
        markDone(id)
      }

      // Start the API call and stage advances concurrently
      const [result] = await Promise.all([
        getRepoArchitecture(url),
        advance('fetch',  600),
        advance('tree',   1400),
        advance('parse',  2400),
        advance('analyze',3600),
      ])

      setStage(null)
      setArchitecture(result)         // stores analysis + architecture + diagrams
      setRepo(result.analysis?.repository || result.analysis)

      navigate('/dashboard/architecture')
    } catch (err) {
      setStage(null)
      const msg = err.response?.data?.error || err.message || 'Failed to analyze repository.'
      setApiError(msg)
    } finally {
      setSubmitting(false)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Analyze a Repository"
        subtitle="Enter a public GitHub URL to fetch the file tree, parse source code, and generate architecture diagrams."
      />

      {/* Form card */}
      <Card className="p-6 space-y-5">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">
              Repository URL
            </label>
            <div
              className={[
                'flex items-center gap-2 rounded-lg border bg-slate-50 px-3 py-3 transition-colors',
                (invalid || empty || apiError)
                  ? 'border-red-400 focus-within:border-red-500'
                  : 'border-slate-300 focus-within:border-indigo-500',
              ].join(' ')}
            >
              <GitFork size={16} className="text-slate-400 shrink-0" />
              <input
                type="url"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setApiError('') }}
                onBlur={() => setTouched(true)}
                placeholder="https://github.com/owner/repository"
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                autoComplete="url"
                disabled={submitting}
              />
              {url && !submitting && (
                <button
                  type="button"
                  onClick={() => { setUrl(''); setTouched(false); setApiError('') }}
                  className="text-slate-400 hover:text-slate-700 text-xs transition-colors"
                >
                  ✕
                </button>
              )}
            </div>

            {(invalid || empty) && (
              <p className="flex items-center gap-1.5 text-xs text-red-400 pl-1 mt-1">
                <AlertCircle size={12} />
                {empty
                  ? 'Please enter a GitHub repository URL.'
                  : 'Enter a valid URL, e.g. https://github.com/owner/repo'}
              </p>
            )}
            {apiError && (
              <p className="flex items-center gap-1.5 text-xs text-red-400 pl-1 mt-1">
                <AlertCircle size={12} />
                {apiError}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" size="md" disabled={submitting}>
            {submitting
              ? <Loader2 size={15} className="animate-spin" />
              : <GitBranch size={15} />}
            {submitting ? 'Analysing…' : 'Analyze Repository'}
            {!submitting && <ArrowRight size={14} />}
          </Button>
        </form>

        {/* Progress stages */}
        {submitting && (
          <div className="border-t border-slate-200 pt-4 space-y-2">
            {STAGES.map(({ id, label }) => {
              const done    = doneStages.includes(id)
              const active  = stage === id && !done
              return (
                <div key={id} className="flex items-center gap-2.5 text-xs">
                  {done
                    ? <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    : active
                      ? <Loader2 size={13} className="animate-spin text-indigo-500 shrink-0" />
                      : <div className="w-3 h-3 rounded-full border border-slate-300 shrink-0" />
                  }
                  <span className={done ? 'text-emerald-600' : active ? 'text-slate-900' : 'text-slate-400'}>
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* Example links */}
        {!submitting && (
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Lightbulb size={12} className="text-indigo-500" />
              Try a public repository:
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => { setUrl(ex); setTouched(false); setApiError('') }}
                  className="text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-full transition-colors"
                >
                  {ex.replace('https://github.com/', '')}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Info */}
      <div className="flex gap-2 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-500">
        <GitFork size={13} className="text-indigo-500 shrink-0 mt-0.5" />
        <span>
          Only public GitHub repositories are supported. No code is executed and no
          dependencies are installed. File content is fetched for up to 80 source files per analysis.
        </span>
      </div>
    </div>
  )
}
