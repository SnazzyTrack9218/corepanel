import Dockerode from 'dockerode'

let _docker: Dockerode | null = null
let _available: boolean | null = null

function getDocker(): Dockerode {
  if (!_docker) {
    const isWin = process.platform === 'win32'
    _docker = isWin
      ? new Dockerode({ socketPath: '//./pipe/docker_engine' })
      : new Dockerode({ socketPath: '/var/run/docker.sock' })
  }
  return _docker
}

export async function isDockerAvailable(): Promise<boolean> {
  if (_available !== null) return _available
  try {
    await getDocker().ping()
    _available = true
  } catch {
    _available = false
  }
  return _available
}

export async function listContainers() {
  if (!(await isDockerAvailable())) return { available: false, containers: [] }
  const containers = await getDocker().listContainers({ all: true })
  return {
    available: true,
    containers: containers.map(c => ({
      id: c.Id,
      name: c.Names[0]?.replace(/^\//, '') ?? c.Id.slice(0, 12),
      image: c.Image,
      status: c.Status,
      state: c.State,
      ports: c.Ports.map(p => `${p.IP ? p.IP + ':' : ''}${p.PublicPort ?? ''}->${p.PrivatePort}/${p.Type}`).filter(Boolean)
    }))
  }
}

export async function startContainer(id: string): Promise<void> {
  await getDocker().getContainer(id).start()
  _available = null
}

export async function stopContainer(id: string): Promise<void> {
  await getDocker().getContainer(id).stop()
}

export async function restartContainer(id: string): Promise<void> {
  await getDocker().getContainer(id).restart()
}

export async function getContainerLogs(id: string, tail = 100): Promise<string> {
  const logs = await getDocker().getContainer(id).logs({
    stdout: true, stderr: true, tail, follow: false
  })
  return logs.toString().replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
}
