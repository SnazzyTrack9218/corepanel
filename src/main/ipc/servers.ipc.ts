import { ipcMain } from 'electron'
import {
  getServers, addServer, deleteServer,
  getSshCommands, addSshCommand, deleteSshCommand,
  uuidv4
} from '../services/db.service'
import { pingHost } from '../services/ping.service'
import { execSshCommand } from '../services/ssh.service'

export function registerServersIpc(): void {
  ipcMain.handle('servers:list', () => getServers())

  ipcMain.handle('servers:add', (_, server) => {
    addServer({ ...server, id: server.id || uuidv4() })
  })

  ipcMain.handle('servers:delete', (_, id: string) => deleteServer(id))

  ipcMain.handle('servers:ping', (_, host: string, port: number) => pingHost(host, port))

  ipcMain.handle('servers:exec', async (_, serverId: string, command: string) => {
    const servers = getServers()
    const server = servers.find(s => s.id === serverId)
    if (!server) throw new Error('Server not found')

    const opts: Parameters<typeof execSshCommand>[0] = {
      host: server.host,
      port: server.port,
      username: server.username ?? 'root'
    }

    if (server.auth_type === 'password' && server.auth_data) {
      opts.password = server.auth_data
    } else if (server.auth_type === 'key' && server.auth_data) {
      opts.privateKeyPath = server.auth_data
    }

    return execSshCommand(opts, command)
  })

  ipcMain.handle('servers:cmds:list', (_, serverId: string) => getSshCommands(serverId))

  ipcMain.handle('servers:cmds:add', (_, cmd) => {
    addSshCommand({ ...cmd, id: cmd.id || uuidv4() })
  })

  ipcMain.handle('servers:cmds:delete', (_, id: string) => deleteSshCommand(id))
}
