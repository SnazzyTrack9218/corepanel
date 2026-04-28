import { ipcMain } from 'electron'
import { exec } from 'child_process'

const TOOLS: Record<string, string> = {
  taskManager:    'taskmgr',
  deviceManager:  'devmgmt.msc',
  startupApps:    'ms-settings:startupapps',
  diskCleanup:    'cleanmgr',
  installedApps:  'ms-settings:appsfeatures',
  services:       'services.msc',
  eventViewer:    'eventvwr',
  firewall:       'wf.msc',
  diskManagement: 'diskmgmt.msc',
  systemInfo:     'msinfo32',
  resourceMonitor:'perfmon /res',
  envVariables:   'rundll32 sysdm.cpl,EditEnvironmentVariables',
  powerOptions:   'control /name Microsoft.PowerOptions',
  networkSettings:'ms-settings:network'
}

export function registerShortcutsIpc(): void {
  ipcMain.handle('shortcuts:launch', (_, toolId: string) => {
    const cmd = TOOLS[toolId]
    if (!cmd) throw new Error(`Unknown tool: ${toolId}`)
    exec(cmd)
  })
}
