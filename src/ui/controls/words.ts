/** What became other between two texts, word by word. Tested without a browser. */
export interface Bit { kind: 'same' | 'gone' | 'new'; text: string }
const MOST = 1500
/** Words with the space after them; scripts without spaces stay whole. */
const cut = (t: string) => t.match(/\S+\s*|\s+/g) ?? []
export function difference(before: string, after: string): Bit[] {
  if (before === after) return before ? [{ kind: 'same', text: before }] : []
  const a = cut(before), b = cut(after)
  let head = 0, tail = 0
  while (head < a.length && head < b.length && a[head] === b[head]) head++
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++
  const x = a.slice(head, a.length - tail), y = b.slice(head, b.length - tail), out: Bit[] = []
  const put = (kind: Bit['kind'], text: string) => {
    if (!text) return
    const last = out[out.length - 1]
    if (last?.kind === kind) last.text += text
    else out.push({ kind, text })
  }
  put('same', a.slice(0, head).join(''))
  if (x.length > MOST || y.length > MOST) { put('gone', x.join('')); put('new', y.join('')) }
  else {
    // the longest row of words both have, from the end backwards
    const w = y.length + 1, len = new Uint16Array((x.length + 1) * w)
    for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) len[i * w + j] = x[i].trim() === y[j].trim() ? len[(i + 1) * w + j + 1] + 1 : Math.max(len[(i + 1) * w + j], len[i * w + j + 1])
    let i = 0, j = 0
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i].trim() === y[j].trim()) { put('same', y[j]); i++; j++ }
      else if (i < x.length && (j === y.length || len[(i + 1) * w + j] >= len[i * w + j + 1])) put('gone', x[i++])
      else put('new', y[j++])
    }
  }
  put('same', b.slice(b.length - tail).join(''))
  return out
}
/** 75 → "1:15". */
export const clock = (s: number) => {
  const n = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0, h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(n % 60).padStart(2, '0')
}
