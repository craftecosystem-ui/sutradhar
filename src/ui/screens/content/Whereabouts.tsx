/** Ten lanterns have one name and no picture: the outline of the room with a dot where this one stands tells them apart. */
import type { ContentType, Manifest } from '../../../shared/manifest'
import type { RecordRow } from '../../../shared/types'
import { whereOf } from '../../lib/planpoint'
import { at } from '../../lib/value'
import { boxOf, outlineOf } from '../RoomPlan'

export function Whereabouts({ m, t, r }: { m: Manifest; t: ContentType; r: RecordRow }) {
  const f = t.fields.find((x) => x.control === 'point' && !x.path.includes('[]')), w = f && whereOf(m, r.room, at(r.item, f.path))
  if (!w) return <span className="pic thumb where" />
  const [a, b, c, d] = boxOf([w.room], 0.5), s = Math.max((c - a) / 52, (d - b) / 40)
  return (
    <span className="pic thumb where">
      <svg viewBox={`${a} ${b} ${c - a} ${d - b}`} aria-hidden="true">
        <path d={outlineOf(w.room)} fill="var(--paper)" stroke="var(--mute)" strokeWidth={s} />
        <circle cx={w.at[0]} cy={w.at[1]} r={s * 4} fill="var(--accent)" />
      </svg>
    </span>
  )
}
