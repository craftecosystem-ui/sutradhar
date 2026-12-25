/** A museum's card in the CMS. Nothing of it reaches the museum's own program. */
import 'server-only'
import type { MuseumState } from '@/shared/types'
import type { Call } from '../api/call'
import { nowIso, type Param } from '../db'
import { bad, notReady } from '../errors'
import { actorOf, log } from './log'
import { describe } from './made'
import { findMuseum, type MuseumInfo } from './registry'

const STATES: MuseumState[] = ['draft', 'building', 'live', 'closed']
export async function patchMuseum(c: Call): Promise<MuseumInfo> {
  const b = await c.json(), m = c.museum
  if (b.manifest !== undefined) {
    if (m.from !== 'here') return notReady('What this museum is made of comes from its own repository.')
    if (Object.keys(b).some((k) => k !== 'manifest' && k !== 'was')) return bad('Change the description by itself.', 'manifest')
    await describe(c, b.manifest, b.was)
    return findMuseum(c.db, m.id)
  }
  const text = (k: 'name' | 'craft', max: number) => (b[k] === undefined ? m[k] : typeof b[k] === 'string' && (b[k] as string).trim() && (b[k] as string).length <= max ? (b[k] as string).trim() : bad(`Between 1 and ${max} letters.`, k))
  const link = (k: 'address' | 'picture') => { const v = b[k]; return v === undefined ? m[k] : v === null || v === '' ? null : typeof v === 'string' && v.length <= 2000 && (/^\/(?![/\\])\S*$/.test(v) || (URL.canParse(v) && /^https?:$/.test(new URL(v).protocol))) ? v : bad('That is not an address.', k) }
  const state = (b.state ?? m.state) as MuseumState, sort = (b.sort ?? m.sort) as number
  if (!STATES.includes(state)) return bad(`“state” is one of ${STATES.join(', ')}.`, 'state')
  if (!Number.isInteger(sort)) return bad('That is not a whole number.', 'sort')
  const v: Param[] = [m.id, text('name', 80), text('craft', 60), state, link('address'), link('picture'), sort, c.who.person.email, nowIso()]
  await c.db.tx(async (q) => {
    await q.run('INSERT INTO sd_museums (id, name, craft, state, address, picture, sort, created_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9) ON CONFLICT (id) DO UPDATE SET name = excluded.name, craft = excluded.craft, state = excluded.state, address = excluded.address, picture = excluded.picture, sort = excluded.sort, updated_at = excluded.updated_at', v)
    await log(q, m.id, actorOf(c.who, m.id), 'museum', `Changed the museum’s card: ${Object.keys(b).join(', ').slice(0, 100)}`)
  })
  return findMuseum(c.db, m.id)
}
