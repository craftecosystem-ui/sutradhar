/** Cells as a spreadsheet gives and takes them. Tested without a browser. */
export interface Spot { r: number; c: number }
export interface Area { top: number; bottom: number; left: number; right: number }
export const area = (a: Spot, b: Spot): Area => ({ top: Math.min(a.r, b.r), bottom: Math.max(a.r, b.r), left: Math.min(a.c, b.c), right: Math.max(a.c, b.c) })
export const within = (x: Area, r: number, c: number) => r >= x.top && r <= x.bottom && c >= x.left && c <= x.right

/** Lines and tabs; a cell with a line, a tab or a quote in it stands in quotes, as every spreadsheet writes it. */
export const toSheet = (rows: readonly (readonly string[])[]) => rows.map((l) => l.map((x) => (/[\t\n\r"]/.test(x) ? `"${x.replaceAll('"', '""')}"` : x)).join('\t')).join('\n')
export function fromSheet(text: string): string[][] {
  const out: string[][] = [[]]
  let cell = '', quoted = false, begun = false
  const end = () => { out[out.length - 1].push(cell); cell = ''; begun = false }
  for (let i = 0; i < text.length; i++) {
    const x = text[i]
    if (quoted) {
      if (x !== '"') cell += x
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (x === '"' && !begun) quoted = begun = true
    else if (x === '\t') end()
    else if (x === '\n' || x === '\r') { if (x === '\r' && text[i + 1] === '\n') i++; end(); out.push([]) }
    else { cell += x; begun = true }
  }
  end()
  // the line that a spreadsheet ends with is no line
  if (out.length > 1 && out[out.length - 1].length === 1 && !out[out.length - 1][0]) out.pop()
  return out
}
/** Where each pasted cell goes: from the first chosen one on; a single cell, or a block that fits several times, fills the whole choice. */
export function spread(block: readonly (readonly string[])[], to: Area, rows: number, columns: number): (Spot & { text: string })[] {
  const h = block.length, w = Math.max(...block.map((l) => l.length)), high = to.bottom - to.top + 1, wide = to.right - to.left + 1
  const down = high % h === 0 ? high : h, over = wide % w === 0 ? wide : w
  const out: (Spot & { text: string })[] = []
  for (let r = 0; r < down && to.top + r < rows; r++) for (let c = 0; c < over && to.left + c < columns; c++) { const text = block[r % h][c % w]; if (text !== undefined) out.push({ r: to.top + r, c: to.left + c, text }) }
  return out
}
/** Moves one of a list to another place. */
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list], [x] = out.splice(from, 1)
  out.splice(Math.max(0, Math.min(out.length, to)), 0, x)
  return out
}
