import { readdirSync, statSync, renameSync, existsSync, mkdirSync } from 'fs'
import { join, extname, basename } from 'path'
import {
  addFileOperation, updateFileOperationStatus, getFileOperations, uuidv4
} from './db.service'

const CATEGORIES: Record<string, string[]> = {
  Images:      ['jpg','jpeg','png','gif','webp','svg','bmp','ico','tiff','heic','raw','cr2','nef'],
  Videos:      ['mp4','mkv','mov','avi','wmv','flv','m4v','webm','ts','m2ts'],
  Audio:       ['mp3','flac','wav','aac','ogg','m4a','opus','wma'],
  Documents:   ['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','md','csv','odt','rtf','epub'],
  Archives:    ['zip','7z','rar','tar','gz','bz2','xz','tar.gz','tar.bz2'],
  Code:        ['js','ts','py','go','rs','java','c','cpp','h','cs','html','css','json','yaml','yml','toml','sh','bat','ps1'],
  Executables: ['exe','msi','dmg','deb','AppImage','apk','pkg'],
}

export interface FilePlan {
  id: string
  source: string
  dest: string
  category: string
  sizeByte: number
  filename: string
}

function categorize(ext: string): string {
  const e = ext.toLowerCase().replace(/^\./, '')
  for (const [cat, exts] of Object.entries(CATEGORIES)) {
    if (exts.includes(e)) return cat
  }
  return 'Other'
}

function safeDestPath(destDir: string, filename: string): string {
  let dest = join(destDir, filename)
  if (!existsSync(dest)) return dest
  const ext = extname(filename)
  const base = basename(filename, ext)
  let i = 1
  while (existsSync(dest)) {
    dest = join(destDir, `${base}_${i}${ext}`)
    i++
  }
  return dest
}

export function scanFolder(folderPath: string): FilePlan[] {
  const entries = readdirSync(folderPath, { withFileTypes: true })
  const plans: FilePlan[] = []

  for (const entry of entries) {
    if (!entry.isFile()) continue
    if (entry.name.startsWith('.')) continue

    const source = join(folderPath, entry.name)
    const ext = extname(entry.name)
    const category = categorize(ext)
    const destDir = join(folderPath, category)
    const dest = safeDestPath(destDir, entry.name)

    let sizeByte = 0
    try { sizeByte = statSync(source).size } catch { continue }

    plans.push({ id: uuidv4(), source, dest, category, sizeByte, filename: entry.name })
  }

  return plans
}

export interface ExecutionResult {
  operationId: string
  moved: number
  failed: number
  errors: string[]
}

export function executePlan(plans: FilePlan[]): ExecutionResult {
  const operationId = uuidv4()
  const manifest: { source: string; dest: string }[] = []
  let moved = 0
  const errors: string[] = []

  // Create all category dirs first
  const dirs = new Set(plans.map(p => require('path').dirname(p.dest)))
  for (const dir of dirs) {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  }

  for (const plan of plans) {
    try {
      renameSync(plan.source, plan.dest)
      manifest.push({ source: plan.source, dest: plan.dest })
      moved++
    } catch (err) {
      errors.push(`Failed to move ${plan.filename}: ${(err as Error).message}`)
    }
  }

  addFileOperation({
    id: operationId,
    folder_path: plans[0]?.source ? require('path').dirname(plans[0].source) : '',
    status: errors.length > 0 && moved === 0 ? 'partial' : 'completed',
    file_count: moved,
    manifest: JSON.stringify(manifest)
  })

  return { operationId, moved, failed: errors.length, errors }
}

export function undoOperation(operationId: string): { restored: number; errors: string[] } {
  const ops = getFileOperations()
  const op = ops.find(o => o.id === operationId)
  if (!op) throw new Error('Operation not found')

  const manifest: { source: string; dest: string }[] = JSON.parse(op.manifest)
  let restored = 0
  const errors: string[] = []

  for (const item of [...manifest].reverse()) {
    try {
      if (existsSync(item.dest)) {
        renameSync(item.dest, item.source)
        restored++
      }
    } catch (err) {
      errors.push(`Failed to restore ${item.source}: ${(err as Error).message}`)
    }
  }

  updateFileOperationStatus(operationId, 'undone')
  return { restored, errors }
}
