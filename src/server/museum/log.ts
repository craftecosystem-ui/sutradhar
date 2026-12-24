/** Who did what: one row in our own log, and for whatever the museum's own studio would have logged, one in the museum's (`audit_log`), word for word as it writes them. */
import 'server-only'
import type { Who } from '../api/call'
import { json, nowIso, type Q } from '../db'

/** Who writes, as the museums know people. `role` is their word for it. */
export interface Actor { id: string | null; email: string; role: 'curator' | 'admin' | 'master'; agent: string | null }
export function actorOf(who: Who, museum: string): Actor {
  const r = who.rights.in(museum).rights
  return { id: who.person.id, email: who.person.email, role: r.includes('people') ? 'master' : r.includes('publish') ? 'admin' : 'curator', agent: who.agent?.name ?? null }
}

export async function studioLog(q: Q, museum: string, a: Actor, e: { action: string; kind: string; id: string; exhibition?: string | null; line: string; detail?: unknown }) {
  // `via` tells our lines from the studio's own: GET /log shows each thing once
  const detail = json({ ...(e.detail as object | undefined), via: 'sutradhar' }) ?? ''
  await q.run(
    `INSERT INTO audit_log (site, at, actor_id, actor_email, actor_role, action, target_kind, target_id, exhibition_id, summary, detail)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [museum, nowIso(), a.id, a.email, a.role, e.action.slice(0, 60), e.kind.slice(0, 40), e.id.slice(0, 200), e.exhibition ?? null, e.line.slice(0, 300), detail.length > 8000 ? '{"truncated":true,"via":"sutradhar"}' : detail])
}
/** `line` never holds a visitor's words or address. */
export async function log(q: Q, museum: string | null, a: Pick<Actor, 'id' | 'email' | 'agent'>, action: string, line: string, record?: { kind: string; id: string }) {
  await q.run('INSERT INTO sd_log (at, museum, by_id, by_email, agent, action, kind, item, line) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [nowIso(), museum, a.id, a.email, a.agent, action, record?.kind ?? '', record?.id ?? '', line.slice(0, 500)])
}
