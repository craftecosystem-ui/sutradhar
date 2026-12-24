/** The museum worked in last, for the links of the header outside a museum. */
const KEY = 'sutradhar.museum'
export function lastMuseum(allowed: readonly string[]): string | null {
  let v: string | null = null
  try {
    v = window.localStorage.getItem(KEY)
  } catch {
    /* blocked */
  }
  return v && allowed.includes(v) ? v : (allowed[0] ?? null)
}
export function rememberMuseum(id: string) {
  try {
    window.localStorage.setItem(KEY, id)
  } catch {
    /* blocked */
  }
}
