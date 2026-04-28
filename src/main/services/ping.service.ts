import net from 'net'

export function pingHost(host: string, port = 22, timeoutMs = 3000): Promise<boolean> {
  return new Promise(resolve => {
    const socket = new net.Socket()
    let resolved = false
    const done = (result: boolean) => {
      if (!resolved) { resolved = true; socket.destroy(); resolve(result) }
    }
    socket.setTimeout(timeoutMs)
    socket.connect(port, host, () => done(true))
    socket.on('error', () => done(false))
    socket.on('timeout', () => done(false))
  })
}
