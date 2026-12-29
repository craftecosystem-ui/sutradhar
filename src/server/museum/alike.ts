/** Things with one name in a list of what was found: each says what the others do not. */
export interface Named { id: string; title: string; line: string }
/** The first of `tells` that is different for each of those with the same name and line; at last the id. */
export function apart<T extends Named>(found: readonly T[], tells: readonly ((x: T) => string | undefined)[]): T[] {
  const same = Map.groupBy(found, (x) => `${x.title.trim().toLowerCase()}\n${x.line}`)
  return found.map((x) => {
    const all = same.get(`${x.title.trim().toLowerCase()}\n${x.line}`)!
    if (all.length < 2) return x
    const said: string[] = []
    for (const tell of tells) {
      const mine = tell(x)
      if (!mine) continue
      if (!said.includes(mine)) said.push(mine)
      const text = (y: T) => tells.slice(0, tells.indexOf(tell) + 1).map((f) => f(y) ?? '').join('\n')
      if (all.filter((y) => text(y) === text(x)).length === 1) return { ...x, line: `${said.join(', ')}, ${x.line}` }
    }
    return { ...x, line: `${[...said, x.id].join(', ')}, ${x.line}` }
  })
}
/** The room that lies nearest and has another name. */
export function beside(room: { id: string; name: string; level: string; outline: readonly (readonly (readonly number[])[])[] }, all: readonly (typeof room)[]): string | undefined {
  const mid = (r: typeof room) => { const p = r.outline[0] ?? []; return [p.reduce((n, q) => n + q[0], 0) / (p.length || 1), p.reduce((n, q) => n + q[1], 0) / (p.length || 1)] }
  const [x, z] = mid(room)
  return all.filter((r) => r.level === room.level && r.name !== room.name).map((r) => { const [a, b] = mid(r); return { name: r.name, far: Math.hypot(a - x, b - z) } }).sort((a, b) => a.far - b.far)[0]?.name
}
