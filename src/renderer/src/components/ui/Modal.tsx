import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export default function Modal({ open, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={cn(
        'bg-[#111111] border border-[#2a2a2a] rounded-xl shadow-2xl min-w-[320px] max-w-lg w-full mx-4',
        className
      )}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a1a]">
            <span className="font-semibold text-sm">{title}</span>
            <button onClick={onClose} className="text-[#71717a] hover:text-[#f4f4f5] transition-colors">
              <X size={16} />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
