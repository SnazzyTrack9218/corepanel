import { useEffect } from 'react'
import { useSystemStore } from '../store/system.store'

export function useSystemStats(intervalMs = 2000): void {
  const setSnapshot = useSystemStore(s => s.setSnapshot)

  useEffect(() => {
    let active = true
    const fetch = async () => {
      if (!active) return
      try {
        const snap = await window.api.system.snapshot()
        if (active) setSnapshot(snap)
      } catch { /* ignore */ }
    }
    fetch()
    const id = setInterval(fetch, intervalMs)
    return () => { active = false; clearInterval(id) }
  }, [intervalMs, setSnapshot])
}
