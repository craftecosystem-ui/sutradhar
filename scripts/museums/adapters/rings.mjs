const area = (r) => r.reduce((a, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * z }, 0)
/** A ring of a room's outline: pieces run one way round, holes the other (the rule "nonzero"). */
export const wound = (ring, hole = false) => (area(ring) > 0 === !hole ? ring : [...ring].reverse())
/** A curve given as hundreds of points, by as few as stay within 5 cm of it. */
export function fewer(ring) {
  const cm = (v) => Math.round(v * 100) / 100 + 0, keep = new Set([0, Math.floor(ring.length / 2), ring.length - 1])
  const go = (a, b) => {
    let far = 0.05, at = -1
    const [ax, az] = ring[a], dx = ring[b][0] - ax, dz = ring[b][1] - az, L = Math.hypot(dx, dz)
    for (let i = a + 1; i < b; i++) { const d = L ? Math.abs((ring[i][0] - ax) * dz - (ring[i][1] - az) * dx) / L : Math.hypot(ring[i][0] - ax, ring[i][1] - az); if (d > far) { far = d; at = i } }
    if (at >= 0) { keep.add(at); go(a, at); go(at, b) }
  }
  const [a, m, z] = [...keep]
  go(a, m); go(m, z)
  return ring.filter((_, i) => keep.has(i)).map((p) => p.map(cm))
}
