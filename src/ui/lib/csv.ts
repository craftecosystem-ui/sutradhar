/**
 * Tables that go out to Excel or a translator and come back. Text that a spreadsheet would run as a formula gets a "'" in
 * front, and loses it on the way in.
 */
const RUNS = /^[=+\-@\t\r]/
const guard = (s: string) => (RUNS.test(s) && !/^[+-]?\d+([.,]\d+)?$/.test(s) ? "'" + s : s)
const open = (s: string) => (s.startsWith("'") && RUNS.test(s.slice(1)) ? s.slice(1) : s)

/** Begins with a mark that tells Excel it is UTF-8. */
export const toCsv = (rows: readonly (readonly string[])[]) => '\ufeff' + rows.map((r) => r.map((c) => { const s = guard(c); return /[",\n\r;]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }).join(',')).join('\r\n') + '\r\n'

/** Comma, or semicolon as Excel writes in some countries; quotes, and line ends inside them. */
export function fromCsv(text: string): string[][] {
  const t = text.replace(/^\ufeff/, '')
  const first = t.slice(0, t.search(/[\r\n]|$/))
  const cut = first.split(';').length > first.split(',').length ? ';' : ','
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const end = () => {
    row.push(open(cell))
    cell = ''
  }
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (t[i + 1] === '"') cell += t[++i]
      else quoted = false
    } else if (c === '"' && !cell) quoted = true
    else if (c === cut) end()
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      end()
      rows.push(row)
      row = []
    } else cell += c
  }
  if (cell || row.length) {
    end()
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim()))
}
export function download(name: string, text: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
