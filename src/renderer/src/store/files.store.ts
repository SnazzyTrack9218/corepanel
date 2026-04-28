import { create } from 'zustand'

interface FilesState {
  folder: string | null
  plans: FilePlan[]
  selected: Set<string>
  operations: FileOperation[]
  setFolder: (folder: string | null) => void
  setPlans: (plans: FilePlan[]) => void
  toggleSelected: (id: string) => void
  setAllSelected: (ids: string[], value: boolean) => void
  setOperations: (ops: FileOperation[]) => void
  clearPlans: () => void
}

export const useFilesStore = create<FilesState>((set) => ({
  folder: null,
  plans: [],
  selected: new Set(),
  operations: [],
  setFolder: (folder) => set({ folder }),
  setPlans: (plans) => set({ plans, selected: new Set(plans.map(p => p.id)) }),
  toggleSelected: (id) => set(state => {
    const s = new Set(state.selected)
    s.has(id) ? s.delete(id) : s.add(id)
    return { selected: s }
  }),
  setAllSelected: (ids, value) => set(state => {
    const s = new Set(state.selected)
    ids.forEach(id => value ? s.add(id) : s.delete(id))
    return { selected: s }
  }),
  setOperations: (ops) => set({ operations: ops }),
  clearPlans: () => set({ plans: [], folder: null, selected: new Set() })
}))
