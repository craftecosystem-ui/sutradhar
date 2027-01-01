/**
 * What the page "People and access" does beyond one role: many at once, requests, suspending, guests with an end, links, history.
 * Whoever may do this decides for every museum; in one museum only, one can add people and change their role there.
 */
import 'server-only'
import { boxOf, isDomain } from '@/shared/address'
import type { AddVerdict, LogEntry, People } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { nowIso, type Q, type Tx } from '../db'
import { bad, clash, HttpError, notAllowed, notFound, notReady } from '../errors'
import { admitted, invitation, secondStep } from '../letters'
import { canMail } from '../mail'
import { forgetKeys, untick } from '../agent/askers'
import { log } from '../museum/log'
import { museums } from '../museum/registry'
import { post } from '../post'
import { boxSql, EVERY, isFixedOwner, rightsOf, roles } from './access'
import { endLinks, endOf, makeLink, passwordLink } from './links'
import { actor, changing, grantTo, listed, may, mine, museumOf, patternOf, people, rightsIn } from './people'
import { endSecond } from './second'
import { endAccess } from './tokens'

const AT_ONCE = 300, text = (v: unknown, most: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, most) : '')
/** A day: until it is over in India. Or a moment. */
function endFrom(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null
  const at = typeof v === 'string' ? Date.parse(/^\d{4}-\d\d-\d\d$/.test(v) ? `${v}T23:59:59+05:30` : v) : NaN
  if (Number.isNaN(at)) return bad('That is no date.', 'ends')
  return at > Date.now() ? new Date(at).toISOString() : bad('That day is over already.', 'ends')
}
interface Known { state: string; ends: string | null; shown: string; name: string | null }
const personRow = (q: Q, pattern: string) => q.one<Known>('SELECT state, ends, shown, name FROM sd_people WHERE box = $1', [boxOf(pattern)])

interface Entry { pattern: string; name: string; note: string; museum: string; role: string; ends: string | null }
/**
 * One, or a list that was pasted. `dry` says for each line what would happen, and writes nothing; without it the good lines are taken
 * and the others are said again. Nothing that is there already is changed by a list.
 */
export async function addMany(c: Call): Promise<{ lines: AddVerdict[]; done: boolean; letters: number; people?: People }> {
  const b = await c.json(), rows = Array.isArray(b.entries) ? (b.entries as Record<string, unknown>[]) : bad('Whom?', 'entries'), dry = b.dry === true, invite = b.invite === true
  if (!rows.length || rows.length > AT_ONCE) return bad(`From 1 to ${AT_ONCE} at once.`, 'entries')
  const list = await roles(c.db), lines: AddVerdict[] = [], good: Entry[] = [], seen = new Set<string>()
  for (const r of rows) {
    const say = (verdict: AddVerdict['verdict'], says: string) => { lines.push({ pattern: String(r?.pattern ?? '').slice(0, 200), verdict, says }) }
    try {
      const pattern = patternOf(r?.pattern), museum = await museumOf(c, r.museum), role = list.find((x) => x.id === r.role) ?? bad('Which role?', 'role'), key = `${boxOf(pattern)} ${museum}`, ends = endFrom(r.ends)
      if (seen.has(key)) { say('same', 'Is in the list twice.'); continue }
      seen.add(key)
      if (mine(c, pattern)) { say('wrong', 'This is you.'); continue }
      if (!may(c, museum) || role.rights.some((x) => !rightsIn(c, museum).includes(x))) { say('wrong', 'You may not give this role there.'); continue }
      if (ends && museum !== EVERY && !may(c, EVERY)) { say('wrong', 'Only who gives access in every museum can set an end date.'); continue }
      if (ends && role.id === 'owner' && museum === EVERY) { say('wrong', 'An owner of every museum has no end date.'); continue }
      const p = await personRow(c.db, pattern), has = await c.db.query<{ museum: string; role: string }>(`SELECT museum, role FROM sd_grants WHERE ${boxSql('pattern')} = $1`, [boxOf(pattern)])
      if (p?.state === 'refused' || p?.state === 'suspended') { say('barred', `Was ${p.state}. Let them in again from their own row.`); continue }
      const there = has.find((g) => g.museum === museum)
      if (there) { say('same', there.role === role.id ? 'Has this role already.' : `Is ${list.find((x) => x.id === there.role)?.name ?? there.role} there already, and stays so.`); continue }
      say(has.length ? 'more' : 'new', p?.state === 'waiting' ? 'Has asked, and is let in.' : has.length ? 'Is on the list, and gets this as well.' : 'Will be added.')
      good.push({ pattern, museum, role: role.id, ends, name: text(r.name, 60), note: text(r.note, 300) })
    } catch (e) { if (!(e instanceof HttpError)) throw e; say('wrong', e.message) }
  }
  if (dry || !good.length) return { lines, done: false, letters: 0 }
  const fresh = await changing(c, async (q) => {
    const out: Entry[] = []
    for (const e of good) {
      const p = await personRow(q, e.pattern), had = !!(await q.one(`SELECT 1 FROM sd_grants WHERE ${boxSql('pattern')} = $1`, [boxOf(e.pattern)]))
      await grantTo(q, c, e.pattern, e.museum, e.role)
      // a name or a note that is there stays; an end date is for somebody new only
      await q.run("UPDATE sd_people SET name = coalesce(name, $2), note = CASE WHEN note = '' THEN $3 ELSE note END, ends = CASE WHEN $4::boolean THEN $5::timestamptz ELSE ends END WHERE box = $1", [boxOf(e.pattern), e.name || null, e.note, !had && !p?.ends, e.ends])
      if (!had && !isDomain(e.pattern) && !out.some((x) => boxOf(x.pattern) === boxOf(e.pattern))) out.push(e)
    }
    return out
  })
  let letters = 0
  if (invite) for (const e of fresh) if (await sendInvitation(c, e.pattern)) letters++
  return { lines, done: true, letters, people: await people(c) }
}

/** "Editor in every museum", "Curator in Clay Traditions and Viewer in Metal". */
async function whatFor(c: Call, pattern: string): Promise<string> {
  const names = new Map((await museums(c.db)).map((m) => [m.id, m.name])), list = new Map((await roles(c.db)).map((r) => [r.id, r.name])), p = await personRow(c.db, pattern)
  const parts = (await c.db.query<{ museum: string; role: string }>(`SELECT museum, role FROM sd_grants WHERE ${boxSql('pattern')} = $1 ORDER BY museum`, [boxOf(pattern)])).map((g) => `${list.get(g.role) ?? g.role} in ${g.museum === EVERY ? 'every museum' : (names.get(g.museum) ?? g.museum)}`)
  return parts.length ? `Your role: ${parts.join(', ')}${p?.ends ? `, until ${new Date(p.ends).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}` : ''}.` : ''
}
interface Account { id: string; role: string; manual_role: string | null; proved: boolean; password: boolean }
const accountsOf = (q: Q, pattern: string) => q.query<Account>(`SELECT id, role, manual_role, email_verified = 1 AS proved, password_hash LIKE 'scrypt$%' AS password FROM users WHERE ${boxSql('email')} = $1`, [boxOf(pattern)])
async function sendInvitation(c: Call, pattern: string): Promise<boolean> {
  if (!canMail() || !config.address) return false
  const has = (await accountsOf(c.db, pattern)).some((a) => a.proved && a.password), what = await whatFor(c, pattern)
  const link = has ? null : passwordLink(await c.db.tx((q) => makeLink(q, 'invite', pattern, c.who.person.email, null)))
  return post(c.db, 'invitation', invitation(pattern, c.who.person.email, what, link), link ? endOf('invite') : null)
}

/** The one the row is about, if whoever asks may touch them: not themselves, not an owner of the settings, nobody with more rights. */
async function theirs(q: Q, c: Call, v: unknown): Promise<string> {
  const pattern = String(v ?? '').trim().toLowerCase()
  if (!pattern) return bad('Whom?', 'pattern')
  if (mine(c, pattern)) return notAllowed('Nobody changes their own access. Ask another owner.')
  if (isFixedOwner(pattern)) return notAllowed('This owner is named in the settings of the server and cannot be changed here.')
  const have = c.who.rights.everywhere, r = isDomain(pattern) ? null : await rightsOf(q, { email: pattern, verified: true }), list = await roles(q)
  const given = await q.query<{ role: string }>(`SELECT role FROM sd_grants WHERE ${boxSql('pattern')} = $1`, [boxOf(pattern)])
  if (r?.everywhere.some((x) => !have.includes(x)) || given.some((g) => list.find((x) => x.id === g.role)?.rights.some((x) => !have.includes(x)))) return notAllowed('They may do more than you may.')
  return pattern
}
/** After a bar or an end was lifted: nobody lets somebody back in who may then do more than they may themselves, whatever it comes from. */
async function within(q: Q, c: Call, pattern: string): Promise<void> {
  const have = c.who.rights.everywhere, r = await rightsOf(q, { email: isDomain(pattern) ? `x${pattern}` : pattern, verified: true })
  for (const m of [EVERY, ...(await museums(q)).map((x) => x.id)]) if (r.in(m).rights.some((x) => !have.includes(x))) return notAllowed('They may do more than you may. Ask an owner.')
}
/** Everywhere, at the moment it is done: the right may have been taken away while we waited. */
const still = (c: Call) => { if (!may(c, EVERY)) notAllowed() }

/** A request: yes, with a role in one or more museums, or no. No is a bar, also through a domain, until somebody lets them in. */
export async function decide(c: Call): Promise<People> {
  const b = await c.json(), note = text(b.note, 300), take = typeof b.take === 'boolean' ? b.take : bad('Yes or no?', 'take')
  const grants: { museum: string; role: string }[] = []
  if (take) for (const g of Array.isArray(b.grants) ? (b.grants as Record<string, unknown>[]) : []) grants.push({ museum: await museumOf(c, g?.museum), role: typeof g?.role === 'string' ? g.role : bad('Which role?', 'role') })
  if (take && !grants.length) return bad('Which role, and where?', 'grants')
  const ends = take ? endFrom(b.ends) : null
  const to = await changing(c, async (q) => {
    still(c)
    const pattern = await theirs(q, c, b.pattern), p = await personRow(q, pattern)
    if (p?.state !== 'waiting') return clash('This request has been answered already.')
    if (!take) {
      await q.run("UPDATE sd_people SET state = 'refused', decided_by = $2, decided_at = $3, note = CASE WHEN $4 = '' THEN note ELSE $4 END WHERE box = $1", [boxOf(pattern), c.who.person.email, nowIso(), note])
      await endLinks(q, pattern); await endAccess(q, boxOf(pattern))
      await log(q, null, actor(c), 'access', `Refused the request of ${p.shown}`, { kind: 'person', id: boxOf(pattern) })
      return null
    }
    for (const g of grants) await grantTo(q, c, p.shown, g.museum, g.role)
    if (ends && grants.some((g) => g.museum === EVERY && g.role === 'owner')) return bad('An owner of every museum has no end date.', 'ends')
    await q.run("UPDATE sd_people SET ends = $2, note = CASE WHEN $3 = '' THEN note ELSE $3 END WHERE box = $1", [boxOf(pattern), ends, note])
    return p.shown
  })
  if (to) await post(c.db, 'admitted', admitted(to, c.who.person.email, await whatFor(c, to)))
  return people(c)
}
/** `on`: out at once, everywhere, with what they had kept for the day they come back. Off: they, or somebody who was refused, may come in again. */
export async function suspend(c: Call): Promise<People> {
  const b = await c.json(), on = typeof b.on === 'boolean' ? b.on : bad('On or off?', 'on'), note = text(b.note, 300)
  await changing(c, async (q) => {
    still(c)
    const pattern = await theirs(q, c, b.pattern), box = boxOf(pattern), p = await personRow(q, pattern)
    if (on) {
      if (p?.state === 'suspended') return clash('They are suspended already.')
      if (!p && !(await listed(q, pattern))) return notFound('They are not on the list.')
      await q.run("INSERT INTO sd_people (box, shown, state, added_by, decided_by, decided_at, note) VALUES ($1, $2, 'suspended', $3, $3, $4, $5) ON CONFLICT (box) DO UPDATE SET state = 'suspended', decided_by = $3, decided_at = $4, note = CASE WHEN $5 = '' THEN sd_people.note ELSE $5 END", [box, pattern, c.who.person.email, nowIso(), note])
      await endLinks(q, pattern); await endAccess(q, isDomain(pattern) ? pattern : box)
    } else {
      if (p?.state !== 'suspended' && p?.state !== 'refused') return clash('They are not suspended.')
      const has = await q.one(`SELECT 1 FROM sd_grants WHERE ${boxSql('pattern')} = $1`, [box])
      // with no role of their own there is nothing to come back to but their domain or the museums' list
      if (has || (await listed(q, pattern))) await q.run("UPDATE sd_people SET state = 'active', decided_by = $2, decided_at = $3 WHERE box = $1", [box, c.who.person.email, nowIso()])
      else await q.run('DELETE FROM sd_people WHERE box = $1', [box])
      await within(q, c, pattern)
    }
    await log(q, null, actor(c), 'access', `${on ? 'Suspended' : p?.state === 'refused' ? 'Lifted the refusal of' : 'Brought back'} ${pattern}${note ? `: ${note}` : ''}`, { kind: 'person', id: box })
  })
  return people(c)
}
/** Name, note, and the end of a guest's time. */
export async function change(c: Call): Promise<People> {
  const b = await c.json(), ends = b.ends === undefined ? undefined : endFrom(b.ends)
  await changing(c, async (q) => {
    still(c)
    const pattern = await theirs(q, c, b.pattern), box = boxOf(pattern), said: string[] = []
    if (!(await personRow(q, pattern))) {
      if (!(await listed(q, pattern))) return notFound('They are not on the list.')
      await q.run("INSERT INTO sd_people (box, shown, state, added_by) VALUES ($1, $2, 'active', $3)", [box, pattern, c.who.person.email])
    }
    if (ends !== undefined) {
      if (ends && (await q.one(`SELECT 1 FROM sd_grants WHERE ${boxSql('pattern')} = $1 AND museum = $2 AND role = 'owner'`, [box, EVERY]))) return bad('An owner of every museum has no end date.', 'ends')
      await q.run('UPDATE sd_people SET ends = $2 WHERE box = $1', [box, ends]); said.push(ends ? `access until ${ends.slice(0, 10)}` : 'no end date')
      await within(q, c, pattern)
    }
    if (b.name !== undefined) { await q.run('UPDATE sd_people SET name = $2 WHERE box = $1', [box, text(b.name, 60) || null]); said.push('name') }
    if (b.note !== undefined) { await q.run('UPDATE sd_people SET note = $2 WHERE box = $1', [box, text(b.note, 300)]); said.push('note') }
    if (said.length) await log(q, null, actor(c), 'access', `Changed ${pattern}: ${said.join(', ')}`, { kind: 'person', id: box })
  })
  return people(c)
}
/** Off the list, with every role that was given here. A bar goes with it, so whoever was refused can ask again. */
export async function remove(c: Call): Promise<People> {
  await changing(c, async (q) => {
    still(c)
    const pattern = await theirs(q, c, c.url.searchParams.get('pattern')), box = boxOf(pattern)
    const n = (await q.run(`DELETE FROM sd_grants WHERE ${boxSql('pattern')} = $1`, [box])) + (await q.run('DELETE FROM sd_people WHERE box = $1', [box]))
    if (!n) return notFound('Nothing was given to them here.')
    await within(q, c, pattern)
    await untick(q, pattern, EVERY)
    await forgetKeys(q, pattern, true)
    await endLinks(q, pattern); await endAccess(q, isDomain(pattern) ? pattern : box)
    await log(q, null, actor(c), 'access', `Took ${pattern} off the list`, { kind: 'person', id: box })
  })
  return people(c)
}

/**
 * The invitation once more by letter, or, when letters do not arrive, a link to pass on by hand. Whoever opens such a link counts as the
 * one the address belongs to, on the word of the owner who made it. So a link by hand is only for owners of every museum, and only for
 * somebody new: an account that was proved, at a museum or here, is never opened this way, nor one with a role at the museums.
 */
export async function linkFor(c: Call): Promise<{ sent: boolean; link: string | null; until: string | null }> {
  const b = await c.json(), pattern = await theirs(c.db, c, b.pattern)
  if (isDomain(pattern)) return bad('A whole domain gets no letter.', 'pattern')
  const r = await rightsOf(c.db, { email: pattern, verified: true })
  if (!r.admitted) return clash('They may not come in. Let them in first.')
  if (b.send === true) {
    if (!canMail() || !config.address) return notReady('This server sends no e-mail yet.')
    const sent = await sendInvitation(c, pattern)
    if (sent) await log(c.db, null, actor(c), 'access', `Sent ${pattern} an invitation`, { kind: 'person', id: boxOf(pattern) })
    return { sent, link: null, until: null }
  }
  if ((await rightsOf(c.db, c.who.person)).in(EVERY).role !== 'owner') return notAllowed('Only an owner of every museum can make a link to pass on.')
  if (!config.address) return notReady('This server has not been told its own address (SUTRADHAR_ADDRESS).')
  const token = await changing(c, async (q: Tx) => {
    const shared = await q.one(`SELECT 1 FROM access_list WHERE ${boxSql('pattern')} = $1 OR pattern = $2 LIMIT 1`, [boxOf(pattern), pattern.replace(/^.*@/, '@')])
    if (shared || (await accountsOf(q, pattern)).some((a) => a.proved || a.role !== 'visitor' || a.manual_role)) return clash('They have an account already, here or at a museum, so only they can open it: with Google, or with “Forgot password?”.')
    await log(q, null, actor(c), 'access', `Made a link for ${pattern} to pass on`, { kind: 'person', id: boxOf(pattern) })
    return makeLink(q, 'invite', pattern, c.who.person.email)
  })
  return { sent: false, link: passwordLink(token), until: endOf('invite') }
}

/** For somebody who has lost their phone and their recovery codes. Only an owner of every museum; the letter tells them who it was. */
export async function withoutSecond(c: Call): Promise<People> {
  const b = await c.json()
  if ((await rightsOf(c.db, c.who.person)).in(EVERY).role !== 'owner') return notAllowed('Only an owner of every museum can take a second step away.')
  const to = await changing(c, async (q) => {
    still(c)
    const pattern = await theirs(q, c, b.pattern), all = isDomain(pattern) ? [] : await q.query<{ id: string; email: string }>(`SELECT id, email FROM users WHERE ${boxSql('email')} = $1`, [boxOf(pattern)]), off: string[] = []
    for (const a of all) if (await endSecond(q, a.id)) off.push(a.email)
    if (!off.length) return clash('They have no second step.')
    await log(q, null, actor(c), 'access', `Took away the second step of ${pattern}`, { kind: 'person', id: boxOf(pattern) })
    return off
  })
  for (const email of to) await post(c.db, 'second', secondStep(email, 'taken', 0, c.who.person.email))
  return people(c)
}

/** Everything that was done about one address, newest first. */
export async function history(c: Call): Promise<{ items: LogEntry[] }> {
  const box = boxOf(String(c.url.searchParams.get('pattern') ?? ''))
  const rows = await c.db.query<{ id: number; at: string; museum: string | null; by_email: string | null; action: string; line: string }>(`SELECT id, at, museum, by_email, action, line FROM sd_log WHERE kind = 'person' AND ${boxSql('item')} = $1 ORDER BY id DESC LIMIT 200`, [box])
  return { items: rows.map((r) => ({ id: `here-${r.id}`, at: r.at, museum: r.museum, by: r.by_email, agent: null, action: r.action, record: { kind: 'person', id: box }, line: r.line, from: 'here' })) }
}
