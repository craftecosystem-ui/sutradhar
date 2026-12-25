/**
 * The one door of the API. Finds the route, who is asking and what they may do, and answers in JSON. Rights and the four
 * things agents may never do are decided here and nowhere else, so a new route cannot forget them.
 */
import 'server-only'
import type { Access, AgentScope } from '@/shared/types'
import { countActs, isOwn } from '../agent/limits'
import { notStopped } from '../agent/stop'
import { rightsOf, turnAway } from '../auth/access'
import { endSession, personOf } from '../auth/session'
import { narrow } from '../auth/limits'
import { agentOf } from '../auth/tokens'
import { config } from '../config'
import { getDb } from '../db'
import { isOurs } from '../doors'
import { bad, HttpError, notAllowed, notFound, notOnList, personOnly } from '../errors'
import { goneOf } from '../museum/consent'
import { findMuseum, lookOnly, type MuseumInfo } from '../museum/registry'
import type { Call, Route, Who } from './call'
import { ROUTES } from './routes'

const compiled = new Map<Route, string[]>()
const partsOf = (r: Route) => { let p = compiled.get(r); if (!p) { p = r.path.split('/').filter(Boolean); compiled.set(r, p) } return p }
function match(method: string, path: string[]): { route: Route; params: Record<string, string> } | 'method' | null {
  let other = false, best: { route: Route; params: Record<string, string>; fixed: number } | null = null
  for (const route of ROUTES) {
    const p = partsOf(route)
    if (p.length !== path.length) continue
    const params: Record<string, string> = {}
    let fixed = 0
    if (!p.every((x, i) => (x.startsWith(':') ? ((params[x.slice(1)] = path[i]), path[i] !== '') : x === path[i] && ++fixed))) continue
    if (route.method !== method) { other = true; continue }
    if (!best || fixed > best.fixed) best = { route, params, fixed }
  }
  return best ?? (other ? 'method' : null)
}

const answer = (data: unknown, status: number, headers: Headers) => {
  headers.set('content-type', 'application/json; charset=utf-8')
  // a museum's address passes our answers on: nothing on the way may keep one
  if (!headers.has('cache-control')) headers.set('cache-control', 'private, no-store')
  headers.set('x-content-type-options', 'nosniff')
  return new Response(JSON.stringify(data ?? { ok: true }), { status, headers })
}

/**
 * A browser says where a request comes from; one from another site is refused. The cookie is SameSite=Lax besides, which is no
 * help between doors under one domain: a page at one could send to another, and its address is on our list. For the browser a
 * request through a door is of the same origin, as it does not see the rewrite; from one door to another it is not.
 */
function sameSite(req: Request) {
  if (req.method === 'GET' || req.method === 'HEAD') return
  const origin = req.headers.get('origin')
  if (!['same-origin', 'none'].includes(req.headers.get('sec-fetch-site') ?? 'none')) notAllowed('This was sent from another site.')
  if (origin && !isOurs(origin, req.headers.get('host'))) notAllowed('This was sent from another site.')
}

async function readJson(req: Request, max: number, any = false): Promise<Record<string, unknown>> {
  if (!any && !(req.headers.get('content-type') ?? '').includes('json')) throw new HttpError(415, 'bad_request', 'Send JSON.')
  const chunks: Uint8Array[] = []
  let n = 0
  for await (const c of (req.body ?? []) as AsyncIterable<Uint8Array>) { n += c.byteLength; if (n > max) throw new HttpError(413, 'bad_request', 'That is too much at once.'); chunks.push(c) }
  let v: unknown
  try { v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { return bad('That is not JSON.') }
  return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : bad('Send an object.')
}

/** What these write are the museums' own tables and files. Drafts, points, tasks and the like are ours and go on; the bin holds both, and decides by the kind. */
const THEIRS = new Set<Route['writes']>(['content', 'files', 'visitors'])
/** Whether what a connection may do is enough. */
export const covers = (have: AgentScope[], need: 'read' | 'propose' | 'draft') => (need === 'read' ? have.length > 0 : need === 'propose' ? have.includes('propose') || have.includes('draft') : have.includes('draft'))
const NO_ACCESS: Access = { role: null, rights: [], from: [] }

export async function handle(req: Request, path: string[]): Promise<Response> {
  const headers = new Headers()
  let route: Route | undefined
  try {
    const found = match(req.method, path)
    if (!found) return notFound('There is nothing at this address.')
    if (found === 'method') throw new HttpError(405, 'bad_request', 'That cannot be done with this address.')
    route = found.route
    const { params } = found, bearer = req.headers.get('authorization')
    if (!bearer) sameSite(req)
    if (route.bare) return answer(await route.bare(req), 200, headers)
    const db = await getDb()

    let who: Who | null = null
    if (route.for !== 'open') {
      const agent = bearer ? await agentOf(db, bearer) : null
      if (bearer && !agent) throw new HttpError(401, 'sign_in', 'This connection has ended. Connect again.')
      const person = agent ? agent.person : await personOf(db, req)
      if (!person) throw new HttpError(401, 'sign_in', 'Please sign in.')
      who = { person, rights: agent ? narrow(await rightsOf(db, person), agent.limits, agent.helper) : await rightsOf(db, person), agent: agent && { id: agent.id, key: agent.key, name: agent.name, scopes: agent.scopes, limits: agent.limits } }
      // taken off the roster, or never on it: the session ends here, whatever was asked. A connection has ended in agentOf
      if (!who.rights.admitted) { await endSession(db, req, headers); if (person.verified) await turnAway(db, person.email, who.rights.standing); return notOnList(person.email) }
      if (who.agent) {
        if (route.agents === 'never') return personOnly()
        if (!covers(who.agent.scopes, route.agents)) notAllowed('This connection may not do that. Its person can allow more under Connections.')
        // kept to some records or languages, it has no business with files and the bin; which records, mayEdit says
        if ((who.agent.limits.types || who.agent.limits.langs) && route.agents === 'draft' && route.writes !== 'changes') notAllowed('This connection is kept to some records or languages: it adds no files and takes nothing out of the bin.')
      }
    }

    // a script on a museum's own page shares its address with us: what gives others power needs a sign-in of today
    const fresh = () => { if (who && !(Date.now() - Date.parse(who.person.since ?? '') < config.freshHours * 3600_000)) throw new HttpError(401, 'sign_in_again', 'For this, please sign in once more.') }
    if (route.fresh) fresh()

    let museum: MuseumInfo | undefined, access = NO_ACCESS
    if (path[0] === 'museums' && params.m !== undefined && who) {
      access = who.rights.in(params.m)
      // somebody with no rights there is not told whether it exists
      if (!access.rights.includes('read')) return notFound('There is no such museum.')
      museum = await findMuseum(db, params.m)
    }
    const need: Call['need'] = (r) => { if (!access.rights.includes(r)) notAllowed() }
    if (typeof route.for === 'object') { if (!who!.rights.everywhere.includes(route.for.everywhere)) notAllowed() }
    else if (route.for !== 'open' && route.for !== 'signed-in') need(route.for)

    const shut = museum && !route.locked && (THEIRS.has(route.writes) || route.files) && lookOnly(museum)
    if (shut) throw new HttpError(409, 'look_only', shut)

    // held by a person: an agent may look, and no more. Where the address names no museum, the stop of all counts here and each museum's in its own turn
    if (who?.agent && route.writes) await notStopped(db, museum?.id ?? '*')

    // changes are counted one by one where they are written; whatever else it writes is one act
    if (museum && who && route.writes && (route.writes !== 'changes' || route.method === 'DELETE') && isOwn(who.agent)) await countActs(db, museum.id, 1)

    const call: Call = { db, req, url: new URL(req.url), params, headers, status: 200, who: who as Who, museum: museum as MuseumInfo, access, need, fresh, json: (max = 1024 * 1024, any) => readJson(req, max, any) }
    const out = await route.run(call)
    if (out instanceof Response) return out
    // words that a maker took back: an agent sees them nowhere, a person only where they still stand, and in what is old only an owner
    const gone = who && route.for !== 'open' && (who.agent || !(access.rights.includes('people') || route.now)) ? await goneOf(db, museum?.id ?? null) : null
    return answer(gone ? gone.hide(out) : out, call.status, headers)
  } catch (e) {
    if (e instanceof HttpError) return answer({ error: e.code, message: e.message, ...e.extra }, e.status, headers)
    // a database error may quote the row it refused: only its code and place go to the log
    const x = e as { code?: string; message?: string; stack?: string }
    // the pattern and not the address: in some addresses stands a word that opens something
    console.error(`[sutradhar] ${req.method} ${route?.path ?? '(no address of ours)'} failed:`, x.code ? `database ${x.code}` : x.stack ?? x.message)
    return answer({ error: 'failed', message: 'Something went wrong. Please try again.' }, 500, headers)
  }
}
