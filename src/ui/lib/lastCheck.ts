/** When the museum was last checked from this computer, and what came of it. The server keeps no such list; the screen says "you checked". */
export interface LastCheck {
  at: string
  /** Kinds of things to look at. */
  kinds: number
  /** Of these, how many stop publishing. */
  stops: number
}
const key = (museum: string) => 'sutradhar.checked:' + museum
export function keepCheck(museum: string, c: LastCheck) {
  try {
    localStorage.setItem(key(museum), JSON.stringify(c))
  } catch {
    /* the browser keeps nothing: then nothing is said of it */
  }
}
export function lastCheck(museum: string): LastCheck | null {
  try {
    const c = JSON.parse(localStorage.getItem(key(museum)) ?? 'null') as LastCheck | null
    return c && typeof c.at === 'string' && Number.isFinite(c.kinds) ? c : null
  } catch {
    return null
  }
}
