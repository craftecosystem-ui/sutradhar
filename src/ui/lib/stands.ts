import type { ContentType, Manifest, Stand } from '../../shared/manifest'
import type { Edit, RecordRow } from '../../shared/types'

/** Works that stand one on each stand, and can be turned on it: the stands themselves are built. */
export const onStands = (m: Pick<Manifest, 'stands' | 'types'>) => m.stands.some((s) => !s.wall) && m.types.some((t) => t.standPath && t.fields.some((f) => f.path === 'turn'))
export const BUILT = 'The stands are built into the rooms and their light. Moving or adding one is a new release of the museum. Here you can put a work on another stand, let two works change places, and turn a work.'

type Row = Pick<RecordRow, 'type' | 'id' | 'title' | 'exhibition' | 'base' | 'stand'>
const to = (t: ContentType, r: Row, stand: string): Edit => ({ type: t.id, id: r.id, path: t.standPath as string, value: stand, base: r.base, ...(r.exhibition ? { exhibition: r.exhibition } : {}) })
/**
 * `r` goes to `s`. A stand in the room holds one work, a case several (`holds`), and while there is room it only comes to them. Else what stands there takes the other's place, in the same request, since the museum
 * refuses either move alone. On a wall hang many. A sentence: why it cannot be done.
 */
export function moves(m: Pick<Manifest, 'stands' | 'types'>, r: Row, s: Stand, here: readonly Row[]): Edit[] | string {
  const t = m.types.find((x) => x.id === r.type), others = here.filter((x) => x.id !== r.id || x.type !== r.type)
  if (!t?.standPath) return 'This kind of thing stands on no stand.'
  if (s.wall || others.length < (s.holds ?? 1)) return [to(t, r, s.id)]
  const names = others.map((x) => `“${x.title || x.id}”`).join(' and '), from = m.stands.find((x) => x.id === r.stand), a = others[0], ta = m.types.find((x) => x.id === a.type)
  if (others.length > 1 || !from || !ta?.standPath || !from.fits.includes(a.type)) return `${names} ${others.length > 1 ? 'stand' : 'stands'} here. Put ${others.length > 1 ? 'them' : 'it'} on another stand first.`
  return [to(t, r, s.id), to(ta, a, from.id)]
}
