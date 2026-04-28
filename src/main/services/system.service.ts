import si from 'systeminformation'

export async function getSystemSnapshot() {
  const [cpu, mem, fsSize, net, temp, time, osInfo] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.fsSize(),
    si.networkStats(),
    si.cpuTemperature().catch(() => ({ main: null, cores: [], max: null })),
    si.time(),
    si.osInfo()
  ])

  // Pick primary network interface (first with transfer data or first in list)
  const primaryNet = net.find(n => n.rx_sec > 0 || n.tx_sec > 0) || net[0] || null

  // Filter out system/virtual drives
  const drives = fsSize.filter(d => d.size > 0 && !d.fs.startsWith('tmpfs') && d.mount !== '/dev')

  return {
    cpu: {
      load: Math.round(cpu.currentLoad),
      cores: cpu.cpus?.map(c => Math.round(c.load)) ?? []
    },
    mem: {
      used: mem.used,
      total: mem.total,
      free: mem.free,
      percent: Math.round((mem.used / mem.total) * 100)
    },
    disk: drives.map(d => ({
      fs: d.fs,
      mount: d.mount,
      used: d.used,
      size: d.size,
      percent: Math.round((d.used / d.size) * 100)
    })),
    net: primaryNet
      ? {
          iface: primaryNet.iface,
          rx: Math.max(0, primaryNet.rx_sec ?? 0),
          tx: Math.max(0, primaryNet.tx_sec ?? 0)
        }
      : null,
    temp: {
      cpu: temp.main ?? null,
      max: temp.max ?? null
    },
    uptime: time.uptime,
    hostname: osInfo.hostname,
    platform: osInfo.platform,
    distro: osInfo.distro
  }
}
