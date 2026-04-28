import { create } from 'zustand'

interface CpuPoint { time: number; load: number }

interface SystemState {
  snapshot: SystemSnapshot | null
  cpuHistory: CpuPoint[]
  setSnapshot: (snap: SystemSnapshot) => void
}

export const useSystemStore = create<SystemState>((set) => ({
  snapshot: null,
  cpuHistory: [],
  setSnapshot: (snap) =>
    set(state => ({
      snapshot: snap,
      cpuHistory: [
        ...state.cpuHistory.slice(-59),
        { time: Date.now(), load: snap.cpu.load }
      ]
    }))
}))
