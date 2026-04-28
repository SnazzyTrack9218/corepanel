import { useState, useEffect } from 'react'
import { FolderOpen, ScanSearch, CheckSquare, Square, RotateCcw } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/shared/ConfirmDialog'
import { useFilesStore } from '../../store/files.store'
import { formatBytes, formatDate } from '../../lib/format'

const CATEGORY_COLORS: Record<string, string> = {
  Images: '#3b82f6', Videos: '#a855f7', Audio: '#eab308',
  Documents: '#22c55e', Archives: '#ef4444', Code: '#06b6d4',
  Executables: '#f97316', Other: '#71717a'
}

export default function FileOrganizer() {
  const { folder, plans, selected, operations, setFolder, setPlans, toggleSelected, setAllSelected, setOperations, clearPlans } = useFilesStore()
  const [scanning, setScanning] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [undoTarget, setUndoTarget] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<string | null>(null)

  useEffect(() => {
    window.api.files.history().then(setOperations).catch(() => {})
  }, [])

  const pickFolder = async () => {
    const path = await window.api.files.pickFolder()
    if (!path) return
    setFolder(path)
    setScanning(true)
    setLastResult(null)
    try {
      const p = await window.api.files.scan(path)
      setPlans(p)
    } catch (e) {
      setLastResult(`Scan error: ${(e as Error).message}`)
    } finally {
      setScanning(false)
    }
  }

  const execute = async () => {
    const toMove = plans.filter(p => selected.has(p.id))
    if (toMove.length === 0) return
    setExecuting(true)
    setLastResult(null)
    try {
      const result = await window.api.files.execute(toMove)
      setLastResult(`Moved ${result.moved} files. ${result.failed > 0 ? `${result.failed} failed.` : ''}`)
      clearPlans()
      const ops = await window.api.files.history()
      setOperations(ops)
    } catch (e) {
      setLastResult(`Error: ${(e as Error).message}`)
    } finally {
      setExecuting(false)
    }
  }

  const undo = async (opId: string) => {
    try {
      const result = await window.api.files.undo(opId)
      setLastResult(`Restored ${result.restored} files.`)
      const ops = await window.api.files.history()
      setOperations(ops)
    } catch (e) {
      setLastResult(`Undo error: ${(e as Error).message}`)
    } finally {
      setUndoTarget(null)
    }
  }

  const allIds = plans.map(p => p.id)
  const allChecked = allIds.length > 0 && allIds.every(id => selected.has(id))
  const selectedCount = plans.filter(p => selected.has(p.id)).length

  return (
    <div className="space-y-4">
      <h1 className="text-base font-semibold text-[#f4f4f5]">File Organizer</h1>
      <p className="text-xs text-[#71717a]">Scan a folder and preview before moving anything. Files are never deleted.</p>

      <div className="flex items-center gap-3">
        <Button variant="primary" onClick={pickFolder} disabled={scanning}>
          <FolderOpen size={14} />
          {scanning ? 'Scanning...' : 'Choose Folder'}
        </Button>
        {folder && <span className="text-xs text-[#71717a] truncate max-w-xs">{folder}</span>}
      </div>

      {lastResult && (
        <div className="text-xs text-[#22c55e] bg-[#22c55e]/5 border border-[#22c55e]/20 rounded-lg px-3 py-2">
          {lastResult}
        </div>
      )}

      {plans.length > 0 && (
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <ScanSearch size={14} className="text-[#22c55e]" />
              <span className="text-sm font-medium text-[#f4f4f5]">{plans.length} files found</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAllSelected(allIds, !allChecked)}
                className="flex items-center gap-1 text-xs text-[#71717a] hover:text-[#f4f4f5] transition-colors"
              >
                {allChecked ? <CheckSquare size={12} /> : <Square size={12} />}
                {allChecked ? 'Deselect all' : 'Select all'}
              </button>
              <Button
                variant="primary"
                size="sm"
                disabled={selectedCount === 0 || executing}
                onClick={() => setConfirmOpen(true)}
              >
                Move {selectedCount} files
              </Button>
            </div>
          </div>

          <div className="space-y-1 max-h-80 overflow-y-auto">
            {plans.map(plan => (
              <div
                key={plan.id}
                onClick={() => toggleSelected(plan.id)}
                className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-[#1a1a1a] cursor-pointer transition-colors"
              >
                <div className="w-4 flex-shrink-0">
                  {selected.has(plan.id)
                    ? <CheckSquare size={14} className="text-[#22c55e]" />
                    : <Square size={14} className="text-[#3f3f46]" />}
                </div>
                <span
                  className="text-xs font-medium px-1.5 py-0.5 rounded"
                  style={{ color: CATEGORY_COLORS[plan.category] ?? '#71717a', backgroundColor: `${CATEGORY_COLORS[plan.category]}15` }}
                >
                  {plan.category}
                </span>
                <span className="text-xs text-[#f4f4f5] flex-1 truncate">{plan.filename}</span>
                <span className="text-xs text-[#71717a] flex-shrink-0">{formatBytes(plan.sizeByte)}</span>
                <span className="text-xs text-[#3f3f46] flex-shrink-0 max-w-32 truncate">→ {plan.category}/</span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {operations.length > 0 && (
        <GlassCard title="History">
          <div className="space-y-2">
            {operations.slice(0, 10).map(op => (
              <div key={op.id} className="flex items-center justify-between py-1">
                <div>
                  <p className="text-xs text-[#f4f4f5]">{op.folder_path.split(/[/\\]/).slice(-1)[0] || op.folder_path}</p>
                  <p className="text-xs text-[#71717a]">{op.file_count} files · {formatDate(op.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    op.status === 'completed' ? 'bg-[#22c55e]/10 text-[#22c55e]' :
                    op.status === 'undone' ? 'bg-[#71717a]/10 text-[#71717a]' :
                    'bg-[#eab308]/10 text-[#eab308]'
                  }`}>{op.status}</span>
                  {op.status === 'completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setUndoTarget(op.id)}
                    >
                      <RotateCcw size={12} /> Undo
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={execute}
        title="Move Files"
        message={`Move ${selectedCount} files into categorized subfolders? This can be undone.`}
        confirmLabel="Move Files"
      />

      <ConfirmDialog
        open={undoTarget !== null}
        onClose={() => setUndoTarget(null)}
        onConfirm={() => undoTarget && undo(undoTarget)}
        title="Undo File Move"
        message="Restore all files from this operation back to their original location?"
        confirmLabel="Restore Files"
      />
    </div>
  )
}
