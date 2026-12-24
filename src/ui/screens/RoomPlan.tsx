'use client'
/** The room from above, drawn from the manifest: its walls, its stands, and the one that is meant. */
import type { Manifest, Room, Stand } from '../../shared/manifest'

export function boxOf(rooms: readonly Room[], pad = 1.5): [number, number, number, number] {
  const all = rooms.flatMap((r) => r.outline.flat())
  const x = all.map((p) => p[0])
  const z = all.map((p) => p[1])
  return [Math.min(...x) - pad, Math.min(...z) - pad, Math.max(...x) + pad, Math.max(...z) + pad]
}
export const outlineOf = (r: Room) => r.outline.map((ring) => 'M' + ring.map((p) => p.join(' ')).join('L') + 'Z').join('')
export function RoomPlan({ manifest, room, stand, dark }: { manifest: Manifest; room: Room; stand: Stand | undefined; dark?: boolean }) {
  const [x0, z0, x1, z1] = boxOf([room])
  const s = Math.max(x1 - x0, z1 - z0) / 60
  const a = stand ? (((stand.yaw ?? 0) - 90) * Math.PI) / 180 : 0
  return (
    <svg viewBox={`${x0} ${z0} ${x1 - x0} ${z1 - z0}`} role="img" aria-label={`${room.name} from above${stand ? ', stand ' + (stand.name ?? stand.id) + ' marked' : ''}`} style={{ width: '100%', maxHeight: '64dvh', display: 'block', color: dark ? '#fff' : 'var(--ink)' }}>
      <path d={outlineOf(room)} fill={dark ? '#2b2622' : '#fff'} stroke="currentColor" strokeWidth={s * 0.5} />
      {manifest.doors
        .filter((d) => d.between.includes(room.id))
        .map((d, i) => (
          <circle key={i} cx={d.at[0]} cy={d.at[1]} r={s * 0.9} fill={dark ? '#2b2622' : '#fff'} stroke="currentColor" strokeWidth={s * 0.25} />
        ))}
      {manifest.stands
        .filter((t) => t.room === room.id)
        .map((t) => (
          <rect key={t.id} x={t.at[0] - s} y={t.at[2] - s} width={s * 2} height={s * 2} fill={t.id === stand?.id ? '#f0b429' : '#c9b79a'} stroke="currentColor" strokeWidth={s * 0.15}>
            <title>{t.name ?? t.id}</title>
          </rect>
        ))}
      {stand?.yaw !== undefined ? <path d={`M${stand.at[0]} ${stand.at[2]}l${Math.cos(a) * s * 4} ${Math.sin(a) * s * 4}`} stroke="#f0b429" strokeWidth={s * 0.5} strokeLinecap="round" /> : null}
    </svg>
  )
}
