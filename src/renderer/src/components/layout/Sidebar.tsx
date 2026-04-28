import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Wrench, FolderOpen, Server, Container, Brain
} from 'lucide-react'
import { cn } from '../../lib/cn'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/shortcuts',  icon: Wrench,          label: 'Tools' },
  { to: '/files',      icon: FolderOpen,       label: 'Files' },
  { to: '/servers',    icon: Server,           label: 'Servers' },
  { to: '/docker',     icon: Container,        label: 'Docker' },
  { to: '/projects',   icon: Brain,            label: 'AI Brain' },
]

export default function Sidebar() {
  return (
    <aside className="w-16 flex flex-col items-center py-4 gap-1 bg-[#0a0a0a] border-r border-[#1a1a1a] flex-shrink-0">
      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          className={({ isActive }) =>
            cn(
              'w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-150',
              isActive
                ? 'bg-[#22c55e]/10 text-[#22c55e]'
                : 'text-[#71717a] hover:text-[#f4f4f5] hover:bg-[#1a1a1a]'
            )
          }
        >
          <Icon size={18} />
        </NavLink>
      ))}
    </aside>
  )
}
