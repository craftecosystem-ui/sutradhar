/**
 * Helpers: programs that work while nobody is there (io.modelcontextprotocol/oauth-client-credentials). An owner of a museum
 * makes one, for that museum alone; it reads and proposes, nothing more, and works in its maker's name: when they are no
 * longer an owner there, or off the roster, it has ended. It proves itself by a key of its own, of which we have only the
 * public half, or by a word that is shown once.
 */
import 'server-only'
import { createPublicKey, randomBytes, randomUUID, type KeyObject } from 'node:crypto'
import { decodeJwt, jwtVerify } from 'jose'
import type { AgentScope, Helper, HelperMade, Helpers } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { rightsOf } from '../auth/access'
import { choicesOf, limitsOf, readLimits } from '../auth/limits'
import { hashOf, toSignedIn, type UserRow } from '../auth/session'
import { json, nowIso, type Db, type Q, type Tx } from '../db'
import { bad, clash, notFound } from '../errors'
import { log } from '../museum/log'
import { nameOf } from './clients'
import { firstTime } from './once'

export const CREDENTIALS = 'io.modelcontextprotocol/oauth-client-credentials', ALGS = ['ES256', 'EdDSA', 'RS256'], ASSERTION = 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer'
const MOST = 10, LONGEST = 10 * 60
export interface HelperRow { id: string; museum: string; name: string; person: string; email: string; scopes: AgentScope[]; limits: unknown; secret: string | null; jwk: Record<string, unknown> | null; at: string; last_used: string | null; ended_at: string | null }
export const appOf = (id: string) => `helper:${id}`

/** Which way of signing a key is for; null: one we do not take. */
function algOf(k: KeyObject): string | null {
  const d = k.asymmetricKeyDetails
  return k.asymmetricKeyType === 'ed25519' ? 'EdDSA' : k.asymmetricKeyType === 'ec' && d?.namedCurve === 'prime256v1' ? 'ES256' : k.asymmetricKeyType === 'rsa' && (d?.modulusLength ?? 0) >= 2048 ? 'RS256' : null
}
function readKey(v: unknown): Record<string, unknown> {
  if (typeof v !== 'string' || v.length > 10_000) return bad('Paste the public key as text.', 'key')
  const t = v.trim()
  let jwk: Record<string, unknown> | null = null
  if (t.startsWith('{')) try { jwk = JSON.parse(t) as Record<string, unknown> } catch { return bad('This key cannot be read.', 'key') }
  if (/PRIVATE KEY/.test(t) || (jwk && ('d' in jwk || 'k' in jwk))) return bad('This is the private key. It stays with your program and is shown to nobody: make a new pair, and paste the public one.', 'key')
  try {
    const k = jwk ? createPublicKey({ key: jwk, format: 'jwk' }) : createPublicKey(t)
    if (algOf(k)) return k.export({ format: 'jwk' }) as Record<string, unknown>
  } catch { /* said below */ }
  return bad('This is not a public key we can use: Ed25519, P-256, or RSA of at least 2048 bits, as PEM or JWK.', 'key')
}

const show = (r: HelperRow): Helper => { const l = limitsOf(r.limits); return { id: r.id, name: r.name, by: r.email, at: r.at, lastUsed: r.last_used, scopes: r.scopes, types: l.types, langs: l.langs, proves: r.jwk ? 'key' : 'secret' } }
async function list(c: Call): Promise<Helpers> {
  const rows = await c.db.query<HelperRow>('SELECT * FROM sd_helpers WHERE museum = $1 AND ended_at IS NULL ORDER BY at DESC', [c.museum.id])
  return { items: rows.map(show) }
}
async function make(c: Call): Promise<HelperMade> {
  const b = await c.json(), name = nameOf(b.name, ''), museum = c.museum.id
  if (!name) return bad('Give it a name.', 'name')
  if (b.how !== 'read' && b.how !== 'propose') return bad('It reads, or it reads and proposes.', 'how')
  const l = readLimits({ types: b.types ?? null, langs: b.langs ?? null, museums: [museum] }, await choicesOf(c.db, c.who.rights)), jwk = b.key === undefined || b.key === null ? null : readKey(b.key), secret = jwk ? null : `sdh_${randomBytes(32).toString('base64url')}`
  const row: HelperRow = { id: randomUUID(), museum, name, person: c.who.person.id, email: c.who.person.email, scopes: b.how === 'read' ? ['read'] : ['read', 'propose'], limits: l, secret: secret && hashOf(secret), jwk, at: nowIso(), last_used: null, ended_at: null }
  await c.db.tx(async (q) => {
    const n = (await q.one<{ n: number }>('SELECT count(*)::int AS n FROM sd_helpers WHERE museum = $1 AND ended_at IS NULL', [museum]))?.n ?? 0
    if (n >= MOST) return clash(`This museum has ${MOST} helpers already. End one first.`)
    await q.run('INSERT INTO sd_helpers (id, museum, name, person, email, scopes, limits, secret, jwk, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)', [row.id, museum, name, row.person, row.email, json(row.scopes), json(l), row.secret, jwk && json(jwk), row.at])
    await log(q, museum, { id: row.person, email: row.email, agent: null }, 'connect', `Made the helper ${name}: ${row.scopes.join(', ')}`, { kind: 'helper', id: row.id })
  })
  return { ...show(row), secret }
}
async function end(c: Call): Promise<{ ok: true }> {
  await c.db.tx(async (q) => {
    const r = await q.one<HelperRow>('UPDATE sd_helpers SET ended_at = $3, ended_by = $4, secret = NULL WHERE id = $1 AND museum = $2 AND ended_at IS NULL RETURNING *', [c.params.id, c.museum.id, nowIso(), c.who.person.email])
    if (!r) return notFound('There is no such helper here.')
    await q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE app = $1 AND revoked_at IS NULL', [appOf(r.id), nowIso()])
    await log(q, c.museum.id, { id: c.who.person.id, email: c.who.person.email, agent: null }, 'disconnect', `Ended the helper ${r.name}`, { kind: 'helper', id: r.id })
  })
  return { ok: true }
}

/* ------------------------------------------------------------------ at the token's address */
/** Which helper a request proves to be; null: none, and nothing is said of why. */
async function proved(db: Db, req: Request, b: URLSearchParams, me: string): Promise<string | null> {
  const basic = /^Basic ([A-Za-z0-9+/=]{1,2000})$/i.exec(req.headers.get('authorization') ?? '')?.[1], said = b.get('client_assertion'), body = b.get('client_secret')
  // one way at a time (RFC 6749, 2.3)
  if ([basic, said, body].filter((x) => x !== undefined && x !== null).length !== 1) return null
  if (said) {
    if (b.get('client_assertion_type') !== ASSERTION || said.length > 8000) return null
    let id: string
    try { id = String(decodeJwt(said).sub ?? '') } catch { return null }
    if (b.get('client_id') && b.get('client_id') !== id) return null
    const r = await db.one<HelperRow>('SELECT * FROM sd_helpers WHERE id = $1 AND ended_at IS NULL', [id])
    if (!r?.jwk) return null
    try {
      const k = createPublicKey({ key: r.jwk, format: 'jwk' }), { payload: p } = await jwtVerify(said, k, { issuer: id, subject: id, audience: me, algorithms: [algOf(k)!], requiredClaims: ['exp', 'iat', 'jti'], clockTolerance: 30 })
      if (Array.isArray(p.aud) && p.aud.length !== 1) return null
      if (p.exp! - Date.now() / 1000 > LONGEST + 30) return null
      return (await firstTime(db, { person: id, tool: 'assertion', word: `${id} ${p.jti}` }, LONGEST + 120)) ? id : null
    } catch { return null }
  }
  let id = b.get('client_id') ?? '', secret = body ?? ''
  if (basic) try { const t = Buffer.from(basic, 'base64').toString('utf8'), i = t.indexOf(':'), un = (x: string) => decodeURIComponent(x.replace(/\+/g, ' ')); id = un(t.slice(0, i)); secret = un(t.slice(i + 1)) } catch { return null }
  if (basic && b.get('client_id') && b.get('client_id') !== id) return null
  return (await db.one<{ id: string }>('SELECT id FROM sd_helpers WHERE id = $1 AND secret = $2 AND ended_at IS NULL', [id, hashOf(secret)]))?.id ?? null
}
export type Given = { ok: true; scopes: AgentScope[] } | { ok: false; error: string; says: string; status?: number }
/** A token of one hour, without one to renew it: the helper proves itself again. */
export async function helperToken(db: Db, req: Request, b: URLSearchParams, me: string, access: string, ends: string): Promise<Given> {
  const id = await proved(db, req, b, me)
  if (!id) return { ok: false, error: 'invalid_client', says: 'This helper is not known, has ended, or did not prove itself.', status: 401 }
  return db.tx(async (q) => {
    const r = await q.one<HelperRow>('SELECT * FROM sd_helpers WHERE id = $1 AND ended_at IS NULL FOR UPDATE', [id])
    if (!r || !(await stillOwner(q, r))) return { ok: false, error: 'invalid_grant', says: 'This helper has ended: who made it no longer decides about access in that museum.' }
    const wanted = (b.get('scope') ?? '').split(' ').filter(Boolean)
    if (wanted.some((s) => !r.scopes.includes(s as AgentScope))) return { ok: false, error: 'invalid_scope', says: 'More than its owner allowed.' }
    const scopes = wanted.length ? r.scopes.filter((s) => s === 'read' || wanted.includes(s)) : r.scopes
    // its old ones do not pile up
    await q.run("DELETE FROM sd_tokens WHERE app = $1 AND expires_at < now() - interval '1 day'", [appOf(id)])
    await q.run('INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at, limits) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [randomUUID(), r.person, r.email, r.name, appOf(id), hashOf(access), json(scopes), ends, json(r.limits)])
    await q.run('UPDATE sd_helpers SET last_used = $2 WHERE id = $1', [id, nowIso()])
    return { ok: true, scopes }
  })
}
async function stillOwner(q: Q | Tx, r: HelperRow) {
  const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [r.person])
  return !!u && (await rightsOf(q, toSignedIn(u))).in(r.museum).rights.includes('people')
}
export const helperRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/helpers', for: 'people', agents: 'never', writes: null, run: list },
  { method: 'POST', path: '/museums/:m/helpers', for: 'people', agents: 'never', fresh: true, writes: 'access', run: make },
  { method: 'DELETE', path: '/museums/:m/helpers/:id', for: 'people', agents: 'never', fresh: true, writes: 'access', run: end },
]
