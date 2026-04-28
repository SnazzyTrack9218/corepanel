import { useEffect } from 'react'
import { useDockerStore } from '../store/docker.store'

export function useDockerContainers(intervalMs = 5000): void {
  const setResult = useDockerStore(s => s.setResult)
  const setLoading = useDockerStore(s => s.setLoading)

  useEffect(() => {
    let active = true
    const fetch = async () => {
      if (!active) return
      setLoading(true)
      try {
        const result = await window.api.docker.list()
        if (active) setResult(result)
      } catch {
        if (active) setResult({ available: false, containers: [] })
      }
    }
    fetch()
    const id = setInterval(fetch, intervalMs)
    return () => { active = false; clearInterval(id) }
  }, [intervalMs, setResult, setLoading])
}
