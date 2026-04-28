import { useSystemStats } from '../../hooks/useSystemStats'
import { useSystemStore } from '../../store/system.store'
import CpuCard from './CpuCard'
import RamCard from './RamCard'
import DiskCard from './DiskCard'
import NetworkCard from './NetworkCard'
import UptimeCard from './UptimeCard'

export default function Dashboard() {
  useSystemStats(2000)
  const snapshot = useSystemStore(s => s.snapshot)

  if (!snapshot) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[#71717a]">Loading system info...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-base font-semibold text-[#f4f4f5]">
        {snapshot.hostname}
        <span className="text-xs font-normal text-[#71717a] ml-2">{snapshot.distro}</span>
      </h1>

      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        <CpuCard />
        <RamCard />
        <UptimeCard />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <DiskCard />
        <NetworkCard />
      </div>
    </div>
  )
}
