import { ipcMain, dialog, BrowserWindow } from 'electron'
import { scanFolder, executePlan, undoOperation } from '../services/file-organizer.service'
import { getFileOperations } from '../services/db.service'

export function registerFilesIpc(): void {
  ipcMain.handle('files:pickFolder', async () => {
    const win = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win!, { properties: ['openDirectory'] })
    return result.filePaths[0] ?? null
  })

  ipcMain.handle('files:scan', (_, path: string) => scanFolder(path))

  ipcMain.handle('files:execute', (_, plans) => executePlan(plans))

  ipcMain.handle('files:undo', (_, operationId: string) => undoOperation(operationId))

  ipcMain.handle('files:history', () => getFileOperations())
}
