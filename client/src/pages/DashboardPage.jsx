import { Search, ArrowRight, FolderTree, Cpu, MapPin, ExternalLink, Clock, FileCode2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardStats from '../components/dashboard/DashboardStats'
import RecentActivity from '../components/dashboard/RecentActivity'
import Button from '../components/ui/Button'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRepo } from '../contexts/RepoContext'

function RepoOverviewCard({ repo }) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-start gap-4">
        {repo.ownerAvatar && (
          <img
            src={repo.ownerAvatar}
            alt={repo.owner}
            className="w-10 h-10 rounded-lg border border-slate-200 shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-bold text-slate-900">{repo.fullName}</h2>
            {repo.isPrivate && <Badge color="red">Private</Badge>}
            {repo.isFork && <Badge color="slate">Fork</Badge>}
            {repo.license && <Badge color="sky">{repo.license}</Badge>}
          </div>
          {repo.description && (
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{repo.description}</p>
          )}
        </div>
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-sky-500 transition-colors shrink-0"
        >
          <ExternalLink size={15} />
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 border-t border-slate-100">
        {[
          { label: 'Language', value: repo.language || 'Unknown', dot: repo.langColor },
          { label: 'Stars',    value: repo.stars?.toLocaleString() ?? '—' },
          { label: 'Forks',   value: repo.forks?.toLocaleString() ?? '—' },
          { label: 'Branch',  value: repo.defaultBranch },
        ].map(({ label, value, dot }) => (
          <div key={label}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">{label}</p>
            <p className="text-xs font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
              {dot && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dot }} />}
              {value}
            </p>
          </div>
        ))}
      </div>

      {repo.topics?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 8).map((t) => (
            <span key={t} className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-full">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-[10px] text-slate-400 border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1">
          <Clock size={10} /> Updated {new Date(repo.updatedAt).toLocaleDateString()}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={10} /> Created {new Date(repo.createdAt).toLocaleDateString()}
        </span>
      </div>

      {/* Quick links */}
      <div className="flex gap-2 flex-wrap pt-1">
        <Link to={`/dashboard/explorer?owner=${repo.owner}&repo=${repo.name}`}>
          <Button size="sm" variant="secondary">
            <FolderTree size={13} /> Explore Files
          </Button>
        </Link>
        <Link to="/dashboard/tech-stack">
          <Button size="sm" variant="secondary">
            <Cpu size={13} /> Tech Stack
          </Button>
        </Link>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  usePageTitle('Dashboard')
  const { repo, analysis } = useRepo()

  // Prefer languages from analysis (more accurate) then fall back to repo metadata
  const languages = analysis?.languages?.length
    ? analysis.languages
    : repo?.languages

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={repo ? `Analysing ${repo.fullName || repo.full_name}` : 'Overview of your repository analyses'}
        actions={
          <>
            <Link to="/dashboard/explorer">
              <Button size="sm" variant="secondary">
                <FolderTree size={14} /> Explorer
              </Button>
            </Link>
            <Link to="/dashboard/tech-stack">
              <Button size="sm" variant="secondary">
                <Cpu size={14} /> Tech Stack
              </Button>
            </Link>
            <Link to="/dashboard/architecture">
              <Button size="sm" variant="secondary">
                <MapPin size={14} /> Architecture
              </Button>
            </Link>
            <Link to="/dashboard/analyze">
              <Button size="sm">
                <Search size={14} /> Analyze Repo <ArrowRight size={13} />
              </Button>
            </Link>
          </>
        }
      />

      {/* Repo overview or prompt */}
      {repo ? (
        <RepoOverviewCard repo={repo} />
      ) : (
        <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 text-xs text-slate-600">
          <Search size={13} className="text-indigo-500 shrink-0" />
          <span>
            No repository analysed yet.{' '}
            <Link to="/dashboard/analyze" className="text-indigo-600 hover:text-indigo-500 font-medium underline underline-offset-2">
              Analyze a repository →
            </Link>
          </span>
        </div>
      )}

      {/* Stats */}
      <DashboardStats repo={repo} />

      {/* Language breakdown (live data only) */}
      {languages?.length > 0 && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <LanguageBreakdown languages={languages} />
          </div>
          <div>
            <RecentActivity />
          </div>
        </div>
      )}
    </div>
  )
}

function LanguageBreakdown({ languages }) {
  return (
    <Card>
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Language Breakdown</h2>
          <p className="text-xs text-slate-400 mt-0.5">Source: GitHub API</p>
        </div>
        <Badge color="green">Live Data</Badge>
      </div>
      <div className="p-5 space-y-3">
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
          {languages.map(({ lang, pct, color }) => (
            <div key={lang} title={`${lang}: ${pct}%`} style={{ width: `${pct}%`, backgroundColor: color }} />
          ))}
        </div>
        {languages.map(({ lang, pct, color }) => (
          <div key={lang} className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
            <span className="flex-1 text-xs text-slate-500">{lang}</span>
            <div className="flex items-center gap-2 w-28">
              <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
              </div>
              <span className="text-xs font-semibold text-slate-700 w-8 text-right">{pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
