import { registerSystemIpc } from './system.ipc'
import { registerShortcutsIpc } from './shortcuts.ipc'
import { registerFilesIpc } from './files.ipc'
import { registerServersIpc } from './servers.ipc'
import { registerDockerIpc } from './docker.ipc'
import { registerDbIpc } from './db.ipc'

export function registerAllIpc(): void {
  registerSystemIpc()
  registerShortcutsIpc()
  registerFilesIpc()
  registerServersIpc()
  registerDockerIpc()
  registerDbIpc()
}
