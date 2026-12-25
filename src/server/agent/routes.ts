/** Addresses that are there for the connector: what a tool needs and no screen asks. */
import 'server-only'
import type { Change } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { HttpError, notFound, notReady } from '../errors'
import { isStale, toChange, type ChangeRow } from '../museum/drafts'
import { filesOf } from '../museum/storage'
import { readOne } from '../museum/stores'
import { giveRoutes } from './give'
import { prepareRoutes } from './prepare'

const MOST = 3 * 1024 * 1024, SEEN = ['image/jpeg', 'image/png', 'image/webp']
/** A picture of the library as it is, for a program that cannot open the museum's own address. */
async function picture(c: Call): Promise<Response> {
  const r = (await c.db.one<{ folder: string; stored_name: string; mime: string; size: number }>('SELECT folder, stored_name, mime, size FROM media WHERE site = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such file.')
  if (!SEEN.includes(r.mime) || Number(r.size) > MOST) throw new HttpError(413, 'bad_request', 'Only a picture up to 3 MB can be given here.')
  const f = filesOf(c.museum.id) ?? notReady('The place for this museum’s files is not set up here.'), b = (await f.read(`${r.folder}/${r.stored_name}`)) ?? notFound('The file is missing.')
  return new Response(new Uint8Array(b), { headers: { 'content-type': r.mime, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } })
}
async function change(c: Call): Promise<Change> {
  const id = /^\d{1,15}$/.test(c.params.id) ? Number(c.params.id) : 0, r = (await c.db.one<ChangeRow>('SELECT * FROM sd_changes WHERE museum = $1 AND id = $2', [c.museum.id, id])) ?? notFound('There is no such change.')
  const t = c.museum.manifest?.types.find((x) => x.id === r.type), waits = r.state === 'draft' || r.state === 'proposed'
  // who takes a proposal makes a draft of it, a line of its own with the hour of the proposal; the proposal itself is put away
  const took = r.state === 'undone' ? await c.db.one<{ id: number }>("SELECT n.id FROM sd_changes n JOIN sd_changes o ON o.id = $1 WHERE n.museum = o.museum AND n.id > o.id AND n.at = o.at AND n.by_id = o.by_id AND n.type = o.type AND n.item = o.item AND n.path = o.path AND n.op = o.op AND n.exhibition IS NOT DISTINCT FROM o.exhibition ORDER BY n.id LIMIT 1", [id]) : undefined
  return { ...toChange(c.museum, r, waits && (!t || isStale(await readOne(c.db, c.museum, t, r.exhibition, r.item), r))), takenAs: took ? Number(took.id) : null }
}
export const connectorRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/changes/:id', for: 'read', agents: 'read', writes: null, run: change },
  { method: 'GET', path: '/museums/:m/files/:id/picture', for: 'read', agents: 'read', writes: null, run: picture },
  ...giveRoutes,
  ...prepareRoutes,
]
