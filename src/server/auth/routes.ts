import 'server-only'
import { BASE } from '@/shared/base'
import { canMail } from '../mail'
import type { Me, Prefs, SignInOptions } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { config } from '../config'
import { getDb, json, nowIso, type Db } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { museums } from '../museum/registry'
import { doors } from '../doors'
import { mustBeOnList, rightsOf, roles, type Rights } from './access'
import { give, patchRole, people, take } from './people'
import { addMany, change, decide, history, linkFor, remove, suspend, withoutSecond } from './roster'
import { checkGoogle, onlyOnce } from './google'
import { askForAccess, byLink, changePassword, forgot, myWays, placeOf, seeLink, withPassword } from './door'
import { limiter } from './limit'
import { DEFAULTS, prefsOf } from './prefs'
import { askSecond, confirmSecond, dropSecond, hasSecond, renewCodes, startSecond, withCode } from './second'
import { accountOf, endSession, hashOf, isAddress, makeAccount, readCookie, startSession, toSignedIn, type UserRow, type Way } from './session'

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]'])

/** The sign-in for work on this computer. Every one of these must hold; otherwise the address does not exist. */
export function devSignIn(c: Pick<Call, 'req' | 'db'>): boolean {
  const host = c.req.headers.get('host') ?? '', name = URL.canParse(`http://${host}`) ? new URL(`http://${host}`).hostname : ''
  return config.devSignIn && c.db.kind === 'local' && LOCAL.has(name) && LOCAL.has(new URL(c.req.url).hostname)
}
const tries = limiter(20, 60_000)

/** The sign-in page stands even when the database does not: only the dev sign-in asks which one it is. */
const options = async (req: Request): Promise<SignInOptions> => ({ google: config.googleClientId || null, dev: config.devSignIn && devSignIn({ req, db: await getDb() }), doors: doors(), mail: canMail(), address: config.address && config.address + BASE })

async function meOf(db: Db, person: ReturnType<typeof toSignedIn>, agent: Me['agent'], narrowed?: Rights): Promise<Me> {
  const [rights, all, prefs] = await Promise.all([narrowed ?? rightsOf(db, person), museums(db), prefsOf(db, person.id)])
  const access = Object.fromEntries(all.map((m) => [m.id, rights.in(m.id)] as const).filter(([, a]) => a.rights.includes('read')))
  return { person: { id: person.id, email: person.email, name: person.name }, prefs, access, everywhere: rights.everywhere, agent, ...(agent || !rights.everywhere.includes('people') ? {} : { asking: (await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_people WHERE state = 'waiting'"))?.n ?? 0 }) }
}
/** Every way in ends here. */
const enter = async (c: Call, u: UserRow, way: Way): Promise<Me> => ((await hasSecond(c.db, u.id)) ? askSecond(c, u, way) : come(c, u, way))
async function come(c: Call, u: UserRow, way: Way): Promise<Me> {
  // signed in once more: the session before it ends
  const old = hashOf(readCookie(c.req) ?? '')
  if (await c.db.run('UPDATE sd_sessions SET ended_at = $3 WHERE hash = $1 AND person = $2 AND ended_at IS NULL', [old, u.id, nowIso()])) await c.db.run('DELETE FROM sessions WHERE token_hash = $1 AND user_id = $2', [old, u.id])
  await startSession(c.db, c.headers, u.id, way, c.req)
  return meOf(c.db, toSignedIn(u), null)
}

function readPrefs(now: Prefs, v: unknown): Prefs {
  if (typeof v !== 'object' || v === null) return bad('The preferences cannot be read.', 'prefs')
  const p = v as Record<string, unknown>, out = structuredClone(now)
  if (p.language !== undefined) out.language = typeof p.language === 'string' && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(p.language) ? p.language : bad('That language is not known.', 'prefs.language')
  for (const k of ['largerText', 'contrast', 'still', 'shortcuts'] as const) if (p[k] !== undefined) out[k] = typeof p[k] === 'boolean' ? p[k] : bad('This is on or off.', `prefs.${k}`)
  if (p.emails !== undefined) for (const k of Object.keys(DEFAULTS.emails) as (keyof Prefs['emails'])[]) { const e = (p.emails as Record<string, unknown> | null)?.[k]; if (e !== undefined) out.emails[k] = typeof e === 'boolean' ? e : bad('This is on or off.', `prefs.emails.${k}`) }
  if (p.views !== undefined) {
    if (!Array.isArray(p.views) || p.views.length > 100 || JSON.stringify(p.views).length > 50_000) return bad('Too many saved views.', 'prefs.views')
    out.views = p.views.map((x: unknown, i) => {
      const s = x as Record<string, unknown> | null, ok = s && ['id', 'name', 'museum', 'type'].every((k) => typeof s[k] === 'string') && typeof s.query === 'object' && s.query !== null
      return ok ? { id: s.id as string, name: s.name as string, museum: s.museum as string, type: s.type as string, query: Object.fromEntries(Object.entries(s.query as object).map(([k, q]) => [k, String(q)])) } : bad('A saved view cannot be read.', `prefs.views[${i}]`)
    })
  }
  if (p.kinds !== undefined) {
    const id = (x: unknown) => typeof x === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/i.test(x), all = p.kinds && typeof p.kinds === 'object' && !Array.isArray(p.kinds) ? Object.entries(p.kinds) : bad('The kinds cannot be read.', 'prefs.kinds')
    if (!all.every(([m, t]) => id(m) && id(t))) return bad('The kinds cannot be read.', 'prefs.kinds')
    out.kinds = Object.fromEntries([...Object.entries(out.kinds), ...(all as [string, string][])].slice(-300))
  }
  if (p.lists !== undefined) {
    const all = p.lists && typeof p.lists === 'object' && !Array.isArray(p.lists) ? Object.entries(p.lists) : bad('The lists cannot be read.', 'prefs.lists')
    if (!all.every(([k, v]) => /^[a-z][a-z0-9.-]{0,79}$/.test(k) && typeof v === 'string' && v.length <= 500)) return bad('The lists cannot be read.', 'prefs.lists')
    out.lists = Object.fromEntries([...Object.entries(out.lists).filter(([k]) => !all.some(([x]) => x === k)), ...(all as [string, string][])].filter(([, v]) => v).slice(-300))
  }
  return out
}

export const authRoutes: Route[] = [
  { method: 'GET', path: '/auth/options', for: 'open', agents: 'never', writes: null, bare: options, run: (c) => options(c.req) },
  { method: 'POST', path: '/auth/google', for: 'open', agents: 'never', writes: 'session', run: async (c) => {
    if (!tries(placeOf(c.req))) throw new HttpError(429, 'too_many', 'Too many tries. Please wait a minute.')
    const { credential } = await c.json(16_384), claims = await checkGoogle(credential)
    await onlyOnce(c.db, credential as string)
    await mustBeOnList(c.db, claims.email)
    return enter(c, await accountOf(c.db, claims), 'google')
  } },
  { method: 'POST', path: '/auth/dev', for: 'open', agents: 'never', writes: 'session', run: async (c) => {
    if (!devSignIn(c)) return notFound('There is nothing at this address.')
    const email = String((await c.json()).email ?? '').trim().toLowerCase()
    if (!isAddress(email)) return bad('Write a whole address.', 'email')
    await mustBeOnList(c.db, email)
    const u = (await c.db.one<UserRow>('SELECT * FROM users WHERE email = $1', [email])) ?? (await makeAccount(c.db, email, '', null))
    return enter(c, u, 'dev')
  } },
  { method: 'POST', path: '/auth/password', for: 'open', agents: 'never', writes: 'session', run: withPassword(enter) },
  { method: 'POST', path: '/auth/code', for: 'open', agents: 'never', writes: 'session', run: withCode(come) },
  { method: 'POST', path: '/auth/forgot', for: 'open', agents: 'never', writes: 'session', run: forgot },
  { method: 'POST', path: '/auth/link', for: 'open', agents: 'never', writes: null, run: seeLink },
  { method: 'POST', path: '/auth/link/password', for: 'open', agents: 'never', writes: 'session', run: byLink(enter) },
  { method: 'POST', path: '/auth/ask', for: 'open', agents: 'never', writes: 'access', run: askForAccess },
  { method: 'GET', path: '/me/ways', for: 'signed-in', agents: 'never', writes: null, run: myWays },
  { method: 'PUT', path: '/me/password', for: 'signed-in', agents: 'never', fresh: true, writes: 'session', run: changePassword },
  { method: 'POST', path: '/me/second', for: 'signed-in', agents: 'never', fresh: true, writes: 'session', run: startSecond },
  { method: 'POST', path: '/me/second/confirm', for: 'signed-in', agents: 'never', fresh: true, writes: 'session', run: confirmSecond },
  { method: 'POST', path: '/me/second/codes', for: 'signed-in', agents: 'never', fresh: true, writes: 'session', run: renewCodes },
  { method: 'POST', path: '/me/second/off', for: 'signed-in', agents: 'never', fresh: true, writes: 'session', run: dropSecond },
  { method: 'POST', path: '/auth/signout', for: 'open', agents: 'never', writes: 'session', run: async (c) => { await endSession(c.db, c.req, c.headers); return { ok: true } } },
  { method: 'GET', path: '/me', for: 'signed-in', agents: 'read', writes: null, run: (c) => meOf(c.db, c.who.person, c.who.agent && { name: c.who.agent.name, scopes: c.who.agent.scopes, limits: c.who.agent.limits }, c.who.rights) },
  { method: 'PATCH', path: '/me', for: 'signed-in', agents: 'never', writes: 'prefs', run: async (c) => {
    const b = await c.json(), { person } = c.who
    let name = person.name
    if (b.name !== undefined) {
      name = typeof b.name === 'string' ? b.name.trim() : ''
      if (!name || name.length > 60) return bad('A name has between 1 and 60 letters.', 'name')
      await c.db.run('UPDATE users SET display_name = $1 WHERE id = $2', [name, person.id])
    }
    if (b.prefs !== undefined) await c.db.run('INSERT INTO sd_prefs (person, json, updated_at) VALUES ($1, $2, $3) ON CONFLICT (person) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at', [person.id, json(readPrefs(await prefsOf(c.db, person.id), b.prefs)), nowIso()])
    return meOf(c.db, { ...person, name }, null)
  } },
  { method: 'GET', path: '/me/sessions', for: 'signed-in', agents: 'never', writes: null, run: async (c) => {
    const here = hashOf(readCookie(c.req) ?? '')
    const rows = await c.db.query<{ token_hash: string; created_at: string; expires_at: number; browser: string; way: Way; seen_at: string }>('SELECT s.token_hash, s.created_at, s.expires_at, d.browser, d.way, d.seen_at FROM sessions s JOIN sd_sessions d ON d.hash = s.token_hash WHERE s.user_id = $1 AND s.expires_at > $2 AND d.ended_at IS NULL ORDER BY s.created_at DESC', [c.who.person.id, Date.now()])
    // the list names a session by a hash of its hash, so that it cannot be used for anything else
    return { items: rows.map((r) => ({ id: hashOf(r.token_hash).slice(0, 24), since: r.created_at, until: new Date(r.expires_at).toISOString(), browser: r.browser, way: r.way, seen: r.seen_at, here: r.token_hash === here })) }
  } },
  { method: 'DELETE', path: '/me/sessions/:id', for: 'signed-in', agents: 'never', writes: 'session', run: async (c) => {
    const rows = await c.db.query<{ token_hash: string }>('SELECT hash AS token_hash FROM sd_sessions WHERE person = $1 AND ended_at IS NULL', [c.who.person.id]), hit = rows.find((r) => hashOf(r.token_hash).slice(0, 24) === c.params.id)
    if (!hit) return notFound('That session has ended already.')
    await c.db.run('DELETE FROM sessions WHERE token_hash = $1 AND user_id = $2', [hit.token_hash, c.who.person.id])
    await c.db.run('UPDATE sd_sessions SET ended_at = $2 WHERE hash = $1', [hit.token_hash, nowIso()])
    return { ok: true }
  } },
  // who may change whom is decided in people.ts, museum by museum
  { method: 'GET', path: '/people', for: 'signed-in', agents: 'never', writes: null, run: people },
  { method: 'POST', path: '/people', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: give },
  { method: 'PATCH', path: '/people', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: give },
  { method: 'DELETE', path: '/people', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: take },
  { method: 'POST', path: '/people/add', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: addMany },
  { method: 'POST', path: '/people/decide', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: decide },
  { method: 'POST', path: '/people/suspend', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: suspend },
  { method: 'PATCH', path: '/people/person', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: change },
  { method: 'DELETE', path: '/people/person', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: remove },
  { method: 'POST', path: '/people/link', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: linkFor },
  { method: 'POST', path: '/people/second/off', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: withoutSecond },
  { method: 'GET', path: '/people/history', for: { everywhere: 'people' }, agents: 'never', writes: null, run: history },
  { method: 'GET', path: '/roles', for: 'signed-in', agents: 'read', writes: null, run: async (c) => ({ items: await roles(c.db) }) },
  { method: 'PATCH', path: '/roles', for: { everywhere: 'people' }, agents: 'never', fresh: true, writes: 'access', run: patchRole },
]
