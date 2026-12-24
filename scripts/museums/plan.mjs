/** The plan's picture, from the rooms of a manifest: north is up, one unit is one metre. Storeys above or below the first are drawn in outline over it; of a tower only the first is shown. */
const n = (v) => String(Math.round(v * 100) / 100)
const path = (rings) => rings.map((r) => `M${r.map(([x, z]) => `${n(x)} ${n(z)}`).join('L')}Z`).join('')
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

export function drawPlan({ rooms, doors, levels }) {
  const all = rooms.flatMap((r) => r.outline.flat()), xs = all.map((p) => p[0]), zs = all.map((p) => p[1])
  const box = [Math.floor(Math.min(...xs)) - 2, Math.floor(Math.min(...zs)) - 2, Math.ceil(Math.max(...xs)) + 2, Math.ceil(Math.max(...zs)) + 2]
  const first = levels.find((l) => l.y === 0)?.id ?? levels[0].id
  // what lies under other rooms of its own storey is drawn first
  const size = (r) => r.outline.reduce((s, ring) => s + Math.abs(ring.reduce((a, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return a + x * v - u * z }, 0)), 0)
  const on = (l) => rooms.filter((r) => r.level === l).sort((a, b) => size(b) - size(a) || (a.id < b.id ? -1 : 1))
  const room = (r) => `<path id="room-${esc(r.id)}" class="${r.outdoors ? 'out' : 'in'}" d="${path(r.outline)}"><title>${esc(r.name)}</title></path>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}" fill-rule="nonzero">
<style>path{stroke:#6b5f52;stroke-width:.25;stroke-linejoin:round}.in{fill:#efe7da}.out{fill:#e3e6da}.over path{fill:#c9a36a;fill-opacity:.12;stroke:#a3742f;stroke-dasharray:.8 .5}circle{fill:#a3742f}</style>
<g>
${on(first).map(room).join('\n')}
</g>
${levels.filter((l) => l.id !== first).map((l) => `<g class="over" id="level-${esc(l.id)}"${levels.length > 4 ? ' display="none"' : ''}>\n${on(l.id).map(room).join('\n')}\n</g>`).join('\n')}
<g>
${doors.filter((d) => (d.width ?? 1) < 8 && (levels.length <= 4 || d.between.every((r) => rooms.find((x) => x.id === r).level === first))).map((d) => `<circle cx="${n(d.at[0])}" cy="${n(d.at[1])}" r="${n(Math.min(0.8, (d.width ?? 1) / 4))}"/>`).join('\n')}
</g>
</svg>
`
  return { svg, box }
}
