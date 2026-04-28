import { create } from 'zustand'

interface ProjectsState {
  projects: Project[]
  selected: Project | null
  setProjects: (projects: Project[]) => void
  setSelected: (project: Project | null) => void
  updateSelected: (fields: Partial<Project>) => void
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: [],
  selected: null,
  setProjects: (projects) => set({ projects }),
  setSelected: (selected) => set({ selected }),
  updateSelected: (fields) => set(state => ({
    selected: state.selected ? { ...state.selected, ...fields } : null
  }))
}))
