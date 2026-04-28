import {
  Activity, Settings, HardDrive, Play, Package, Shield,
  AlertTriangle, Database, Zap, Info, Network, Cog
} from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'

interface Tool {
  id: string
  label: string
  description: string
  icon: React.ElementType
  color: string
}

const TOOLS: Tool[] = [
  { id: 'taskManager',    label: 'Task Manager',     description: 'Processes, performance & startup',   icon: Activity,    color: '#22c55e' },
  { id: 'deviceManager',  label: 'Device Manager',   description: 'Drivers & hardware devices',         icon: Settings,    color: '#3b82f6' },
  { id: 'startupApps',    label: 'Startup Apps',     description: 'Control startup programs',           icon: Play,        color: '#eab308' },
  { id: 'diskCleanup',    label: 'Disk Cleanup',     description: 'Free up disk space',                 icon: HardDrive,   color: '#a855f7' },
  { id: 'installedApps',  label: 'Installed Apps',   description: 'Manage installed programs',          icon: Package,     color: '#3b82f6' },
  { id: 'services',       label: 'Services',         description: 'Windows background services',        icon: Cog,         color: '#71717a' },
  { id: 'eventViewer',    label: 'Event Viewer',     description: 'System logs & events',               icon: AlertTriangle, color: '#ef4444' },
  { id: 'firewall',       label: 'Firewall',         description: 'Windows Defender Firewall',          icon: Shield,      color: '#22c55e' },
  { id: 'diskManagement', label: 'Disk Management',  description: 'Partitions & volumes',               icon: Database,    color: '#eab308' },
  { id: 'systemInfo',     label: 'System Info',      description: 'Full hardware & software info',      icon: Info,        color: '#3b82f6' },
  { id: 'resourceMonitor',label: 'Resource Monitor', description: 'Detailed CPU/RAM/disk/network',      icon: Zap,         color: '#22c55e' },
  { id: 'networkSettings',label: 'Network Settings', description: 'Wi-Fi, ethernet & adapters',         icon: Network,     color: '#3b82f6' },
]

export default function Shortcuts() {
  const launch = (id: string) => window.api.shortcuts.launch(id).catch(console.error)

  return (
    <div className="space-y-4">
      <h1 className="text-base font-semibold text-[#f4f4f5]">Windows Tools</h1>
      <p className="text-xs text-[#71717a]">Quick access to system utilities and settings.</p>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        {TOOLS.map(tool => (
          <button
            key={tool.id}
            onClick={() => launch(tool.id)}
            className="bg-[#111111] border border-[#1a1a1a] rounded-xl p-4 text-left hover:border-[#2a2a2a] hover:bg-[#161616] transition-all duration-150 cursor-pointer group"
          >
            <tool.icon size={20} style={{ color: tool.color }} className="mb-2.5 group-hover:scale-110 transition-transform" />
            <p className="text-sm font-medium text-[#f4f4f5] mb-0.5">{tool.label}</p>
            <p className="text-xs text-[#71717a] leading-relaxed">{tool.description}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
