import Card from '../ui/Card'
import { SAMPLE_LANGUAGES } from '../../utils/sampleTechData'

export default function LanguagesPanel() {
  const total = SAMPLE_LANGUAGES.reduce((s, l) => s + l.files, 0)

  return (
    <Card>
      <div className="p-5 border-b border-[#1E2D45]">
        <h2 className="text-sm font-semibold text-[#F1F5F9]">Programming Languages</h2>
        <p className="text-xs text-[#64748B] mt-0.5">Distribution across all analysed files</p>
      </div>

      {/* Stacked bar */}
      <div className="px-5 pt-5">
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mb-5">
          {SAMPLE_LANGUAGES.map(({ lang, pct, color }) => (
            <div
              key={lang}
              title={`${lang}: ${pct}%`}
              style={{ width: `${pct}%`, backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="px-5 pb-5 space-y-3">
        {SAMPLE_LANGUAGES.map(({ name, pct, color, files, size, trend }) => (
          <div key={name} className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-[#F1F5F9]">{name}</span>
                <div className="flex items-center gap-2">
                  {trend !== null && (
                    <span className={`text-[10px] font-semibold ${
                      trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-red-400' : 'text-[#64748B]'
                    }`}>
                      {trend > 0 ? `+${trend}%` : trend === 0 ? '—' : `${trend}%`}
                    </span>
                  )}
                  <span className="text-xs font-bold text-[#F1F5F9] w-9 text-right">{pct}%</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-[#1E2D45] rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[10px] text-[#64748B]">{files} files</span>
                <span className="text-[10px] text-[#64748B]">{size}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-5 pb-4 text-[10px] text-[#64748B] border-t border-[#1E2D45] pt-3">
        {total.toLocaleString()} total files analysed
      </div>
    </Card>
  )
}
