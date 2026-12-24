/**
 * Where one can walk from one room into the next, found by looking: the building is laid out in squares of 10 cm, those in
 * a wall are left out, and each free square belongs to the room it is in or, in a doorway between two, to the nearer. Where
 * squares of two rooms touch there is a way through, as wide as that seam.
 */
const CELL = 0.1

/** Is a point in the footprint of a wall (WallBox of src/museum/config/layout.ts: a box, an arc or a straight run)? */
function inWall(w, x, z) {
  const s = w.shape
  if (!s) return x >= w.min[0] && x <= w.max[0] && z >= w.min[2] && z <= w.max[2]
  if (s.kind === 'arc') {
    if (Math.abs(Math.hypot(x - s.cx, z - s.cz) - s.r) > s.thickness / 2) return false
    const T = Math.PI * 2, a = (((Math.atan2(z - s.cz, x - s.cx) - s.a0) % T) + T) % T
    return a <= s.a1 - s.a0 || s.a1 - s.a0 >= T - 1e-9
  }
  const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - s.ax - dx * t, z - s.az - dz * t) <= s.thickness / 2
}

export function doorsBetween({ zones, zoneAt, walls }) {
  const X0 = Math.min(...zones.map((z) => z.rect.minX)) - 1, Z0 = Math.min(...zones.map((z) => z.rect.minZ)) - 1
  const W = Math.ceil((Math.max(...zones.map((z) => z.rect.maxX)) + 1 - X0) / CELL), H = Math.ceil((Math.max(...zones.map((z) => z.rect.maxZ)) + 1 - Z0) / CELL)
  const px = (i) => X0 + (i + 0.5) * CELL, pz = (j) => Z0 + (j + 0.5) * CELL
  const own = new Int16Array(W * H) // 0 nobody's, -1 wall, else room + 1
  const mark = (w, f) => {
    const i0 = Math.max(0, Math.floor((w.min[0] - X0) / CELL)), i1 = Math.min(W - 1, Math.ceil((w.max[0] - X0) / CELL)), j0 = Math.max(0, Math.floor((w.min[2] - Z0) / CELL)), j1 = Math.min(H - 1, Math.ceil((w.max[2] - Z0) / CELL))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (inWall(w, px(i), pz(j))) f(j * W + i)
  }
  for (const w of walls) if (w.collide !== false && w.min[1] < 1.2 && w.max[1] > 0.5) mark(w, (k) => { own[k] = -1 })
  const ids = zones.map((z) => z.id)
  let edge = []
  for (let k = 0; k < own.length; k++) if (!own[k]) { const z = zoneAt(px(k % W), pz((k / W) | 0)); if (z) { own[k] = ids.indexOf(z.id) + 1; edge.push(k) } }
  // doorways lie in the thickness of a wall, in no room: 1 m out from the rooms on either side is enough
  for (let step = 0; step < 1 / CELL && edge.length; step++) {
    const next = []
    for (const k of edge) for (const q of [k - 1, k + 1, k - W, k + W]) if (q >= 0 && q < own.length && own[q] === 0) { own[q] = own[k]; next.push(q) }
    edge = next
  }
  const seams = new Map()
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = own[j * W + i]
    if (a > 0) for (const [u, v] of [[1, 0], [0, 1]]) { const b = own[(j + v) * W + i + u]; if (b > 0 && b !== a) { const key = a < b ? `${a},${b}` : `${b},${a}`; if (!seams.has(key)) seams.set(key, []); seams.get(key).push([px(i) + (u * CELL) / 2, pz(j) + (v * CELL) / 2]) } }
  }
  const lintels = walls.filter((w) => w.collide === false), out = []
  for (const [key, points] of [...seams].sort(([a], [b]) => { const [p, q] = a.split(',').map(Number), [r, s] = b.split(',').map(Number); return p - r || q - s })) {
    const left = new Set(points)
    while (left.size) {
      const [first] = left, group = [first]; left.delete(first)
      for (const p of group) for (const q of left) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < CELL * 2.5) { group.push(q); left.delete(q) }
      let width = 0
      for (const p of group) for (const q of [group[0], group.at(-1)]) width = Math.max(width, Math.hypot(p[0] - q[0], p[1] - q[1]))
      if (width < 0.6) continue // the corner where rooms meet, not a way
      const mx = group.reduce((s, p) => s + p[0], 0) / group.length, mz = group.reduce((s, p) => s + p[1], 0) / group.length
      const at = group.reduce((m, p) => (Math.hypot(p[0] - mx, p[1] - mz) < Math.hypot(m[0] - mx, m[1] - mz) - 1e-9 ? p : m))
      const over = lintels.filter((w) => [0, 0.2, -0.2].some((d) => [0, 0.2, -0.2].some((e) => inWall(w, at[0] + d, at[1] + e)))).map((w) => w.min[1]).filter((y) => y > 1.5)
      const [a, b] = key.split(',').map((k) => ids[k - 1])
      out.push({ between: [a, b], at: at.map((v) => Math.round(v * 100) / 100), width: Math.round((width + CELL) * 10) / 10, ...(over.length ? { height: Math.min(...over) } : {}) })
    }
  }
  return out
}
