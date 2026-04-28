import { ipcMain } from 'electron'
import { getSetting, setSetting, getProjects, getProject, upsertProject, deleteProject, uuidv4 } from '../services/db.service'

export function registerDbIpc(): void {
  ipcMain.handle('db:getSetting', (_, key: string) => getSetting(key))
  ipcMain.handle('db:setSetting', (_, key: string, value: string) => setSetting(key, value))
  ipcMain.handle('projects:list', () => getProjects())
  ipcMain.handle('projects:get', (_, id: string) => getProject(id))
  ipcMain.handle('projects:upsert', (_, p) => upsertProject({ ...p, id: p.id || uuidv4() }))
  ipcMain.handle('projects:delete', (_, id: string) => deleteProject(id))
}
