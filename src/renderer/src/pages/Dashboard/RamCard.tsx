import { useSystemStore } from '../../store/system.store'
import GlassCard from '../../components/ui/GlassCard'
import StatBar from '../../components/ui/StatBar'
import { MemoryStick } from 'lucide-react'
import { formatBytes } from '../../lib/format'

export default function RamCard() {
  const snapshot = useSystemStore(s => s.snapshot)
  if (!snapshot) return null
  const { used, total, percent } = snapshot.mem

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MemoryStick size={14} className="text-[#3b82f6]" />
          <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">RAM</span>
        </div>
        <span className="text-xl font-bold text-[#f4f4f5]">{percent}%</span>
      </div>
      <StatBar percent={percent} className="mb-3" />
      <p className="text-xs text-[#71717a]">
        {formatBytes(used)} used / {formatBytes(total)}
      </p>
    </GlassCard>
  )
}
