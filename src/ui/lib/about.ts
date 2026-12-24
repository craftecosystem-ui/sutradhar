/** What is being looked at now: the agent beside the page is asked about this. Pages say it, and take it back when they go. */
import { useEffect, useSyncExternalStore } from 'react'

export type About = { museum: string; type: string; id: string; title: string; exhibition?: string | null } | { museum: string; room: string; title: string }
let now: About | null = null
const heard = new Set<() => void>()
const put = (a: About | null) => {
  now = a
  heard.forEach((f) => f())
}
export function useSayAbout(a: About | null) {
  const mark = a && JSON.stringify(a)
  useEffect(() => {
    if (!mark) return
    const mine = JSON.parse(mark) as About
    put(mine)
    return () => {
      if (now === mine) put(null)
    }
  }, [mark])
}
/** Said at once by a press, before the page has shown what was pressed. */
export const sayAbout = put
export const useAbout = () => useSyncExternalStore((f) => (heard.add(f), () => void heard.delete(f)), () => now, () => null)
