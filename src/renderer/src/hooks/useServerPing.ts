import { useEffect } from 'react'
import { useServersStore } from '../store/servers.store'

export function useServerPing(intervalMs = 10000): void {
  const servers = useServersStore(s => s.servers)
  const setPingStatus = useServersStore(s => s.setPingStatus)

  useEffect(() => {
    if (servers.length === 0) return

    const ping = async (server: Server) => {
      setPingStatus(server.id, 'checking')
      const online = await window.api.servers.ping(server.host, server.port).catch(() => false)
      setPingStatus(server.id, online ? 'online' : 'offline')
    }

    servers.forEach(ping)
    const id = setInterval(() => servers.forEach(ping), intervalMs)
    return () => clearInterval(id)
  }, [servers, intervalMs, setPingStatus])
}
