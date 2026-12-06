import { Package, AlertTriangle, ShieldCheck, Layers, Terminal, Boxes } from 'lucide-react'
import StatCard from '../ui/StatCard'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { SAMPLE_TECH_SUMMARY, SAMPLE_LANGUAGES } from '../../utils/sampleTechData'

export default function TechSummaryCards() {
  const s = SAMPLE_TECH_SUMMARY

  return (
    <div className="space-y-4">
      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Package}      label="Total Deps"      value={s.totalDependencies} iconColor="#6366F1" />
        <StatCard icon={Boxes}        label="Production"      value={s.productionDeps}    iconColor="#38BDF8" />
        <StatCard icon={Layers}       label="Dev Only"        value={s.devDeps}           iconColor="#A78BFA" />
        <StatCard icon={Boxes}        label="Peer Deps"       value={s.peerDeps}          iconColor="#94A3B8" />
        <StatCard
          icon={AlertTriangle}
          label="Outdated"
          value={s.outdatedDeps}
          iconColor={s.outdatedDeps > 0 ? '#FBBF24' : '#34D399'}
        />
        <StatCard
          icon={ShieldCheck}
          label="Vulnerabilities"
          value={s.vulnerabilities}
          iconColor={s.vulnerabilities === 0 ? '#34D399' : '#EF4444'}
        />
      </div>

      {/* Meta card row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Terminal size={14} className="text-[#6366F1]" />
            <span className="text-xs font-semibold text-[#F1F5F9]">Runtime</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[#64748B]">Node.js</span>
              <span className="text-[#F1F5F9] font-mono">{s.nodeVersion}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#64748B]">Package manager</span>
              <span className="text-[#F1F5F9] font-mono">{s.packageManager}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="text-xs font-semibold text-[#F1F5F9]">Licenses</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {s.licenseTypes.map((lic) => (
              <Badge key={lic} color="green">{lic}</Badge>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Package size={14} className="text-[#38BDF8]" />
            <span className="text-xs font-semibold text-[#F1F5F9]">Top Languages</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_LANGUAGES.slice(0, 4).map(({ name, color }) => (
              <span key={name} className="flex items-center gap-1 text-[10px] text-[#94A3B8]">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                {name}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
