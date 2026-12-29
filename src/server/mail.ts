/**
 * E-mails: at most one an hour to a person, with what happened since the last one, of the kinds they chose under their account.
 * Only to people who use Sutradhar and may read that museum. Words of visitors are never in it. Sent through Amazon's SES, with
 * the same sign-in as the files; without SUTRADHAR_MAIL_FROM nothing is sent, and the account page says so.
 */
import 'server-only'
import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2'
import { boxOf } from '@/shared/address'
import { BASE } from '@/shared/base'
import type { Prefs } from '@/shared/types'
import { rightsOf } from './auth/access'
import { prefsOf } from './auth/prefs'
import { toSignedIn, type UserRow } from './auth/session'
import { config } from './config'
import { nowIso, type Db } from './db'
import { museums } from './museum/registry'

export interface Letter { to: string; subject: string; text: string; html?: string }
let client: SESv2Client | undefined
const ses = async (l: Letter) => {
  client ??= new SESv2Client({ region: config.mailRegion })
  await client.send(new SendEmailCommand({ FromEmailAddress: config.mailFrom, Destination: { ToAddresses: [l.to] }, Content: { Simple: { Subject: { Data: l.subject, Charset: 'UTF-8' }, Body: { Text: { Data: l.text, Charset: 'UTF-8' }, ...(l.html ? { Html: { Data: l.html, Charset: 'UTF-8' } } : {}) } } } }))
}
let send = ses, fake = false
/** Tests read them in its place. */
export const setMail = (f?: (l: Letter) => Promise<void>) => { send = f ?? ses; fake = !!f }
/** One letter, now. Only the outbox (post.ts) and the hourly news below send any. */
export const deliver = (l: Letter) => {
  // nobody is there, and a letter that comes back counts against us
  if (!fake && /@(.+\.)?(example\.(com|org|net)|[a-z0-9-]+\.(test|example|invalid|localhost))$/i.test(l.to)) return Promise.reject(Object.assign(new Error('kept for examples'), { name: 'MessageRejected' }))
  return send(l)
}
export const canMail = () => fake || !!config.mailFrom

type Kind = keyof Prefs['emails']
/** What a line of the log means for somebody else. */
const kindOf = (l: { action: string; line: string }): Kind | null =>
  l.action === 'propose' ? 'waiting' : l.action === 'plan-failed' || l.action === 'slow' || l.action === 'broken' ? 'trouble' : l.action === 'publish' || l.action === 'put-back' ? 'published' : l.action === 'job' && /^A job is (proposed|done)/.test(l.line) ? 'agent' : l.action === 'job' && /^A job is failed/.test(l.line) ? 'trouble' : l.action === 'story' && /^(A story arrived|The maker)/.test(l.line) ? 'visitor' : null
const HOUR = 3600_000, MOST = 40, clean = (s: string) => s.replace(/[\r\n]+/g, ' ')

/** For the scheduler. */
export async function sendMail(db: Db): Promise<number> {
  if (!canMail()) return 0
  // who has worked here; visitors of the museums have accounts in the same table and are not written to
  const people = await db.query<UserRow & { upto: string | null }>("SELECT u.*, w.upto FROM users u LEFT JOIN sd_mailed w ON w.person = u.id WHERE u.id IN (SELECT person FROM sd_prefs UNION SELECT by_id FROM sd_log WHERE by_id IS NOT NULL AND at > now() - interval '180 days') ORDER BY u.id"), all = await museums(db)
  let n = 0
  for (const u of people) {
    const until = new Date(Date.now() - 5000).toISOString()
    // the first time nothing old is told
    if (!u.upto) { await db.run('INSERT INTO sd_mailed (person, upto) VALUES ($1, $2) ON CONFLICT (person) DO NOTHING', [u.id, until]); continue }
    if (Date.now() - Date.parse(u.upto) < HOUR) continue
    const person = toSignedIn(u), wants = (await prefsOf(db, u.id)).emails, rights = await rightsOf(db, person), parts: string[] = []
    for (const m of all) {
      const mine = rights.in(m.id).rights
      if (!mine.includes('read')) continue
      const lines: string[] = [], add = (k: Kind, s: string) => { if (wants[k]) lines.push(`- ${clean(s)}`) }
      for (const l of await db.query<{ action: string; line: string; by_email: string | null; agent: string | null }>("SELECT action, line, by_email, agent FROM sd_log WHERE museum = $1 AND at > $2 AND at <= $3 AND (by_id IS DISTINCT FROM $4 OR agent IS NOT NULL OR action IN ('plan-failed', 'job')) ORDER BY id LIMIT 200", [m.id, u.upto, until, u.id])) {
        const k = kindOf(l)
        if (!k || (k === 'waiting' && !mine.includes('works')) || (k === 'agent' && l.by_email !== u.email)) continue
        add(k, `${l.line}${l.by_email && l.by_email !== u.email ? ` (${l.agent ? `${l.agent}, for ` : ''}${l.by_email})` : ''}`)
      }
      for (const t of await db.query<{ title: string }>("SELECT title FROM sd_tasks WHERE museum = $1 AND lower(who) = $2 AND by_email <> $2 AND at > $3 AND at <= $4 LIMIT 50", [m.id, u.email, u.upto, until])) add('waiting', `A task for you: ${t.title}`)
      // that there is one, not what it says
      if (wants.named) for (const r of await db.query<{ title: string; by_email: string }>("SELECT r.title, r.by_email FROM sd_named x JOIN sd_remarks r ON r.id = x.remark WHERE x.museum = $1 AND x.box = $2 AND r.by_id <> $3 AND x.read_at IS NULL AND r.at > $4 AND r.at <= $5 ORDER BY r.at LIMIT 50", [m.id, boxOf(u.email), u.id, u.upto, until])) add('named', `${r.by_email} has named you in a remark on “${r.title}”`)
      if (mine.includes('publish')) {
        const v = (await db.one<{ c: number; e: number }>('SELECT (SELECT count(*) FROM comments WHERE site = $1 AND created_at > $2 AND created_at <= $3) AS c, (SELECT count(*) FROM market_enquiries WHERE site = $1 AND created_at > $2 AND created_at <= $3) AS e', [m.id, u.upto, until]))!
        if (Number(v.c)) add('visitor', `${v.c} new ${Number(v.c) === 1 ? 'comment' : 'comments'}`)
        if (Number(v.e)) add('visitor', `${v.e} new ${Number(v.e) === 1 ? 'enquiry' : 'enquiries'}`)
      }
      if (lines.length) parts.push(`${m.name}\n${lines.slice(0, MOST).join('\n')}${lines.length > MOST ? `\n- and ${lines.length - MOST} more` : ''}${config.address ? `\n${config.address}${BASE}/m/${m.id}/publishing` : ''}`)
    }
    // taken first: two schedulers at once, and one letter
    if (!(await db.run('UPDATE sd_mailed SET upto = $2 WHERE person = $1 AND upto = $3', [u.id, until, u.upto])) || !parts.length) continue
    try { await deliver({ to: u.email, subject: parts.length === 1 ? `${clean(parts[0].split('\n')[0])}: news from Sutradhar` : 'News from your museums', text: `${parts.join('\n\n')}\n\nYou choose under “Your account” what you are written to about.${config.address ? `\n${config.address}${BASE}/account` : ''}\n` }); n++ }
    catch (e) { console.error('[sutradhar] an e-mail did not go out:', (e as Error).name); await db.run('UPDATE sd_mailed SET upto = $2, tried_at = $4 WHERE person = $1 AND upto = $3', [u.id, u.upto, until, nowIso()]) }
  }
  return n
}
