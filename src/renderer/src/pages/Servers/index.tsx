import { useEffect, useState } from 'react'
import { Plus, Trash2, Terminal, RefreshCw } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/shared/ConfirmDialog'
import LogViewer from '../../components/shared/LogViewer'
import StatusDot from '../../components/ui/StatusDot'
import { useServersStore } from '../../store/servers.store'
import { useServerPing } from '../../hooks/useServerPing'
import { v4 as uuidv4 } from 'uuid'

interface AddForm {
  label: string; host: string; port: string; username: string
  auth_type: 'password' | 'key' | 'none'; auth_data: string; notes: string
}

const BLANK: AddForm = { label: '', host: '', port: '22', username: 'root', auth_type: 'none', auth_data: '', notes: '' }

export default function Servers() {
  const { servers, pingStatus, sshOutput, setServers, setSshOutput } = useServersStore()
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState<AddForm>(BLANK)
  const [deleteTarget, setDeleteTarget] = useState<Server | null>(null)
  const [cmdsOpen, setCmdsOpen] = useState<string | null>(null)
  const [cmds, setCmds] = useState<SshCommand[]>([])
  const [newCmd, setNewCmd] = useState({ label: '', command: '' })
  const [cmdConfirm, setCmdConfirm] = useState<{ serverId: string; cmd: string; label: string } | null>(null)
  const [running, setRunning] = useState<string | null>(null)

  useServerPing()

  useEffect(() => {
    window.api.servers.list().then(setServers).catch(() => {})
  }, [])

  useEffect(() => {
    if (cmdsOpen) window.api.servers.cmds.list(cmdsOpen).then(setCmds).catch(() => {})
  }, [cmdsOpen])

  const addServer = async () => {
    if (!form.label || !form.host) return
    const server: NewServer = {
      id: uuidv4(), label: form.label, host: form.host,
      port: parseInt(form.port) || 22, username: form.username || null,
      auth_type: form.auth_type,
      auth_data: form.auth_data || null, notes: form.notes || null
    }
    await window.api.servers.add(server)
    setServers(await window.api.servers.list())
    setForm(BLANK)
    setAddOpen(false)
  }

  const deleteServer = async (id: string) => {
    await window.api.servers.delete(id)
    setServers(await window.api.servers.list())
    setDeleteTarget(null)
  }

  const addCmd = async () => {
    if (!cmdsOpen || !newCmd.label || !newCmd.command) return
    await window.api.servers.cmds.add({ id: uuidv4(), server_id: cmdsOpen, label: newCmd.label, command: newCmd.command })
    setCmds(await window.api.servers.cmds.list(cmdsOpen))
    setNewCmd({ label: '', command: '' })
  }

  const deleteCmd = async (id: string) => {
    await window.api.servers.cmds.delete(id)
    if (cmdsOpen) setCmds(await window.api.servers.cmds.list(cmdsOpen))
  }

  const execCmd = async (serverId: string, command: string) => {
    setRunning(serverId)
    setSshOutput(serverId, 'Running...')
    try {
      const result = await window.api.servers.exec(serverId, command)
      setSshOutput(serverId, result.stdout + (result.stderr ? `\nSTDERR: ${result.stderr}` : '') || '(no output)')
    } catch (e) {
      setSshOutput(serverId, `Error: ${(e as Error).message}`)
    } finally {
      setRunning(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-[#f4f4f5]">Servers</h1>
        <Button variant="primary" onClick={() => setAddOpen(true)}>
          <Plus size={14} /> Add Server
        </Button>
      </div>

      {servers.length === 0 ? (
        <div className="text-center py-16 text-[#71717a] text-sm">
          No servers added yet. Click "Add Server" to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {servers.map(server => (
            <GlassCard key={server.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <StatusDot status={pingStatus[server.id] ?? 'unknown'} />
                  <div>
                    <p className="text-sm font-semibold text-[#f4f4f5]">{server.label}</p>
                    <p className="text-xs text-[#71717a]">{server.username ? `${server.username}@` : ''}{server.host}:{server.port}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setCmdsOpen(server.id)}>
                    <Terminal size={12} /> Commands
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(server)}>
                    <Trash2 size={12} />
                  </Button>
                </div>
              </div>

              {sshOutput[server.id] && (
                <LogViewer content={sshOutput[server.id]} className="h-24 mt-2" />
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {/* Add Server Modal */}
      <Modal open={addOpen} onClose={() => { setAddOpen(false); setForm(BLANK) }} title="Add Server">
        <div className="space-y-3">
          {(['label:Label', 'host:Hostname / IP', 'port:Port', 'username:Username'] as const).map(f => {
            const [key, label] = f.split(':')
            return (
              <div key={key}>
                <label className="block text-xs text-[#71717a] mb-1">{label}</label>
                <input
                  className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#f4f4f5] outline-none focus:border-[#22c55e]/50"
                  value={form[key as keyof AddForm]}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={key === 'port' ? '22' : ''}
                />
              </div>
            )
          })}
          <div>
            <label className="block text-xs text-[#71717a] mb-1">Auth Type</label>
            <select
              className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#f4f4f5] outline-none"
              value={form.auth_type}
              onChange={e => setForm(prev => ({ ...prev, auth_type: e.target.value as AddForm['auth_type'] }))}
            >
              <option value="none">None</option>
              <option value="password">Password</option>
              <option value="key">Private Key Path</option>
            </select>
          </div>
          {form.auth_type !== 'none' && (
            <div>
              <label className="block text-xs text-[#71717a] mb-1">
                {form.auth_type === 'password' ? 'Password' : 'Key File Path'}
              </label>
              <input
                type={form.auth_type === 'password' ? 'password' : 'text'}
                className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#f4f4f5] outline-none focus:border-[#22c55e]/50"
                value={form.auth_data}
                onChange={e => setForm(prev => ({ ...prev, auth_data: e.target.value }))}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={addServer} disabled={!form.label || !form.host}>Add Server</Button>
          </div>
        </div>
      </Modal>

      {/* SSH Commands Modal */}
      <Modal
        open={cmdsOpen !== null}
        onClose={() => setCmdsOpen(null)}
        title={servers.find(s => s.id === cmdsOpen)?.label ?? 'Commands'}
        className="max-w-xl"
      >
        <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
          {cmds.length === 0 && <p className="text-xs text-[#71717a]">No saved commands yet.</p>}
          {cmds.map(cmd => (
            <div key={cmd.id} className="flex items-center gap-2">
              <div className="flex-1">
                <p className="text-xs font-medium text-[#f4f4f5]">{cmd.label}</p>
                <p className="text-xs text-[#71717a] font-mono">{cmd.command}</p>
              </div>
              <Button
                variant="primary" size="sm"
                disabled={running === cmdsOpen}
                onClick={() => setCmdConfirm({ serverId: cmdsOpen!, cmd: cmd.command, label: cmd.label })}
              >
                <RefreshCw size={10} /> Run
              </Button>
              <Button variant="danger" size="sm" onClick={() => deleteCmd(cmd.id)}>
                <Trash2 size={10} />
              </Button>
            </div>
          ))}
        </div>

        <div className="border-t border-[#1a1a1a] pt-3 space-y-2">
          <p className="text-xs text-[#71717a]">Add command</p>
          <input
            className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-xs text-[#f4f4f5] outline-none"
            placeholder="Label"
            value={newCmd.label}
            onChange={e => setNewCmd(p => ({ ...p, label: e.target.value }))}
          />
          <input
            className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-xs text-[#f4f4f5] font-mono outline-none"
            placeholder="command to run"
            value={newCmd.command}
            onChange={e => setNewCmd(p => ({ ...p, command: e.target.value }))}
          />
          <Button variant="primary" size="sm" onClick={addCmd} disabled={!newCmd.label || !newCmd.command}>
            Save Command
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteServer(deleteTarget.id)}
        title="Delete Server"
        message={`Remove "${deleteTarget?.label}" from CorePanel? SSH credentials will be deleted.`}
        confirmLabel="Delete"
        danger
      />

      <ConfirmDialog
        open={cmdConfirm !== null}
        onClose={() => setCmdConfirm(null)}
        onConfirm={() => cmdConfirm && execCmd(cmdConfirm.serverId, cmdConfirm.cmd)}
        title={`Run: ${cmdConfirm?.label}`}
        message={`Execute the following command on the server?\n\n${cmdConfirm?.cmd}`}
        confirmLabel="Run Command"
      />
    </div>
  )
}
