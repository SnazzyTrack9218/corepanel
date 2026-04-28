import { cn } from '../../lib/cn'

type Status = 'online' | 'offline' | 'checking' | 'unknown'

interface StatusDotProps {
  status: Status
  className?: string
}

const colors: Record<Status, string> = {
  online:   'bg-[#22c55e]',
  offline:  'bg-[#ef4444]',
  checking: 'bg-[#eab308] animate-pulse',
  unknown:  'bg-[#3f3f46]'
}

export default function StatusDot({ status, className }: StatusDotProps) {
  return (
    <span className={cn('inline-block w-2 h-2 rounded-full flex-shrink-0', colors[status], className)} />
  )
}
