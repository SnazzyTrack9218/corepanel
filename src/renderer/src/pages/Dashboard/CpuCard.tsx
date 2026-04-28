import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { useSystemStore } from '../../store/system.store'
import GlassCard from '../../components/ui/GlassCard'
import StatBar from '../../components/ui/StatBar'
import { Cpu } from 'lucide-react'

export default function CpuCard() {
  const snapshot = useSystemStore(s => s.snapshot)
  const history  = useSystemStore(s => s.cpuHistory)

  if (!snapshot) return null
  const { load } = snapshot.cpu
  const temp = snapshot.temp.cpu

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-[#22c55e]" />
          <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">CPU</span>
        </div>
        <div className="text-right">
          <span className="text-xl font-bold text-[#f4f4f5]">{load}%</span>
          {temp !== null && (
            <span className="text-xs text-[#71717a] ml-2">{temp.toFixed(0)}°C</span>
          )}
        </div>
      </div>

      <StatBar percent={load} className="mb-3" />

      <div className="h-12">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history.map((p, i) => ({ i, v: p.load }))}>
            <defs>
              <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke="#22c55e"
              strokeWidth={1.5}
              fill="url(#cpuGrad)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}
