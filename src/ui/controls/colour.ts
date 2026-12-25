/** Colours as "#rrggbb" and as hue 0-360, fullness and brightness 0-1. Tested without a browser. */
export interface Hsv { h: number; s: number; v: number }
/** "#c33", "CC3333", "rgb(204, 51, 51)" → "#cc3333". */
export function readColour(text: string): string | null {
  const t = text.trim().toLowerCase()
  const x = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t)
  if (x) return '#' + (x[1].length === 3 ? [...x[1]].map((c) => c + c).join('') : x[1])
  const r = /^(?:rgb\()?\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/.exec(t)
  return r && r.slice(1).every((n) => Number(n) < 256) ? '#' + r.slice(1).map((n) => Number(n).toString(16).padStart(2, '0')).join('') : null
}
export function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const v = Math.max(r, g, b), d = v - Math.min(r, g, b)
  const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: h * 60, s: v ? d / v : 0, v }
}
export function toHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0')
  }
  return '#' + f(5) + f(3) + f(1)
}
/** Another hue. A grey or a black takes on enough of it to be seen; anything else keeps its fullness and brightness. */
export const tint = (c: Hsv, h: number): Hsv => (c.s < 0.02 || c.v < 0.08 ? { h, s: Math.max(c.s, 0.6), v: Math.max(c.v, 0.5) } : { ...c, h })
/** Each name up to its hue. */
const HUES: [number, string][] = [[14, 'red'], [44, 'orange'], [68, 'yellow'], [95, 'lime green'], [150, 'green'], [172, 'sea green'], [192, 'turquoise'], [210, 'sky blue'], [252, 'blue'], [288, 'violet'], [320, 'magenta'], [345, 'pink'], [361, 'red']]
/** For those who do not see it: "dark dull blue". */
export function sayColour(hex: string): string {
  const { h, s, v } = toHsv(hex)
  if (v < 0.08) return 'black'
  if (s < 0.08) return v > 0.95 ? 'white' : v > 0.66 ? 'light grey' : v > 0.33 ? 'grey' : 'dark grey'
  return [v < 0.45 ? 'dark' : s < 0.4 && v > 0.75 ? 'light' : '', s < 0.4 && v <= 0.75 ? 'dull' : '', HUES.find(([to]) => h < to)?.[1]].filter(Boolean).join(' ')
}
