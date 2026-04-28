import { useSystemStore } from '../../store/system.store'
import GlassCard from '../../components/ui/GlassCard'
import { Clock } from 'lucide-react'
import { formatUptime } from '../../lib/format'

export default function UptimeCard() {
  const snapshot = useSystemStore(s => s.snapshot)
  if (!snapshot) return null

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-3">
        <Clock size={14} className="text-[#a855f7]" />
        <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">Uptime</span>
      </div>
      <p className="text-xl font-bold text-[#f4f4f5]">{formatUptime(snapshot.uptime)}</p>
      <p className="text-xs text-[#71717a] mt-1">{snapshot.platform} · {snapshot.distro}</p>
    </GlassCard>
  )
}
