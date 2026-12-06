import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_TECH_DIST } from '../../utils/sampleData'

export default function TechDistribution() {
  return (
    <Card>
      <div className="p-5 border-b border-[#1E2D45] flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F5F9]">Technology Distribution</h2>
          <p className="text-xs text-[#64748B] mt-0.5">Languages across all analysed repos</p>
        </div>
        <Badge color="amber">⚠ Sample Data</Badge>
      </div>

      <div className="p-5 space-y-4">
        {/* Stacked bar */}
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
          {SAMPLE_TECH_DIST.map(({ lang, pct, color }) => (
            <div
              key={lang}
              title={`${lang}: ${pct}%`}
              style={{ width: `${pct}%`, backgroundColor: color }}
              className="transition-all"
            />
          ))}
        </div>

        {/* Legend */}
        <div className="space-y-2.5 pt-1">
          {SAMPLE_TECH_DIST.map(({ lang, pct, color }) => (
            <div key={lang} className="flex items-center gap-3">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="flex-1 text-xs text-[#94A3B8]">{lang}</span>
              <div className="flex items-center gap-2 w-28">
                <div className="flex-1 bg-[#1E2D45] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <span className="text-xs font-semibold text-[#F1F5F9] w-8 text-right">
                  {pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
