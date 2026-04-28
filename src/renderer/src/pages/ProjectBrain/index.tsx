import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2, Copy, Check, Brain } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/shared/ConfirmDialog'
import { useProjectsStore } from '../../store/projects.store'
import { v4 as uuidv4 } from 'uuid'

function generatePrompt(p: Project): string {
  const stack = (() => {
    try { return JSON.parse(p.tech_stack || '[]').join(', ') } catch { return p.tech_stack }
  })()

  return [
    `You are helping with the project: ${p.name}`,
    '',
    p.description && `## Description\n${p.description}`,
    stack && `## Tech Stack\n${stack}`,
    p.goals && `## Goals\n${p.goals}`,
    p.rules && `## Rules & Conventions\n${p.rules}`,
    p.notes && `## Current Notes / Status\n${p.notes}`,
    p.file_structure && `## File Structure\n\`\`\`\n${p.file_structure}\n\`\`\``,
    '',
    '---',
    'Please keep the above context in mind for all responses. Only fix or change what is explicitly asked.'
  ].filter(l => l !== undefined).join('\n')
}

export default function ProjectBrain() {
  const { projects, selected, setProjects, setSelected, updateSelected } = useProjectsStore()
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)
  const [copied, setCopied] = useState(false)
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null)
  const [stackInput, setStackInput] = useState('')

  useEffect(() => {
    window.api.projects.list().then(setProjects).catch(() => {})
  }, [])

  useEffect(() => {
    if (selected) {
      try { setStackInput(JSON.parse(selected.tech_stack || '[]').join(', ')) }
      catch { setStackInput(selected.tech_stack || '') }
    }
  }, [selected?.id])

  const addProject = async () => {
    const p: Project = {
      id: uuidv4(), name: 'New Project', description: '',
      tech_stack: '[]', goals: '', rules: '', notes: '', file_structure: ''
    }
    await window.api.projects.upsert(p)
    const list = await window.api.projects.list()
    setProjects(list)
    setSelected(list.find(x => x.id === p.id) ?? null)
  }

  const deleteProject = async () => {
    if (!deleteTarget) return
    await window.api.projects.delete(deleteTarget.id)
    const list = await window.api.projects.list()
    setProjects(list)
    setSelected(list[0] ?? null)
    setDeleteTarget(null)
  }

  const save = useCallback((fields: Partial<Project>) => {
    if (!selected) return
    const updated = { ...selected, ...fields }
    updateSelected(fields)
    if (debounceTimer) clearTimeout(debounceTimer)
    const t = setTimeout(() => {
      window.api.projects.upsert(updated).then(() =>
        window.api.projects.list().then(setProjects)
      ).catch(() => {})
    }, 500)
    setDebounceTimer(t)
  }, [selected, debounceTimer, updateSelected, setProjects])

  const handleStackBlur = () => {
    const arr = stackInput.split(',').map(s => s.trim()).filter(Boolean)
    save({ tech_stack: JSON.stringify(arr) })
  }

  const copyPrompt = async () => {
    if (!selected) return
    await navigator.clipboard.writeText(generatePrompt(selected))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex gap-4 h-full -m-6 p-6">
      {/* Sidebar */}
      <div className="w-52 flex-shrink-0 flex flex-col gap-2">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Brain size={14} className="text-[#a855f7]" />
            <span className="text-xs font-medium text-[#71717a] uppercase tracking-wider">Projects</span>
          </div>
          <button
            onClick={addProject}
            className="w-6 h-6 flex items-center justify-center rounded text-[#71717a] hover:text-[#f4f4f5] hover:bg-[#1a1a1a] transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>

        {projects.map(p => (
          <button
            key={p.id}
            onClick={() => setSelected(p)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
              selected?.id === p.id
                ? 'bg-[#a855f7]/10 text-[#a855f7] border border-[#a855f7]/20'
                : 'text-[#71717a] hover:text-[#f4f4f5] hover:bg-[#1a1a1a]'
            }`}
          >
            {p.name}
          </button>
        ))}

        {projects.length === 0 && (
          <p className="text-xs text-[#3f3f46] text-center py-4">No projects yet</p>
        )}
      </div>

      {/* Editor + Preview */}
      {selected ? (
        <div className="flex-1 flex gap-4 min-w-0">
          <div className="flex-1 space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <input
                className="text-base font-semibold text-[#f4f4f5] bg-transparent outline-none border-b border-transparent focus:border-[#2a2a2a] pb-0.5 flex-1"
                value={selected.name}
                onChange={e => save({ name: e.target.value })}
              />
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(selected)}>
                <Trash2 size={12} />
              </Button>
            </div>

            {([
              ['description', 'Description', 3],
              ['tech_stack_input', 'Tech Stack (comma separated)', 1],
              ['goals', 'Goals', 4],
              ['rules', 'Rules & Conventions', 6],
              ['notes', 'Current Notes / Status', 4],
              ['file_structure', 'File Structure', 6]
            ] as [string, string, number][]).map(([field, label, rows]) => (
              <div key={field}>
                <label className="block text-xs text-[#71717a] mb-1">{label}</label>
                {field === 'tech_stack_input' ? (
                  <input
                    className="w-full bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg px-3 py-2 text-xs text-[#f4f4f5] outline-none focus:border-[#2a2a2a]"
                    value={stackInput}
                    onChange={e => setStackInput(e.target.value)}
                    onBlur={handleStackBlur}
                    placeholder="React, Node.js, TypeScript..."
                  />
                ) : (
                  <textarea
                    className="w-full bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg px-3 py-2 text-xs text-[#f4f4f5] outline-none focus:border-[#2a2a2a] resize-none font-mono"
                    rows={rows}
                    value={selected[field as keyof Project] as string ?? ''}
                    onChange={e => save({ [field]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Prompt Preview */}
          <div className="w-80 flex-shrink-0 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#71717a] uppercase tracking-wider">AI Prompt</span>
              <Button variant={copied ? 'success' : 'primary'} size="sm" onClick={copyPrompt}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            <pre className="flex-1 bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-3 text-xs text-[#71717a] font-mono overflow-auto whitespace-pre-wrap leading-relaxed">
              {generatePrompt(selected)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-sm text-[#71717a]">
          Select a project or create a new one
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteProject}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}"? All saved context will be lost.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}
