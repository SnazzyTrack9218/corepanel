import { create } from 'zustand'

type PingStatus = 'unknown' | 'checking' | 'online' | 'offline'

interface ServerState {
  servers: Server[]
  pingStatus: Record<string, PingStatus>
  sshOutput: Record<string, string>
  setServers: (servers: Server[]) => void
  setPingStatus: (id: string, status: PingStatus) => void
  setSshOutput: (id: string, output: string) => void
}

export const useServersStore = create<ServerState>((set) => ({
  servers: [],
  pingStatus: {},
  sshOutput: {},
  setServers: (servers) => set({ servers }),
  setPingStatus: (id, status) => set(state => ({ pingStatus: { ...state.pingStatus, [id]: status } })),
  setSshOutput: (id, output) => set(state => ({ sshOutput: { ...state.sshOutput, [id]: output } }))
}))
