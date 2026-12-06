import { ExternalLink, FileCode2, Package, Clock } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_REPOS } from '../../utils/sampleData'

export default function RecentRepos() {
  return (
    <Card>
      <div className="p-5 border-b border-[#1E2D45] flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">Recent Repositories</h2>
          <p className="text-xs text-[#64748B] mt-0.5">Last analyzed repositories</p>
        </div>
        <Badge color="amber">⚠ Sample Data</Badge>
      </div>

      <div className="divide-y divide-[#1E2D45]">
        {SAMPLE_REPOS.map((repo) => (
          <div
            key={repo.id}
            className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors"
          >
            {/* Dot */}
            <div className="w-8 h-8 rounded-lg bg-[#1E2D45] flex items-center justify-center shrink-0">
              <FileCode2 size={15} className="text-[#6366F1]" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-[#F1F5F9] truncate">{repo.name}</p>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#64748B] hover:text-[#38BDF8] transition-colors shrink-0"
                >
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="flex items-center gap-1 text-xs text-[#64748B]">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: repo.langColor }}
                  />
                  {repo.language}
                </span>
                <span className="flex items-center gap-1 text-xs text-[#64748B]">
                  <FileCode2 size={10} /> {repo.files.toLocaleString()} files
                </span>
                <span className="flex items-center gap-1 text-xs text-[#64748B]">
                  <Package size={10} /> {repo.deps} deps
                </span>
              </div>
            </div>

            {/* Time */}
            <div className="hidden sm:flex items-center gap-1 text-xs text-[#64748B] shrink-0">
              <Clock size={11} />
              {repo.analyzedAt}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
