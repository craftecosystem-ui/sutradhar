/** The Great Bell while it is being built: its names, and the rooms and ways of its plan. It has no records yet, so no types and no gate. */
import { BELLS, FLAT, FLOORS } from '../outbox/9/design/plan.mjs'
import { SITE } from '../outbox/9/museum/src/site'
import { wound } from './rings.mjs'

const cm = (v) => Math.round(v * 100) / 100 + 0
/** A curve given as hundreds of points, by as few as stay within 5 cm of it. */
function fewer(ring) {
  const keep = new Set([0, Math.floor(ring.length / 2), ring.length - 1])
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

export default function facts() {
  // the plan is of pieces; a room is all pieces of one name on one floor, and has the id of its largest that is not a way
  const groups = new Map()
  for (const v of FLAT.voids) { const k = `${v.level} ${v.name}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(v) }
  const roomOf = {}, craft = Object.fromEntries(BELLS.map((b) => [b.id, b.craft]))
  const rooms = [...groups.values()].map((parts) => {
    const main = parts.find((v) => !v.way && !v.id.includes('-hall-')) ?? parts[0], heights = [...new Set(parts.map((v) => v.h))]
    for (const v of parts) roomOf[v.id] = main.id
    return { id: main.id, name: main.name, ...(craft[main.id] ? { line: craft[main.id][0].toUpperCase() + craft[main.id].slice(1) } : {}), level: main.level, floor: cm(main.floor), outline: parts.flatMap((v) => [wound(fewer(v.poly)), ...(v.hole ? [wound(fewer(v.hole), true)] : [])]), ...(heights.length === 1 && heights[0] ? { height: cm(heights[0]) } : {}) }
  })
  const doors = FLAT.doors.filter((d) => roomOf[d.a] !== roomOf[d.b]).map((d) => ({ between: [roomOf[d.a], roomOf[d.b]], at: [cm((d.p[0] + d.q[0]) / 2), cm((d.p[1] + d.q[1]) / 2)], width: cm(d.w) }))
  const poly = Object.fromEntries(FLAT.voids.map((v) => [v.id, v.poly]))
  let gong = 0
  for (const [a, b] of FLAT.links) {
    if (!poly[a] || !poly[b]) { gong++; continue }
    if (roomOf[a] === roomOf[b]) continue
    let best = Infinity, at
    for (const p of poly[a]) for (const q of poly[b]) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; at = [cm((p[0] + q[0]) / 2), cm((p[1] + q[1]) / 2)] } }
    doors.push({ between: [roomOf[a], roomOf[b]], at, kind: 'stair' })
  }
  const floors = { ...FLOORS, ...Object.fromEntries(FLAT.voids.map((v) => [v.level, v.floor])) }
  return {
    name: SITE.name, names: { short: SITE.shortName, full: SITE.name }, craft: 'Metal', state: 'building',
    exhibitions: [{ id: SITE.defaultExhibitionId, slug: SITE.defaultExhibitionId, title: SITE.defaultExhibitionTitle, subtitle: SITE.defaultExhibitionSubtitle, isDefault: true }],
    levels: Object.entries(floors).sort((a, b) => a[1] - b[1]).map(([id, y]) => ({ id, name: id[0].toUpperCase() + id.slice(1), y: cm(y) })), rooms, doors,
    leftOver: [
      { what: 'Everything but the plan', why: 'The museum is being built. Its works, settings, tour and links are not known until its repository is there; then its manifest and gate are made from it.' },
      { what: `The gong that carries visitors (${gong} landings)`, why: 'It moves between the floors, so it is no room with one outline.' },
      { what: `The ${FLAT.stands.length} places for works`, why: 'The plan says where they are, but not which way a work on them faces or how tall it may be.' },
    ],
  }
}
