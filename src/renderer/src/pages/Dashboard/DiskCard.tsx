import { useSystemStore } from '../../store/system.store'
import GlassCard from '../../components/ui/GlassCard'
import StatBar from '../../components/ui/StatBar'
import { HardDrive } from 'lucide-react'
import { formatBytes } from '../../lib/format'

export default function DiskCard() {
  const snapshot = useSystemStore(s => s.snapshot)
  if (!snapshot) return null

  const drives = snapshot.disk.slice(0, 4)

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-3">
        <HardDrive size={14} className="text-[#eab308]" />
        <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">Storage</span>
      </div>
      <div className="space-y-3">
        {drives.map(d => (
          <div key={d.mount}>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-[#f4f4f5] font-medium">{d.mount}</span>
              <span className="text-xs text-[#71717a]">
                {formatBytes(d.size - d.used)} free / {formatBytes(d.size)}
              </span>
            </div>
            <StatBar percent={d.percent} />
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
