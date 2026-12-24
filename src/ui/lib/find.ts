/** How well a name fits what was typed: beginning, then beginning of a word, then inside, then letters in order. -1: not at all. */
export function score(text: string, q: string): number {
  const t = text.toLowerCase()
  const w = q.trim().toLowerCase()
  if (!w) return 1
  const i = t.indexOf(w)
  if (i === 0) return 100 - Math.min(t.length, 50) / 10
  if (i > 0) return (/[\s\-_/·(]/.test(t[i - 1]) ? 80 : 60) - Math.min(i, 100) / 10
  let from = 0
  let gaps = 0
  for (const c of w) {
    const f = t.indexOf(c, from)
    if (f < 0) return -1
    gaps += f - from
    from = f + 1
  }
  return Math.max(0, 30 - gaps * 3) || -1
}
export function best<T>(list: readonly T[], q: string, text: (x: T) => string, most = 50, least = 0): T[] {
  return list
    .map((x, i) => ({ x, i, s: score(text(x), q) }))
    .filter((r) => r.s > least)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, most)
    .map((r) => r.x)
}
/** Which row the arrow keys go to; -1 stands for "none yet". */
export function step(now: number, key: string, count: number): number {
  if (!count) return -1
  if (key === 'ArrowDown') return now < 0 ? 0 : (now + 1) % count
  if (key === 'ArrowUp') return now <= 0 ? count - 1 : now - 1
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return now
}
