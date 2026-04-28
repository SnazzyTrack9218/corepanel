import { useState } from 'react'
import { Play, Square, RefreshCw, FileText, AlertCircle } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/shared/ConfirmDialog'
import LogViewer from '../../components/shared/LogViewer'
import { useDockerStore } from '../../store/docker.store'
import { useDockerContainers } from '../../hooks/useDockerContainers'

type ActionTarget = { id: string; name: string; action: 'stop' | 'restart' }

const STATE_COLORS: Record<string, string> = {
  running: '#22c55e', exited: '#ef4444', paused: '#eab308',
  restarting: '#eab308', created: '#71717a', dead: '#ef4444'
}

export default function Docker() {
  useDockerContainers(5000)
  const { available, containers, loading } = useDockerStore()
  const [actionTarget, setActionTarget] = useState<ActionTarget | null>(null)
  const [logsTarget, setLogsTarget] = useState<ContainerInfo | null>(null)
  const [logs, setLogs] = useState('')
  const [tailSize, setTailSize] = useState(100)
  const [busy, setBusy] = useState<string | null>(null)

  const fetchLogs = async (container: ContainerInfo, tail: number) => {
    setLogsTarget(container)
    setLogs('')
    try {
      const l = await window.api.docker.logs(container.id, tail)
      setLogs(l)
    } catch (e) {
      setLogs(`Error: ${(e as Error).message}`)
    }
  }

  const execAction = async () => {
    if (!actionTarget) return
    setBusy(actionTarget.id)
    try {
      if (actionTarget.action === 'stop') await window.api.docker.stop(actionTarget.id)
      else await window.api.docker.restart(actionTarget.id)
    } catch { /* show error in next poll */ }
    setBusy(null)
    setActionTarget(null)
  }

  const start = async (id: string) => {
    setBusy(id)
    await window.api.docker.start(id).catch(() => {})
    setBusy(null)
  }

  if (!available && !loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-base font-semibold text-[#f4f4f5]">Docker</h1>
        <div className="flex items-center gap-3 bg-[#111111] border border-[#1a1a1a] rounded-xl p-5">
          <AlertCircle size={18} className="text-[#eab308] flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-[#f4f4f5]">Docker not available</p>
            <p className="text-xs text-[#71717a]">Make sure Docker Desktop is running, then come back.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-[#f4f4f5]">Docker</h1>
        <span className="text-xs text-[#71717a]">{containers.length} containers</span>
      </div>

      {containers.length === 0 && !loading ? (
        <div className="text-center py-16 text-[#71717a] text-sm">No containers found.</div>
      ) : (
        <div className="space-y-2">
          {containers.map(c => (
            <GlassCard key={c.id}>
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: STATE_COLORS[c.state] ?? '#71717a' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#f4f4f5] truncate">{c.name}</p>
                  <p className="text-xs text-[#71717a] truncate">
                    {c.image}
                    {c.ports.length > 0 && (
                      <span className="ml-2 text-[#3f3f46]">{c.ports.slice(0, 2).join(', ')}</span>
                    )}
                  </p>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ color: STATE_COLORS[c.state], backgroundColor: `${STATE_COLORS[c.state]}15` }}
                >
                  {c.state}
                </span>
                <div className="flex gap-1 flex-shrink-0">
                  {c.state !== 'running' && (
                    <Button variant="success" size="sm" onClick={() => start(c.id)} disabled={busy === c.id}>
                      <Play size={10} />
                    </Button>
                  )}
                  {c.state === 'running' && (
                    <Button variant="danger" size="sm" onClick={() => setActionTarget({ id: c.id, name: c.name, action: 'stop' })} disabled={busy === c.id}>
                      <Square size={10} />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setActionTarget({ id: c.id, name: c.name, action: 'restart' })} disabled={busy === c.id}>
                    <RefreshCw size={10} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => fetchLogs(c, tailSize)}>
                    <FileText size={10} />
                  </Button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={actionTarget !== null}
        onClose={() => setActionTarget(null)}
        onConfirm={execAction}
        title={actionTarget?.action === 'stop' ? 'Stop Container' : 'Restart Container'}
        message={`${actionTarget?.action === 'stop' ? 'Stop' : 'Restart'} container "${actionTarget?.name}"?`}
        confirmLabel={actionTarget?.action === 'stop' ? 'Stop' : 'Restart'}
        danger={actionTarget?.action === 'stop'}
      />

      <Modal
        open={logsTarget !== null}
        onClose={() => setLogsTarget(null)}
        title={`Logs — ${logsTarget?.name}`}
        className="max-w-2xl"
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs text-[#71717a]">Tail:</span>
          {[50, 100, 500, 1000].map(n => (
            <button
              key={n}
              onClick={() => { setTailSize(n); if (logsTarget) fetchLogs(logsTarget, n) }}
              className={`text-xs px-2 py-1 rounded ${tailSize === n ? 'bg-[#22c55e]/10 text-[#22c55e]' : 'text-[#71717a] hover:text-[#f4f4f5]'}`}
            >
              {n}
            </button>
          ))}
        </div>
        <LogViewer content={logs} className="h-80" />
      </Modal>
    </div>
  )
}
