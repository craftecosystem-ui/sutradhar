/**
 * Keys of a person's own, beside those of the museums: on the page "Your account". Every address here is for the person who is signed in, and takes no
 * other person from the request. A key is tried before it is kept, lies sealed to this person and the company (sd_person_keys), and is never answered,
 * logged or given to an agent; of it only the last four signs are shown, and to this person alone. That somebody has one is nobody else's business
 * either, so nothing of this goes into the log that owners read. Which key pays is decided in services.ts, and what it may cost in money.ts.
 */
import 'server-only'
import type { MyServices } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { canSeal, seal } from '../auth/seal'
import { nowIso } from '../db'
import { HttpError, notAllowed } from '../errors'
import { mayWork } from './askers'
import { myMoney, readLimit } from './money'
import { IDS, keysOf, myLock, NOT_YET, readKey, serviceIn, SERVICES, tryKey, usesOf } from './services'

async function show(c: Call): Promise<MyServices> {
  const me = c.who.person.id, keys = await keysOf(c.db, me)
  return {
    ready: canSeal(), money: await myMoney(c.db, me),
    items: IDS.map((id) => { const d = SERVICES[id], uses = usesOf(id), k = keys.get(id); return { id, name: d.name, usable: uses.length > 0, why: uses.length ? null : NOT_YET, uses, sends: d.sends, looks: d.looks, from: d.from, key: k ? { last4: k.last4, at: k.at } : null } }),
  }
}
const working = (c: Call) => { if (!mayWork(c.who.rights)) notAllowed('Whoever only looks has no use for a key: nothing that costs money can be started.') }
async function put(c: Call): Promise<MyServices> {
  working(c)
  const s = serviceIn(c.params.service), key = readKey(s, (await c.json()).key), me = c.who.person.id
  // it is the key that is at fault here, whatever the company says of it
  await tryKey(s, key).catch((e: unknown) => { throw e instanceof HttpError && e.extra.field === 'model' ? new HttpError(400, 'bad_request', `${SERVICES[s].name} does not let this key use the model that is tried here.`, { field: 'key' }) : e })
  await c.db.run('INSERT INTO sd_person_keys (person, service, sealed, last4, at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (person, service) DO UPDATE SET sealed = excluded.sealed, last4 = excluded.last4, at = excluded.at', [me, s, seal(myLock(me, s), key), key.slice(-4), nowIso()])
  return show(c)
}
/** Also for somebody who may only look by now. */
async function drop(c: Call): Promise<MyServices> {
  await c.db.run('DELETE FROM sd_person_keys WHERE person = $1 AND service = $2', [c.who.person.id, serviceIn(c.params.service)])
  return show(c)
}
async function limit(c: Call): Promise<MyServices> {
  working(c)
  await c.db.run('INSERT INTO sd_person_money (person, month_limit, at) VALUES ($1, $2, $3) ON CONFLICT (person) DO UPDATE SET month_limit = excluded.month_limit, at = excluded.at', [c.who.person.id, readLimit((await c.json()).limit), nowIso()])
  return show(c)
}
const P = '/me/services'
export const mineRoutes: Route[] = [
  { method: 'GET', path: P, for: 'signed-in', agents: 'never', writes: null, run: show },
  { method: 'PUT', path: `${P}/money`, for: 'signed-in', agents: 'never', fresh: true, writes: 'keys', run: limit },
  { method: 'PUT', path: `${P}/:service`, for: 'signed-in', agents: 'never', fresh: true, writes: 'keys', run: put },
  { method: 'DELETE', path: `${P}/:service`, for: 'signed-in', agents: 'never', fresh: true, writes: 'keys', run: drop },
]
