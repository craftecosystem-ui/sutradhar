import 'server-only'

/** At most `max` in `ms`, counted in this process. Against casual abuse, not a promise across servers. */
export function limiter(max: number, ms: number): (key: string) => boolean {
  const seen = new Map<string, { n: number; until: number }>()
  return (key) => {
    const now = Date.now()
    if (seen.size > 5_000) for (const [k, v] of seen) if (v.until <= now) seen.delete(k)
    const s = seen.get(key)
    if (!s || s.until <= now) { seen.set(key, { n: 1, until: now + ms }); return true }
    return ++s.n <= max
  }
}
