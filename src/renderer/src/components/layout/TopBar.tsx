import { Minus, Square, X } from 'lucide-react'

export default function TopBar() {
  return (
    <div
      className="flex items-center justify-between h-10 px-4 bg-[#0a0a0a] border-b border-[#1a1a1a] flex-shrink-0"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
        <span className="text-xs font-semibold tracking-widest text-[#71717a] uppercase">CorePanel</span>
      </div>

      <div
        className="flex items-center gap-1"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          onClick={() => window.api.window.minimize()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-[#1a1a1a] text-[#71717a] hover:text-[#f4f4f5] transition-colors"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={() => window.api.window.maximize()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-[#1a1a1a] text-[#71717a] hover:text-[#f4f4f5] transition-colors"
        >
          <Square size={12} />
        </button>
        <button
          onClick={() => window.api.window.close()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-[#ef4444] text-[#71717a] hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
