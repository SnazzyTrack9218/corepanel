import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import TopBar from './components/layout/TopBar'
import Dashboard from './pages/Dashboard'
import Shortcuts from './pages/Shortcuts'
import FileOrganizer from './pages/FileOrganizer'
import Servers from './pages/Servers'
import Docker from './pages/Docker'
import ProjectBrain from './pages/ProjectBrain'

export default function App() {
  return (
    <MemoryRouter>
      <div className="flex flex-col h-screen bg-[#0a0a0a] text-[#f4f4f5] select-none">
        <TopBar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"      element={<Dashboard />} />
              <Route path="/shortcuts"      element={<Shortcuts />} />
              <Route path="/files"          element={<FileOrganizer />} />
              <Route path="/servers"        element={<Servers />} />
              <Route path="/docker"         element={<Docker />} />
              <Route path="/projects"       element={<ProjectBrain />} />
            </Routes>
          </main>
        </div>
      </div>
    </MemoryRouter>
  )
}
