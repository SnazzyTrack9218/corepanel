import { useEffect, useRef } from 'react'
import { cn } from '../../lib/cn'

interface LogViewerProps {
  content: string
  className?: string
}

export default function LogViewer({ content, className }: LogViewerProps) {
  const ref = useRef<HTMLPreElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [content])

  return (
    <pre
      ref={ref}
      className={cn(
        'font-mono text-xs text-[#a1a1aa] bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-3 overflow-auto whitespace-pre-wrap break-all',
        className
      )}
    >
      {content || <span className="text-[#3f3f46]">No output yet.</span>}
    </pre>
  )
}
