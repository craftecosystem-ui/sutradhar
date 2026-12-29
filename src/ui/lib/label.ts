/** The rooms' names on the plan: each inside its own room, in as many lines as it needs, upright where the room is narrow, never on another name and never on a mark. Where a name cannot be read stands a number, for the key under the plan; where the room is full, the number stands beside it with a line. */
type Ring = readonly (readonly number[])[]
interface Space { id: string; name: string; outline: readonly Ring[] }
export interface Placed { id: string; name: string; number?: number; lines: string[]; size: number; upright: boolean; x: number; y: number; /** The number stands outside its room, which begins here. */ to?: [x: number, y: number] }
export type Box = [x0: number, y0: number, x1: number, y1: number]
/** What a mark covers, and a wall as a row of them. */
export const around1 = (x: number, y: number, r: number): Box => [x - r, y - r, x + r, y + r]
export function along(from: readonly number[], to: readonly number[], r: number): Box[] {
  const n = Math.min(60, Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (r * 1.5))))
  return Array.from({ length: n + 1 }, (_, i) => around1(from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n, r))
}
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
const touch = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
const area = (o: readonly Ring[]) => { const [a, b, c, d] = boxOf(o); return (c - a) * (d - b) }
/** Which small squares of its box belong to a room and to no smaller one inside it. It stays the same however near one is, so it is asked of the outlines only once. */
export const CELLS = 96
/** `inside` for the middles of all squares of a box at once: every edge is walked once, row by row. */
export function squares(rings: readonly Ring[], [x0, y0, x1, y1]: Box): Uint8Array {
  const g = new Uint8Array(CELLS * CELLS), turn = new Int16Array((CELLS + 1) * CELLS), w = (x1 - x0) / CELLS, h = (y1 - y0) / CELLS
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[i], [bx, by] = r[j], low = Math.max(0, Math.ceil((Math.min(ay, by) - y0) / h - 0.5)), high = Math.min(CELLS - 1, Math.ceil((Math.max(ay, by) - y0) / h - 0.5) - 1)
    for (let row = low; row <= high; row++) {
      const x = ((bx - ax) * (y0 + (row + 0.5) * h - ay)) / (by - ay) + ax
      turn[row * (CELLS + 1) + Math.min(CELLS, Math.max(0, Math.ceil((x - x0) / w - 0.5)))] += by > ay ? 1 : -1
    }
  }
  // an edge counts for all that lies left of it
  for (let row = 0; row < CELLS; row++) for (let i = CELLS - 1, n = turn[row * (CELLS + 1) + CELLS]; i >= 0; i--) { if (n) g[i * CELLS + row] = 1; n += turn[row * (CELLS + 1) + i] }
  return g
}
const grounds = new WeakMap<readonly Space[], { order: Space[]; boxes: Box[]; own: Uint8Array[] }>()
function groundOf(rooms: readonly Space[]) {
  const had = grounds.get(rooms)
  if (had) return had
  const order = [...rooms].sort((a, b) => area(a.outline) - area(b.outline)), boxes = order.map((o) => boxOf(o.outline))
  const own = order.map((r, n) => {
    const g = squares(r.outline, boxes[n])
    for (let i = 0; i < n; i++) if (touch(boxes[i], boxes[n])) squares(order[i].outline, boxes[n]).forEach((v, at) => { if (v) g[at] = 0 })
    return g
  })
  const made = { order, boxes, own }
  grounds.set(rooms, made)
  return made
}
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
/** `size`: the letters as they should be. They become smaller by a quarter at most. `marks`: nothing lies on them. `paper`: the whole sheet, for numbers beside a full room; a room that finds no place at all is left out, and says its name under the hand. */
export function labels(rooms: readonly Space[], size: number, marks: readonly Box[] = [], paper: Box = boxOf(rooms.flatMap((r) => r.outline))): Placed[] {
  const { order, boxes, own } = groundOf(rooms), done: { p: Placed; box: Box }[] = [], full: { r: Space; spots: [number, number][] }[] = []
  const alone = (b: Box) => !done.some((d) => touch(b, d.box))
  /** A number's box: for two figures where there may be as many. */
  const wide = rooms.length > 14 ? 0.62 : 0.36
  const on = (n: number, x: number, y: number) => {
    const [x0, y0, x1, y1] = boxes[n]
    return x > x0 && x < x1 && y > y0 && y < y1 && own[n][Math.floor(((x - x0) / (x1 - x0)) * CELLS) * CELLS + Math.floor(((y - y0) / (y1 - y0)) * CELLS)] === 1
  }
  const small = (x: number, y: number, k: number): Box => [x - size * k * wide, y - size * k * 0.45, x + size * k * wide, y + size * k * 0.45]
  const number = (r: Space, x: number, y: number, k: number, to?: [number, number]) => done.push({ p: { id: r.id, name: r.name, number: 0, lines: [], size: size * k, upright: false, x, y, ...(to ? { to } : {}) }, box: small(x, y, k) })
  order.forEach((r, n) => {
    const [x0, y0, x1, y1] = boxes[n], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
    const free = (x: number, y: number) => on(n, x, y)
    const near = marks.filter((b) => touch(b, boxes[n])), clear = (b: Box) => !near.some((d) => touch(b, d))
    const spotsOf = (steps: number): [number, number][] => {
      const all: [number, number][] = [[cx, cy]]
      for (let i = 1; i < steps; i++) for (let j = 1; j < steps; j++) all.push([x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * j) / steps])
      return all.filter(([x, y]) => free(x, y)).sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))
    }
    // between marks there is less room: looked at more closely
    const spots = spotsOf(near.length ? 24 : STEPS)
    for (const k of [1, 0.87, 0.75]) for (const upright of [false, true]) for (let l = 1; l <= 4; l++) {
      const lines = inLines(r.name, l), t = size * k
      if (!lines) continue
      const long = Math.max(...lines.map((w) => w.length)) * t * EM + t * 0.4, high = l * t * HIGH, [w, h] = upright ? [high, long] : [long, high]
      if (w > x1 - x0 || h > y1 - y0) continue
      for (const [x, y] of spots) {
        const b: Box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
        if (!clear(b) || !alone(b) || ![b[0], b[2], (b[0] + x) / 2, (b[2] + x) / 2, x].every((px) => [b[1], b[3], y].every((py) => free(px, py)))) continue
        done.push({ p: { id: r.id, name: r.name, lines, size: t, upright, x, y }, box: b })
        return
      }
    }
    // a number finds room between two stands where no name does
    for (const places of near.length ? [spots, spotsOf(48)] : [spots]) for (const k of [1, 0.87, 0.75]) for (const [x, y] of places) {
      const b = small(x, y, k)
      if (clear(b) && alone(b)) { number(r, x, y, k); return }
    }
    if (near.length) full.push({ r, spots })
    else number(r, cx, cy, 1)
  })
  if (full.length) {
    // beside the room: the nearest free piece of paper, with a line to the room; rather on none than on another room
    const [x0, y0, x1, y1] = paper, step = size * 0.6, out: { b: Box; more: number }[] = []
    for (let x = x0 + size; x <= x1 - size; x += step) for (let y = y0 + size; y <= y1 - size; y += step) {
      const b = small(x, y, 1)
      if (!marks.some((d) => touch(b, d))) out.push({ b, more: [[x, y], [b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].some(([px, py]) => order.some((_, i) => on(i, px, py))) ? size * 3 : 0 })
    }
    for (const { r, spots } of full) {
      let best: { x: number; y: number; to: [number, number] } | null = null, far = Infinity
      const edge = spots.length ? spots : r.outline.flat().map((p): [number, number] => [p[0], p[1]])
      // the line runs through no name either
      const open = (x: number, y: number, [a, b]: [number, number]) => Array.from({ length: 24 }, (_, i) => (i + 1) / 24).every((t) => !done.some((d) => x + (a - x) * t > d.box[0] && x + (a - x) * t < d.box[2] && y + (b - y) * t > d.box[1] && y + (b - y) * t < d.box[3]))
      for (const { b, more } of out) {
        if (!alone(b)) continue
        const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2
        for (const p of edge) { const d = Math.hypot(p[0] - x, p[1] - y) + more; if (d < far && d - more > size * 1.2 && open(x, y, p)) { far = d; best = { x, y, to: p } } }
      }
      if (best) number(r, best.x, best.y, 1, best.to)
    }
  }
  // numbered as the rooms are listed
  const numbers = new Map<string, number>()
  return rooms.flatMap((r) => {
    const p = done.find((d) => d.p.id === r.id)?.p
    return !p ? [] : p.number === undefined ? [p] : [numbered(p, numbers)]
  })
}
