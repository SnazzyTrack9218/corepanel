import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close:    () => ipcRenderer.send('window:close')
  },
  system: {
    snapshot: () => ipcRenderer.invoke('system:snapshot')
  },
  shortcuts: {
    launch: (toolId: string) => ipcRenderer.invoke('shortcuts:launch', toolId)
  },
  files: {
    pickFolder: ()               => ipcRenderer.invoke('files:pickFolder'),
    scan:       (path: string)   => ipcRenderer.invoke('files:scan', path),
    execute:    (plans: unknown) => ipcRenderer.invoke('files:execute', plans),
    undo:       (opId: string)   => ipcRenderer.invoke('files:undo', opId),
    history:    ()               => ipcRenderer.invoke('files:history')
  },
  servers: {
    list:       ()                               => ipcRenderer.invoke('servers:list'),
    add:        (s: unknown)                     => ipcRenderer.invoke('servers:add', s),
    delete:     (id: string)                     => ipcRenderer.invoke('servers:delete', id),
    ping:       (host: string, port: number)     => ipcRenderer.invoke('servers:ping', host, port),
    exec:       (serverId: string, cmd: string)  => ipcRenderer.invoke('servers:exec', serverId, cmd),
    cmds: {
      list:   (serverId: string) => ipcRenderer.invoke('servers:cmds:list', serverId),
      add:    (cmd: unknown)     => ipcRenderer.invoke('servers:cmds:add', cmd),
      delete: (id: string)       => ipcRenderer.invoke('servers:cmds:delete', id)
    }
  },
  docker: {
    list:    ()                          => ipcRenderer.invoke('docker:list'),
    start:   (id: string)               => ipcRenderer.invoke('docker:start', id),
    stop:    (id: string)               => ipcRenderer.invoke('docker:stop', id),
    restart: (id: string)               => ipcRenderer.invoke('docker:restart', id),
    logs:    (id: string, tail?: number) => ipcRenderer.invoke('docker:logs', id, tail)
  },
  db: {
    getSetting: (key: string)             => ipcRenderer.invoke('db:getSetting', key),
    setSetting: (key: string, val: string) => ipcRenderer.invoke('db:setSetting', key, val)
  },
  projects: {
    list:   ()             => ipcRenderer.invoke('projects:list'),
    get:    (id: string)   => ipcRenderer.invoke('projects:get', id),
    upsert: (p: unknown)   => ipcRenderer.invoke('projects:upsert', p),
    delete: (id: string)   => ipcRenderer.invoke('projects:delete', id)
  }
})
