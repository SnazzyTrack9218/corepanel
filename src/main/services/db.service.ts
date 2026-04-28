import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { SCHEMA_SQL } from '../db/schema'
import { v4 as uuidv4 } from 'uuid'

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  const dbPath = join(app.getPath('userData'), 'corepanel.db')
  _db = new Database(dbPath)
  _db.exec(SCHEMA_SQL)
  return _db
}

// Settings
export const getSetting = (key: string): string | undefined =>
  (_db!.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined)?.value

export const setSetting = (key: string, value: string): void => {
  _db!.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime("now"))').run(key, value)
}

// Servers
export interface Server {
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

export const getServers = (): Server[] =>
  _db!.prepare('SELECT * FROM servers ORDER BY created_at').all() as Server[]

export const addServer = (s: Omit<Server, 'created_at'>): void => {
  _db!.prepare(
    'INSERT INTO servers (id,label,host,port,username,auth_type,auth_data,notes) VALUES (@id,@label,@host,@port,@username,@auth_type,@auth_data,@notes)'
  ).run(s)
}

export const deleteServer = (id: string): void => {
  _db!.prepare('DELETE FROM servers WHERE id = ?').run(id)
}

// SSH Commands
export interface SshCommand {
  id: string
  server_id: string
  label: string
  command: string
  created_at: string
}

export const getSshCommands = (serverId: string): SshCommand[] =>
  _db!.prepare('SELECT * FROM ssh_commands WHERE server_id = ? ORDER BY created_at').all(serverId) as SshCommand[]

export const addSshCommand = (cmd: Omit<SshCommand, 'created_at'>): void => {
  _db!.prepare('INSERT INTO ssh_commands (id,server_id,label,command) VALUES (@id,@server_id,@label,@command)').run(cmd)
}

export const deleteSshCommand = (id: string): void => {
  _db!.prepare('DELETE FROM ssh_commands WHERE id = ?').run(id)
}

// File Operations
export interface FileOperation {
  id: string
  folder_path: string
  status: 'completed' | 'undone' | 'partial'
  file_count: number
  manifest: string
  created_at: string
}

export const getFileOperations = (): FileOperation[] =>
  _db!.prepare('SELECT * FROM file_operations ORDER BY created_at DESC LIMIT 50').all() as FileOperation[]

export const addFileOperation = (op: Omit<FileOperation, 'created_at'>): void => {
  _db!.prepare(
    'INSERT INTO file_operations (id,folder_path,status,file_count,manifest) VALUES (@id,@folder_path,@status,@file_count,@manifest)'
  ).run(op)
}

export const updateFileOperationStatus = (id: string, status: 'completed' | 'undone' | 'partial'): void => {
  _db!.prepare('UPDATE file_operations SET status = ? WHERE id = ?').run(status, id)
}

// Projects
export interface Project {
  id: string
  name: string
  description: string
  tech_stack: string
  goals: string
  rules: string
  notes: string
  file_structure: string
  created_at: string
  updated_at: string
}

export const getProjects = (): Project[] =>
  _db!.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all() as Project[]

export const getProject = (id: string): Project | undefined =>
  _db!.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Project | undefined

export const upsertProject = (p: Omit<Project, 'created_at' | 'updated_at'>): void => {
  _db!.prepare(`
    INSERT INTO projects (id,name,description,tech_stack,goals,rules,notes,file_structure)
    VALUES (@id,@name,@description,@tech_stack,@goals,@rules,@notes,@file_structure)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, description=excluded.description, tech_stack=excluded.tech_stack,
      goals=excluded.goals, rules=excluded.rules, notes=excluded.notes,
      file_structure=excluded.file_structure, updated_at=datetime('now')
  `).run(p)
}

export const deleteProject = (id: string): void => {
  _db!.prepare('DELETE FROM projects WHERE id = ?').run(id)
}

export { uuidv4 }
