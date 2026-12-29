/**
 * How an agent is connected to a person: OAuth 2.1 for programs without a secret. The program sends the person's browser to
 * /oauth/authorize; they say yes on the screen /connect/<id>; the program changes the code, with the word it kept (PKCE,
 * S256), for a token of one hour and one to renew it with. Tokens and codes are kept only as hashes.
 */
import 'server-only'
import { ALGS, helperRoutes, helperToken } from './helpers'
import { choicesOf, isNarrow, limitsOf, readLimits } from '../auth/limits'
import { connectorRoutes } from './routes'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { BASE } from '@/shared/base'
import type { AgentScope, ConnectAsk, Connections } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { hashOf, type UserRow } from '../auth/session'
import { limiter } from '../auth/limit'
import { onList, SCOPES } from '../auth/tokens'
import { config } from '../config'
import { getDb, json, nowIso, type Db } from '../db'
import { bad, clash, notFound } from '../errors'
import { log } from '../museum/log'
import { catalog, proof, serverCard } from './found'
import { clientOf, fits, goodRedirect, isLocal, nameOf } from './clients'

const MINUTE = 60_000, ASK = 10 * MINUTE, CODE = MINUTE, TOKEN = 60 * MINUTE, RENEW = 60 * 24 * 60 * MINUTE
const later = (ms: number) => new Date(Date.now() + ms).toISOString()
const word = () => randomBytes(32).toString('base64url')

/** Our own address: from the settings; on a computer for work, the one that was asked. */
export const origin = (req: Request) => config.address || (config.production ? '' : `http://${req.headers.get('host') ?? 'localhost:3400'}`)
export const resourceOf = (req: Request) => `${origin(req)}/agent`

const OPEN = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, authorization, mcp-protocol-version', 'access-control-allow-methods': 'GET, POST, OPTIONS' }
const say = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', pragma: 'no-cache', ...OPEN } })
const no = (error: string, error_description: string, status = 400) => say({ error, error_description }, status)
/** For a person's browser, when there is nowhere safe to send it. */
const page = (text: string) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Not connected</title><body style="font:18px system-ui;max-width:32em;margin:15vh auto;padding:0 1em"><h1 style="font-size:1.4em">This agent cannot be connected</h1><p>${text}</p>`, { status: 400, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })

const MOST = 20_000
/** What was sent, and no more of it than any honest program sends: anybody may ask here. */
async function textOf(req: Request): Promise<string> {
  const parts: Uint8Array[] = []
  let n = 0
  for await (const x of (req.body ?? []) as AsyncIterable<Uint8Array>) { parts.push(x); if ((n += x.byteLength) >= MOST) break }
  return Buffer.concat(parts).toString('utf8').slice(0, MOST)
}
const registering = limiter(10, MINUTE), exchanging = limiter(60, MINUTE), asking = limiter(30, MINUTE)
const ip = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'here'

export async function oauth(req: Request, path: string): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: OPEN })
  const me = origin(req)
  if (!me) return no('temporarily_unavailable', 'This server has not been told its own address (SUTRADHAR_ADDRESS).', 503)
  try {
    if (req.method === 'GET' && path === 'oauth-protected-resource') return say({ resource: resourceOf(req), authorization_servers: [me], scopes_supported: SCOPES, bearer_methods_supported: ['header'], resource_name: 'Sutradhar' })
    if (req.method === 'GET' && path === 'oauth-authorization-server') return say({
      issuer: me, authorization_endpoint: `${me}/oauth/authorize`, token_endpoint: `${me}/oauth/token`, registration_endpoint: `${me}/oauth/register`, revocation_endpoint: `${me}/oauth/revoke`,
      response_types_supported: ['code'], grant_types_supported: ['authorization_code', 'refresh_token', 'client_credentials'], code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['none', 'private_key_jwt', 'client_secret_basic', 'client_secret_post'], token_endpoint_auth_signing_alg_values_supported: ALGS, revocation_endpoint_auth_methods_supported: ['none'],
      scopes_supported: SCOPES, client_id_metadata_document_supported: true, authorization_response_iss_parameter_supported: true,
    })
    if (req.method === 'GET' && path === 'server-card') return serverCard(me)
    if (req.method === 'GET' && path === 'ai-catalog') return catalog(me)
    if (req.method === 'GET' && path === 'openai-apps-challenge') return proof()
    const db = await getDb()
    if (req.method === 'GET' && path === 'authorize') return await authorize(req, db, me)
    if (req.method === 'POST' && path === 'register') return await register(req, db)
    if (req.method === 'POST' && path === 'token') return await token(req, db, me)
    if (req.method === 'POST' && path === 'revoke') return await revoke(req, db)
    return no('invalid_request', 'There is nothing at this address.', 404)
  } catch (e) {
    console.error(`[sutradhar] /oauth/${path} failed:`, (e as { code?: string }).code ?? (e as Error).stack)
    return no('server_error', 'Something went wrong.', 500)
  }
}

async function register(req: Request, db: Db): Promise<Response> {
  if (!registering(ip(req))) return no('temporarily_unavailable', 'Too many at once. Please wait a minute.', 429)
  const text = await textOf(req)
  let b: Record<string, unknown>
  try { b = text.length < MOST ? JSON.parse(text) : null } catch { b = null as never }
  if (typeof b !== 'object' || b === null) return no('invalid_client_metadata', 'Send the description of the program as JSON.')
  const r = b.redirect_uris
  if (!Array.isArray(r) || !r.length || r.length > 20 || !r.every(goodRedirect)) return no('invalid_redirect_uri', 'Addresses to return to are https, or http on localhost.')
  // whatever way it asked for, it is told that it has no secret (RFC 7591, 3.2.1): those are for helpers, which an owner makes
  const id = randomUUID(), name = nameOf(b.client_name, 'An agent')
  // those nobody ever connected do not pile up
  await db.run("DELETE FROM sd_clients c WHERE c.created_at < now() - interval '30 days' AND NOT EXISTS (SELECT 1 FROM sd_tokens t WHERE t.app = c.id)")
  await db.run('INSERT INTO sd_clients (id, name, redirects) VALUES ($1, $2, $3)', [id, name, json(r)])
  return say({ client_id: id, client_id_issued_at: Math.floor(Date.now() / 1000), client_name: name, redirect_uris: r, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' }, 201)
}

const back = (redirect: string, me: string, state: string | null, more: Record<string, string>) => { const u = new URL(redirect); for (const [k, v] of Object.entries({ ...more, ...(state === null ? {} : { state }), iss: me })) u.searchParams.set(k, v); return u.href }

async function authorize(req: Request, db: Db, me: string): Promise<Response> {
  if (!asking(ip(req))) return page('Too many questions at once. Please wait a minute.')
  const p = new URL(req.url).searchParams, client = await clientOf(db, p.get('client_id') ?? ''), redirect = p.get('redirect_uri') ?? ''
  // until both are known to be right, nobody is sent anywhere
  if (!client) return page('The program that asks is not known here, or its description could not be read.')
  if (!fits(client, redirect)) return page('The address it wants the answer sent to is not one of its own.')
  const state = p.get('state'), fail = (error: string, error_description: string) => Response.redirect(back(redirect, me, state, { error, error_description }), 302), challenge = p.get('code_challenge') ?? ''
  if (p.get('response_type') !== 'code') return fail('unsupported_response_type', 'Only "code".')
  if (p.get('code_challenge_method') !== 'S256' || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return fail('invalid_request', 'PKCE with S256 is needed.')
  if (state !== null && state.length > 2000) return fail('invalid_request', 'The state is too long.')
  const resource = p.get('resource')
  if (resource && !sameResource(resource, req)) return fail('invalid_target', 'This server has only one resource: its /agent.')
  const wanted = (p.get('scope') ?? '').split(' ').filter(Boolean), scopes = SCOPES.filter((s) => s === 'read' || !wanted.length || wanted.includes(s)), id = word()
  await db.run('DELETE FROM sd_asks WHERE expires_at < $1', [nowIso()])
  await db.run('INSERT INTO sd_asks (id, client, name, redirect, state, challenge, scopes, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)', [id, client.id, client.name, redirect, state, challenge, json(scopes), later(ASK)])
  return Response.redirect(`${me}${BASE}/connect/${id}`, 302)
}
const sameResource = (v: string, req: Request) => URL.canParse(v) && [resourceOf(req), origin(req)].includes(new URL(v).href.replace(/\/$/, ''))

interface Ask { id: string; client: string; name: string; redirect: string; state: string | null; challenge: string; scopes: AgentScope[]; person: string | null; granted: AgentScope[] | null; limits: unknown; code: string | null; expires_at: string; used_at: string | null; token: string | null }
interface TokenRow { id: string; person: string; app: string; scopes: AgentScope[]; revoked_at: string | null; renew_until: string }

async function token(req: Request, db: Db, me: string): Promise<Response> {
  if (!exchanging(ip(req))) return no('temporarily_unavailable', 'Too many at once. Please wait a minute.', 429)
  const b = new URLSearchParams(await textOf(req)), client = b.get('client_id') ?? '', resource = b.get('resource')
  if (resource && !sameResource(resource, req)) return no('invalid_target', 'This server has only one resource: its /agent.')
  const pair = () => ({ access: word(), renew: word() })
  const give = (x: ReturnType<typeof pair>, scopes: AgentScope[]) => say({ access_token: x.access, token_type: 'Bearer', expires_in: TOKEN / 1000, refresh_token: x.renew, scope: scopes.join(' ') })

  if (b.get('grant_type') === 'authorization_code') return db.tx(async (q) => {
    const a = await q.one<Ask>('SELECT * FROM sd_asks WHERE code = $1 FOR UPDATE', [hashOf(b.get('code') ?? '')])
    if (!a || a.client !== client || a.redirect !== b.get('redirect_uri') || !a.person || !a.granted) return no('invalid_grant', 'This code is not known.')
    if (a.used_at) { // somebody has the code who should not: what it gave ends
      await q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE id = $1 AND revoked_at IS NULL', [a.token, nowIso()])
      return no('invalid_grant', 'This code has been used.')
    }
    if (Date.parse(a.expires_at) < Date.now()) return no('invalid_grant', 'This code is too old.')
    if (createHash('sha256').update(b.get('code_verifier') ?? '').digest('base64url') !== a.challenge) return no('invalid_grant', 'The word kept by the program does not fit.')
    const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [a.person]), x = pair(), id = randomUUID()
    if (!u || !(await onList(q, u))) return no('invalid_grant', 'That person is not here any more.')
    await q.run('INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at, renew, renew_until, limits) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)', [id, a.person, u.email, a.name, a.client, hashOf(x.access), json(a.granted), later(TOKEN), hashOf(x.renew), later(RENEW), a.limits ? json(a.limits) : null])
    await q.run('UPDATE sd_asks SET used_at = $2, token = $3, expires_at = $4 WHERE id = $1', [a.id, nowIso(), id, later(ASK)])
    await log(q, null, { id: a.person, email: u.email, agent: a.name }, 'connect', `Connected ${a.name}: ${a.granted.join(', ')}`, { kind: 'connection', id })
    return give(x, a.granted)
  })

  if (b.get('grant_type') === 'refresh_token') return db.tx(async (q) => {
    const h = hashOf(b.get('refresh_token') ?? ''), t = await q.one<TokenRow & { renew: string }>('SELECT id, person, app, scopes, revoked_at, renew, renew_until FROM sd_tokens WHERE renew = $1 OR spent = $1 FOR UPDATE', [h])
    if (!t || t.app !== client || t.revoked_at) return no('invalid_grant', 'This connection has ended.')
    if (t.renew !== h) { // an old one again: one of two holders is not the program
      await q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE id = $1', [t.id, nowIso()])
      return no('invalid_grant', 'This was used before. The connection has been ended; connect again.')
    }
    if (Date.parse(t.renew_until) < Date.now()) return no('invalid_grant', 'This connection has ended.')
    const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [t.person])
    if (!u || !(await onList(q, u))) {
      await q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE id = $1', [t.id, nowIso()])
      return no('invalid_grant', 'This connection has ended.')
    }
    const wanted = (b.get('scope') ?? '').split(' ').filter(Boolean)
    if (wanted.some((s) => !t.scopes.includes(s as AgentScope))) return no('invalid_scope', 'More than the person allowed.')
    const x = pair()
    await q.run('UPDATE sd_tokens SET hash = $2, expires_at = $3, spent = renew, renew = $4, renew_until = $5 WHERE id = $1', [t.id, hashOf(x.access), later(TOKEN), hashOf(x.renew), later(RENEW)])
    return give(x, t.scopes)
  })
  if (b.get('grant_type') === 'client_credentials') {
    const access = word(), g = await helperToken(db, req, b, me, access, later(TOKEN))
    if (!g.ok) { const r = no(g.error, g.says, g.status); if (g.status === 401) r.headers.set('www-authenticate', 'Basic realm="Sutradhar"'); return r }
    return say({ access_token: access, token_type: 'Bearer', expires_in: TOKEN / 1000, scope: g.scopes.join(' ') })
  }
  return no('unsupported_grant_type', 'Only "authorization_code", "refresh_token" and, for a helper, "client_credentials".')
}
async function revoke(req: Request, db: Db): Promise<Response> {
  const h = hashOf(new URLSearchParams(await textOf(req)).get('token') ?? '')
  await db.run('UPDATE sd_tokens SET revoked_at = $2 WHERE (hash = $1 OR renew = $1) AND revoked_at IS NULL', [h, nowIso()])
  return say({}) // also when it was not known (RFC 7009)
}

/* ------------------------------------------------------------------ the screens */
const askOf = async (c: Call) => (await c.db.one<Ask>('SELECT * FROM sd_asks WHERE id = $1 AND person IS NULL AND expires_at > $2', [c.params.id, nowIso()])) ?? notFound('This question is too old or has been answered. Start again in the agent’s program.')
async function see(c: Call): Promise<ConnectAsk> {
  const a = await askOf(c), u = new URL(a.redirect)
  return { id: a.id, client: a.name, host: u.host, here: isLocal(u), scopes: a.scopes, until: a.expires_at, choices: await choicesOf(c.db, c.who.rights) }
}
async function answer(c: Call): Promise<{ to: string }> {
  const b = await c.json(), a = await askOf(c), me = origin(c.req)
  if (typeof b.allow !== 'boolean') return bad('Yes or no?', 'allow')
  if (!b.allow) { await c.db.run('DELETE FROM sd_asks WHERE id = $1', [a.id]); return { to: back(a.redirect, me, a.state, { error: 'access_denied', error_description: 'The person said no.' }) } }
  const asked = b.scopes === undefined ? a.scopes : Array.isArray(b.scopes) ? b.scopes : bad('What may it do?', 'scopes')
  if (asked.some((s) => !a.scopes.includes(s as AgentScope))) return bad('It did not ask for that.', 'scopes')
  const limits = readLimits(b.limits, await choicesOf(c.db, c.who.rights))
  const granted = SCOPES.filter((s) => s === 'read' || asked.includes(s)), code = word()
  if ((await c.db.run('UPDATE sd_asks SET person = $2, granted = $3, code = $4, expires_at = $5, limits = $6 WHERE id = $1 AND person IS NULL', [a.id, c.who.person.id, json(granted), hashOf(code), later(CODE), isNarrow(limits) ? json(limits) : null])) !== 1) return clash('This question has been answered.')
  return { to: back(a.redirect, me, a.state, { code }) }
}
async function list(c: Call): Promise<Connections> {
  const rows = await c.db.query<{ id: string; client: string; scopes: AgentScope[]; limits: unknown; created_at: string; last_used: string | null; ended: boolean }>('SELECT id, client, scopes, limits, created_at, last_used, (revoked_at IS NOT NULL OR coalesce(renew_until, expires_at) < $2) AS ended FROM sd_tokens WHERE person = $1 AND app IS DISTINCT FROM \'own\' AND coalesce(app, \'\') NOT LIKE \'helper:%\' ORDER BY created_at DESC LIMIT 200', [c.who.person.id, nowIso()])
  const me = origin(c.req)
  // through a museum's address it is still ours: agents come in there only
  return { address: me && resourceOf(c.req), items: rows.map((r) => ({ id: r.id, client: r.client, scopes: r.scopes, limits: limitsOf(r.limits), since: r.created_at, lastUsed: r.last_used, revoked: r.ended })) }
}
async function end(c: Call) {
  const r = await c.db.one<{ client: string }>('UPDATE sd_tokens SET revoked_at = coalesce(revoked_at, $3) WHERE id = $1 AND person = $2 RETURNING client', [c.params.id, c.who.person.id, nowIso()])
  if (!r) return notFound('There is no such connection.')
  await log(c.db, null, { id: c.who.person.id, email: c.who.person.email, agent: null }, 'disconnect', `Disconnected ${r.client}`, { kind: 'connection', id: c.params.id })
  return { ok: true }
}
export const agentRoutes: Route[] = [
  { method: 'GET', path: '/connect/:id', for: 'signed-in', agents: 'never', writes: null, run: see },
  { method: 'POST', path: '/connect/:id', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: answer },
  { method: 'GET', path: '/agent-tools', for: 'signed-in', agents: 'never', writes: null, run: async () => ({ items: (await import('./tools')).sayTools() }) },
  { method: 'GET', path: '/connections', for: 'signed-in', agents: 'never', writes: null, run: list },
  { method: 'DELETE', path: '/connections/:id', for: 'signed-in', agents: 'never', fresh: true, writes: 'access', run: end },
  ...connectorRoutes,
  ...helperRoutes,
]
