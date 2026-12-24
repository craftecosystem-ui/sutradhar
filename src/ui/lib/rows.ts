/** The arithmetic of long tables: which rows are drawn, and which are chosen. Tested without a browser. */
export interface Part {
  from: number
  to: number
  /** Height left empty above and below, so that the scroll bar tells the truth. */
  above: number
  below: number
}
export function part(count: number, rowHeight: number, scrolled: number, seen: number, spare = 12): Part {
  const from = Math.max(0, Math.min(count, Math.floor(Math.max(0, scrolled) / rowHeight)) - spare)
  const to = Math.min(count, Math.ceil((Math.max(0, scrolled) + seen) / rowHeight) + spare)
  return { from: Math.min(from, to), to, above: Math.min(from, to) * rowHeight, below: (count - to) * rowHeight }
}
/** One box ticked; with Shift, all from the last one ticked to this one. */
export function tick(chosen: ReadonlySet<string>, ids: readonly string[], id: string, on: boolean, last: string | null, shift: boolean): Set<string> {
  const out = new Set(chosen)
  const a = shift && last !== null ? ids.indexOf(last) : -1
  const b = ids.indexOf(id)
  const span = a >= 0 && b >= 0 ? ids.slice(Math.min(a, b), Math.max(a, b) + 1) : [id]
  for (const x of span) {
    if (on) out.add(x)
    else out.delete(x)
  }
  return out
}
