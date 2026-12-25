/** Days as "2026-12-31", without hours and without places, so that no clock can move one. Tested without a browser. */
export type Day = string
const DAY = 86_400_000
const of = (d: Day) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)))
const to = (t: number): Day => new Date(t).toISOString().slice(0, 10)
export const make = (y: number, m: number, d: number): Day | null => {
  const t = new Date(Date.UTC(y, m - 1, d))
  return y > 999 && y < 10_000 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? to(t.getTime()) : null
}
export const isDay = (v: string) => /^\d{4}-\d\d-\d\d$/.test(v) && make(Number(v.slice(0, 4)), Number(v.slice(5, 7)), Number(v.slice(8, 10))) === v
/** This person's today, by their own clock. */
export const today = (now = new Date()): Day => make(now.getFullYear(), now.getMonth() + 1, now.getDate()) as Day
export const plus = (d: Day, n: number): Day => to(of(d) + n * DAY)
/** The same day some months on; the 31st becomes the last where there is none. */
export function months(d: Day, n: number): Day {
  const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)) - 1 + n
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return to(Date.UTC(y, m, Math.min(Number(d.slice(8, 10)), last)))
}
export const apart = (a: Day, b: Day) => Math.round((of(b) - of(a)) / DAY)
/** 0 is Monday. */
export const weekday = (d: Day) => (new Date(of(d)).getUTCDay() + 6) % 7
export const monday = (d: Day) => plus(d, -weekday(d))
/** Six weeks from the Monday before the first, so that the page never changes its height. */
export const page = (month: Day): Day[] => {
  const from = monday(month.slice(0, 8) + '01')
  return Array.from({ length: 42 }, (_, i) => plus(from, i))
}
const words = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { ...o, timeZone: 'UTC' })
const short = words({ day: 'numeric', month: 'short', year: 'numeric' }), full = words({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), month = words({ month: 'long', year: 'numeric' })
export const sayDay = (d: Day) => (isDay(d) ? short.format(of(d)) : d)
export const sayFull = (d: Day) => full.format(of(d))
export const sayMonth = (d: Day) => month.format(of(d))
export const MONTHS = Array.from({ length: 12 }, (_, i) => words({ month: 'short' }).format(Date.UTC(2026, i, 1)))
const LONG = Array.from({ length: 12 }, (_, i) => words({ month: 'long' }).format(Date.UTC(2026, i, 1)).toLowerCase())
export const WEEK = Array.from({ length: 7 }, (_, i) => ({ short: words({ weekday: 'short' }).format(Date.UTC(2026, 0, 5 + i)), long: words({ weekday: 'long' }).format(Date.UTC(2026, 0, 5 + i)) }))

/** What a person writes: 31/12/2026, 31.12., 31 Dec, Dec 31, 2026-12-31, today, tomorrow, +7. Day before month, as in India. */
export function readDay(text: string, now: Day = today()): Day | null {
  const t = text.trim().toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/,/g, ' ').replace(/\s+/g, ' ')
  if (t === 'today') return now
  if (t === 'tomorrow') return plus(now, 1)
  if (t === 'yesterday') return plus(now, -1)
  const on = /^([+-]\d{1,4})( days?)?$/.exec(t)
  if (on) return plus(now, Number(on[1]))
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t)
  if (iso) return make(Number(iso[1]), Number(iso[2]), Number(iso[3]))
  const year = (y: string | undefined) => (!y ? Number(now.slice(0, 4)) : y.length === 2 ? 2000 + Number(y) : Number(y))
  const f = /^(\d{1,2})[./\- ](\d{1,2})(?:[./\- ](\d{4}|\d{2})?)?$/.exec(t)
  if (f) return make(year(f[3]), Number(f[2]), Number(f[1]))
  const w = /^(\d{1,2})[ .\-]*([a-z]{3,})[ .\-]*(\d{4}|\d{2})?$/.exec(t), v = /^([a-z]{3,})[ .]*(\d{1,2})(?: (\d{4}))?$/.exec(t)
  const [d, name, y] = w ? [w[1], w[2], w[3]] : v ? [v[2], v[1], v[3]] : []
  const m = name ? LONG.findIndex((x) => x.startsWith(name.slice(0, 4) === 'sept' ? 'sep' : name)) : -1
  return m >= 0 && d ? make(year(y), m + 1, Number(d)) : null
}
/** "21:00" of 9 pm, 9.30pm, 21, 2130, 9:30. */
export function readTime(text: string): string | null {
  const m = /^(\d{1,2})(?:[:. ]?(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/.exec(text.trim().toLowerCase())
  if (!m) return null
  let h = Number(m[1])
  const min = Number(m[2] ?? 0)
  if (m[3]) {
    if (h < 1 || h > 12) return null
    h = (h % 12) + (m[3].startsWith('p') ? 12 : 0)
  }
  return h < 24 && min < 60 ? `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}` : null
}
export const sayTime = (t: string) => {
  const h = Number(t.slice(0, 2))
  return `${h % 12 || 12}:${t.slice(3, 5)} ${h < 12 ? 'am' : 'pm'}`
}
