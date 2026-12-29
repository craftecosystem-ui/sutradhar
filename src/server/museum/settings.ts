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
  const state = (b.state ?? m.state) as MuseumState
  if (!STATES.includes(state)) return bad(`“state” is one of ${STATES.join(', ')}.`, 'state')
  const place = b.place === undefined ? m.place : b.place === null || (Number.isInteger(b.place) && Math.abs(b.place as number) < 1e6) ? (b.place as number | null) : bad('That is not a whole number.', 'place')
  const day = b.opened === undefined || b.opened === null ? null : typeof b.opened === 'string' && /^20\d\d-\d\d-\d\d$/.test(b.opened) && new Date(b.opened).toJSON()?.startsWith(b.opened) ? b.opened : bad('That is not a day.', 'opened')
  // it opens when it first goes live, unless somebody says another day
  const opened = b.opened !== undefined ? day : (m.opened ?? (b.state === 'live' && m.state !== 'live' ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()) : null))
  const v: Param[] = [m.id, text('name', 80), text('craft', 60), state, link('address'), link('picture'), c.who.person.email, nowIso()]
  await c.db.tx(async (q) => {
    if (['name', 'craft', 'state', 'address', 'picture'].some((k) => b[k] !== undefined)) await q.run('INSERT INTO sd_museums (id, name, craft, state, address, picture, created_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8) ON CONFLICT (id) DO UPDATE SET name = excluded.name, craft = excluded.craft, state = excluded.state, address = excluded.address, picture = excluded.picture, updated_at = excluded.updated_at', v)
    if (opened !== m.opened || place !== m.place) await q.run('INSERT INTO sd_openings (museum, opened, place, by_email, updated_at) VALUES ($1, $2::date, $3, $4, $5) ON CONFLICT (museum) DO UPDATE SET opened = excluded.opened, place = excluded.place, by_email = excluded.by_email, updated_at = excluded.updated_at', [m.id, opened, place, c.who.person.email, nowIso()])
    await log(q, m.id, actorOf(c.who, m.id), 'museum', `Changed the museum’s card: ${Object.keys(b).join(', ').slice(0, 100)}`)
  })
  return findMuseum(c.db, m.id)
}
