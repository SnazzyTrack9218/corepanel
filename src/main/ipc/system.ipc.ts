import { ipcMain } from 'electron'
import { getSystemSnapshot } from '../services/system.service'

export function registerSystemIpc(): void {
  ipcMain.handle('system:snapshot', () => getSystemSnapshot())
}
