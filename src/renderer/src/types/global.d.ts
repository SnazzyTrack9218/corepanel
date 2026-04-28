export {}

declare global {
  interface Window {
    api: {
      window: {
        minimize: () => void
        maximize: () => void
        close:    () => void
      }
      system: {
        snapshot: () => Promise<SystemSnapshot>
      }
      shortcuts: {
        launch: (toolId: string) => Promise<void>
      }
      files: {
        pickFolder: ()                       => Promise<string | null>
        scan:       (path: string)           => Promise<FilePlan[]>
        execute:    (plans: FilePlan[])      => Promise<ExecutionResult>
        undo:       (opId: string)           => Promise<UndoResult>
        history:    ()                       => Promise<FileOperation[]>
      }
      servers: {
        list:   ()                              => Promise<Server[]>
        add:    (s: NewServer)                  => Promise<void>
        delete: (id: string)                    => Promise<void>
        ping:   (host: string, port: number)    => Promise<boolean>
        exec:   (serverId: string, cmd: string) => Promise<SshResult>
        cmds: {
          list:   (serverId: string)  => Promise<SshCommand[]>
          add:    (cmd: NewSshCommand) => Promise<void>
          delete: (id: string)         => Promise<void>
        }
      }
      docker: {
        list:    ()                           => Promise<DockerListResult>
        start:   (id: string)                 => Promise<void>
        stop:    (id: string)                 => Promise<void>
        restart: (id: string)                 => Promise<void>
        logs:    (id: string, tail?: number)  => Promise<string>
      }
      db: {
        getSetting: (key: string)              => Promise<string | undefined>
        setSetting: (key: string, val: string) => Promise<void>
      }
      projects: {
        list:   ()           => Promise<Project[]>
        get:    (id: string) => Promise<Project | undefined>
        upsert: (p: Project) => Promise<void>
        delete: (id: string) => Promise<void>
      }
    }
  }

  interface SystemSnapshot {
    cpu:      { load: number; cores: number[] }
    mem:      { used: number; total: number; free: number; percent: number }
    disk:     { fs: string; mount: string; used: number; size: number; percent: number }[]
    net:      { iface: string; rx: number; tx: number } | null
    temp:     { cpu: number | null; max: number | null }
    uptime:   number
    hostname: string
    platform: string
    distro:   string
  }

  interface FilePlan {
    id: string
    source: string
    dest: string
    category: string
    sizeByte: number
    filename: string
  }

  interface ExecutionResult {
    operationId: string
    moved: number
    failed: number
    errors: string[]
  }

  interface UndoResult {
    restored: number
    errors: string[]
  }

  interface FileOperation {
    id: string
    folder_path: string
    status: 'completed' | 'undone' | 'partial'
    file_count: number
    manifest: string
    created_at: string
  }

  interface Server {
    id: string
    label: string
    host: string
    port: number
    username: string | null
    auth_type: 'password' | 'key' | 'none'
    auth_data: string | null
    notes: string | null
    created_at: string
  }

  type NewServer = Omit<Server, 'created_at'>

  interface SshCommand {
    id: string
    server_id: string
    label: string
    command: string
    created_at: string
  }

  type NewSshCommand = Omit<SshCommand, 'created_at'>

  interface SshResult {
    stdout: string
    stderr: string
    code: number
    error?: string
  }

  interface ContainerInfo {
    id: string
    name: string
    image: string
    status: string
    state: string
    ports: string[]
  }

  interface DockerListResult {
    available: boolean
    containers: ContainerInfo[]
  }

  interface Project {
    id: string
    name: string
    description: string
    tech_stack: string
    goals: string
    rules: string
    notes: string
    file_structure: string
    created_at?: string
    updated_at?: string
  }
}
