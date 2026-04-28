import { create } from 'zustand'

interface DockerState {
  available: boolean
  containers: ContainerInfo[]
  loading: boolean
  setResult: (result: DockerListResult) => void
  setLoading: (loading: boolean) => void
}

export const useDockerStore = create<DockerState>((set) => ({
  available: false,
  containers: [],
  loading: false,
  setResult: ({ available, containers }) => set({ available, containers, loading: false }),
  setLoading: (loading) => set({ loading })
}))
