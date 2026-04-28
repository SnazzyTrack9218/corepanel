import { cn } from '../../lib/cn'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  title?: string
}

export default function GlassCard({ children, className, title }: GlassCardProps) {
  return (
    <div className={cn(
      'bg-[#111111] border border-[#1a1a1a] rounded-xl p-4',
      className
    )}>
      {title && (
        <p className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-3">{title}</p>
      )}
      {children}
    </div>
  )
}
