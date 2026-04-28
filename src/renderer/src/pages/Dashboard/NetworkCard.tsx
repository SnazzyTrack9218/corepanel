import { useSystemStore } from '../../store/system.store'
import GlassCard from '../../components/ui/GlassCard'
import { ArrowDown, ArrowUp, Wifi } from 'lucide-react'
import { formatNetSpeed } from '../../lib/format'

export default function NetworkCard() {
  const snapshot = useSystemStore(s => s.snapshot)
  if (!snapshot) return null
  const net = snapshot.net

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <Wifi size={14} className="text-[#3b82f6]" />
        <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">Network</span>
        {net && <span className="text-xs text-[#3f3f46] ml-auto">{net.iface}</span>}
      </div>

      {net ? (
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <ArrowDown size={14} className="text-[#22c55e]" />
            <div>
              <p className="text-base font-bold text-[#f4f4f5]">{formatNetSpeed(net.rx)}</p>
              <p className="text-xs text-[#71717a]">Download</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ArrowUp size={14} className="text-[#3b82f6]" />
            <div>
              <p className="text-base font-bold text-[#f4f4f5]">{formatNetSpeed(net.tx)}</p>
              <p className="text-xs text-[#71717a]">Upload</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#71717a]">No network interface detected</p>
      )}
    </GlassCard>
  )
}
