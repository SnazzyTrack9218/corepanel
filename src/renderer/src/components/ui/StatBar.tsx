import { cn } from '../../lib/cn'

interface StatBarProps {
  percent: number
  className?: string
}

function barColor(pct: number): string {
  if (pct >= 90) return 'bg-[#ef4444]'
  if (pct >= 70) return 'bg-[#eab308]'
  return 'bg-[#22c55e]'
}

export default function StatBar({ percent, className }: StatBarProps) {
  const clamped = Math.min(100, Math.max(0, percent))
  return (
    <div className={cn('h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', barColor(clamped))}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
