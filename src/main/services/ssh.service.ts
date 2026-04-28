import { Client } from 'ssh2'
import { readFileSync } from 'fs'

export interface SshConnectOptions {
  host: string
  port: number
  username: string
  password?: string
  privateKeyPath?: string
}

export interface SshResult {
  stdout: string
  stderr: string
  code: number
  error?: string
}

export function execSshCommand(opts: SshConnectOptions, command: string): Promise<SshResult> {
  return new Promise(resolve => {
    const conn = new Client()
    let stdout = ''
    let stderr = ''

    const connectConfig: Record<string, unknown> = {
      host: opts.host,
      port: opts.port,
      username: opts.username,
      readyTimeout: 10000
    }

    if (opts.password) {
      connectConfig.password = opts.password
    } else if (opts.privateKeyPath) {
      try {
        connectConfig.privateKey = readFileSync(opts.privateKeyPath)
      } catch {
        resolve({ stdout: '', stderr: 'Cannot read private key file', code: -1, error: 'Cannot read private key file' })
        return
      }
    }

    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) {
          conn.end()
          resolve({ stdout: '', stderr: err.message, code: -1, error: err.message })
          return
        }
        stream.on('data', (chunk: Buffer) => {
          stdout += chunk.toString()
          if (stdout.length > 50000) stdout = stdout.slice(-50000)
        })
        stream.stderr.on('data', (chunk: Buffer) => {
          stderr += chunk.toString()
        })
        stream.on('close', (code: number) => {
          conn.end()
          resolve({ stdout, stderr, code })
        })
      })
    })

    conn.on('error', (err) => {
      resolve({ stdout: '', stderr: err.message, code: -1, error: err.message })
    })

    conn.connect(connectConfig as Parameters<typeof conn.connect>[0])
  })
}
