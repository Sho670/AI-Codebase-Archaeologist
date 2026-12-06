import { CheckCircle2, AlertCircle } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_FRAMEWORKS } from '../../utils/sampleTechData'

const confidenceBadge = {
  high:   { color: 'green',  label: 'High confidence' },
  medium: { color: 'amber',  label: 'Medium confidence' },
  low:    { color: 'slate',  label: 'Low confidence' },
}

export default function FrameworksPanel() {
  return (
    <Card>
      <div className="p-5 border-b border-[#1E2D45]">
        <h2 className="text-sm font-semibold text-[#F1F5F9]">Detected Frameworks & Tools</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{SAMPLE_FRAMEWORKS.length} frameworks and toolchain entries detected</p>
      </div>

      <div className="p-5 grid sm:grid-cols-2 gap-4">
        {SAMPLE_FRAMEWORKS.map((fw) => {
          const { color: badgeColor, label: confLabel } = confidenceBadge[fw.confidence] ?? confidenceBadge.low

          return (
            <div
              key={fw.id}
              className="flex items-start gap-3 p-4 rounded-xl border border-[#1E2D45] hover:border-[#6366F1]/30 transition-colors"
              style={{ backgroundColor: fw.bgColor }}
            >
              {/* Color dot */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: `${fw.color}25`, border: `1px solid ${fw.color}40` }}
              >
                <span
                  className="text-xs font-black"
                  style={{ color: fw.color }}
                >
                  {fw.name.slice(0, 2).toUpperCase()}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-[#F1F5F9]">{fw.name}</span>
                  <span className="text-[10px] font-mono text-[#64748B] bg-[#1E2D45] px-1.5 py-0.5 rounded">
                    v{fw.version}
                  </span>
                </div>

                <p className="text-xs text-[#64748B] leading-relaxed">{fw.description}</p>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge color={badgeColor}>
                    <CheckCircle2 size={9} />
                    {confLabel}
                  </Badge>
                  <span className="text-[10px] text-[#64748B] bg-[#172033] px-2 py-0.5 rounded-full border border-[#1E2D45]">
                    {fw.category}
                  </span>
                </div>

                <div className="pt-1 space-y-0.5">
                  {fw.detectedBy.map((signal) => (
                    <div key={signal} className="flex items-center gap-1.5 text-[10px] text-[#64748B]">
                      <AlertCircle size={9} className="text-[#6366F1] shrink-0" />
                      {signal}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
