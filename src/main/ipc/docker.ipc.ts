import { ipcMain } from 'electron'
import {
  listContainers,
  startContainer,
  stopContainer,
  restartContainer,
  getContainerLogs
} from '../services/docker.service'

export function registerDockerIpc(): void {
  ipcMain.handle('docker:list', () => listContainers())
  ipcMain.handle('docker:start', (_, id: string) => startContainer(id))
  ipcMain.handle('docker:stop', (_, id: string) => stopContainer(id))
  ipcMain.handle('docker:restart', (_, id: string) => restartContainer(id))
  ipcMain.handle('docker:logs', (_, id: string, tail?: number) => getContainerLogs(id, tail))
}
