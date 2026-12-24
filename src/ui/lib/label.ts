/** The rooms' names on the plan: each inside its own room, in as many lines as it needs, upright where the room is narrow, never on another name. Where a name cannot be read stands a number, for the key under the plan. */
type Ring = readonly (readonly number[])[]
interface Space { id: string; name: string; outline: readonly Ring[] }
export interface Placed { id: string; name: string; number?: number; lines: string[]; size: number; upright: boolean; x: number; y: number }
type Box = [x0: number, y0: number, x1: number, y1: number]
const EM = 0.56, HIGH = 1.2, STEPS = 10

/** The rule of the manifest, "nonzero": pieces may lie over one another, and a hole runs the other way round. */
export function inside(rings: readonly Ring[], x: number, y: number): boolean {
  let round = 0
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[i], [bx, by] = r[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) round += by > ay ? 1 : -1
  }
  return round !== 0
}
/** A room of several pieces that lie apart has its name on each: otherwise a piece looks like a room without one. */
export function parts(rooms: readonly Space[]): Space[] {
  return rooms.flatMap((r) => {
    const left = r.outline.map((ring) => ({ rings: [ring] as Ring[], box: boxOf([ring]) }))
    for (let i = 0; i < left.length; i++) for (let j = left.length - 1; j > i; j--) {
      const a = left[i].box, b = left[j].box
      if (a[0] > b[2] || a[2] < b[0] || a[1] > b[3] || a[3] < b[1]) continue
      // their boxes meet; do they?
      const meets = (p: Ring[], q: Ring[]) => p.some((ring) => ring.some(([x, y]) => q.some((o) => inside([o], x, y))))
      if (!meets(left[i].rings, left[j].rings) && !meets(left[j].rings, left[i].rings)) continue
      left[i] = { rings: [...left[i].rings, ...left[j].rings], box: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] }
      left.splice(j, 1)
      j = left.length
    }
    // many small ones, as nine cells in a row: one name for all
    if (left.length > 3) return [r]
    return left.map((p, i) => ({ id: i ? `${r.id}/${i}` : r.id, name: r.name, outline: p.rings }))
  })
}
const boxOf = (o: readonly Ring[]): Box => { const p = o.flat(), x = p.map((q) => q[0]), y = p.map((q) => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }
const area = (o: readonly Ring[]) => { const [a, b, c, d] = boxOf(o); return (c - a) * (d - b) }
/** The name in `n` lines, as even as its words allow. */
function inLines(name: string, n: number): string[] | null {
  const words = name.split(/\s+/).filter(Boolean)
  if (n > words.length) return null
  for (let most = Math.max(...words.map((w) => w.length), Math.ceil(name.length / n)); ; most++) {
    const out: string[] = []
    for (const w of words) if (out.length && out[out.length - 1].length + 1 + w.length <= most) out[out.length - 1] += ' ' + w
    else out.push(w)
    if (out.length <= n) return out.length === n ? out : null
  }
}
const numbered = (p: Placed, numbers: Map<string, number>): Placed => {
  const n = numbers.get(p.name) ?? numbers.size + 1
  numbers.set(p.name, n)
  return { ...p, number: n, lines: [String(n)] }
}
/** `size`: the letters as they should be. They become smaller by a quarter at most. */
export function labels(rooms: readonly Space[], size: number): Placed[] {
  const done: { p: Placed; box: Box }[] = [], order = [...rooms].sort((a, b) => area(a.outline) - area(b.outline))
  order.forEach((r, n) => {
    const [x0, y0, x1, y1] = boxOf(r.outline), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
    const within = order.slice(0, n).map((o) => ({ outline: o.outline, b: boxOf(o.outline) })).filter(({ b }) => b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0)
    const free = (x: number, y: number) => inside(r.outline, x, y) && !within.some(({ outline, b }) => x > b[0] && x < b[2] && y > b[1] && y < b[3] && inside(outline, x, y))
    const alone = (b: Box) => !done.some((d) => b[0] < d.box[2] && b[2] > d.box[0] && b[1] < d.box[3] && b[3] > d.box[1])
    let spots: [number, number][] = [[cx, cy]]
    for (let i = 1; i < STEPS; i++) for (let j = 1; j < STEPS; j++) spots.push([x0 + ((x1 - x0) * i) / STEPS, y0 + ((y1 - y0) * j) / STEPS])
    spots = spots.filter(([x, y]) => free(x, y))
    spots.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))
    for (const k of [1, 0.87, 0.75]) for (const upright of [false, true]) for (let l = 1; l <= 4; l++) {
      const lines = inLines(r.name, l), t = size * k
      if (!lines) continue
      const long = Math.max(...lines.map((w) => w.length)) * t * EM + t * 0.4, high = l * t * HIGH, [w, h] = upright ? [high, long] : [long, high]
      if (w > x1 - x0 || h > y1 - y0) continue
      for (const [x, y] of spots) {
        const b: Box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
        if (!alone(b) || ![b[0], b[2], (b[0] + x) / 2, (b[2] + x) / 2, x].every((px) => [b[1], b[3], y].every((py) => free(px, py)))) continue
        done.push({ p: { id: r.id, name: r.name, lines, size: t, upright, x, y }, box: b })
        return
      }
    }
    const w = size * EM * 1.2, h = size * 0.5, spot = spots.find(([x, y]) => alone([x - w, y - h, x + w, y + h])) ?? [cx, cy]
    done.push({ p: { id: r.id, name: r.name, number: 0, lines: [], size, upright: false, x: spot[0], y: spot[1] }, box: [spot[0] - w, spot[1] - h, spot[0] + w, spot[1] + h] })
  })
  // numbered as the rooms are listed
  const numbers = new Map<string, number>()
  return rooms.flatMap((r) => {
    const p = done.find((d) => d.p.id === r.id)?.p
    return !p ? [] : p.number === undefined ? [p] : [numbered(p, numbers)]
  })
}
