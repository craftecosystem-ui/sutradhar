/** Times as people say them. */
const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const clock = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const DAY = 86_400_000
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

export function when(iso: string | null | undefined, now = new Date()): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const days = Math.round((midnight(now) - midnight(d)) / DAY)
  const at = clock.format(d)
  if (days === 0) return 'today, ' + at
  if (days === 1) return 'yesterday, ' + at
  if (days === -1) return 'tomorrow, ' + at
  return day.format(d) + ', ' + at
}
/** At the beginning of a sentence: "Today, 9:32 pm". */
export const capital = (s: string) => s.slice(0, 1).toUpperCase() + s.slice(1)
export const dayOf = (iso: string | null | undefined) => (iso && !Number.isNaN(Date.parse(iso)) ? day.format(new Date(iso)) : '')
/** A day without an hour, "2026-12-29": the same day in every time zone. */
export const dateOf = (d: string | null | undefined) => dayOf(d && d.length === 10 ? d + 'T12:00' : d)
export const count = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`
export function size(bytes: number): string {
  if (bytes < 1000) return bytes + ' bytes'
  if (bytes < 1e6) return Math.round(bytes / 1e3) + ' kB'
  return (bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0) + ' MB'
}
/** The next nine in the evening, on this person's clock. */
export function tonight(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21)
  if (d.getTime() - now.getTime() < 60_000) d.setDate(d.getDate() + 1)
  return d
}
/** Tomorrow at nine in the morning. */
export const tomorrow = (now = new Date()): Date => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9)
/** How long somebody stayed, from seconds. */
export const stay = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min${Math.round(s % 60) ? ` ${Math.round(s % 60)} s` : ''}`)
