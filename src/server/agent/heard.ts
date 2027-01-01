/**
 * Two things of sound a company does at once, for the person who asks:
 *   listen   a maker's recording written down. Only when an owner has allowed it for this museum, only with a key of that
 *            company, and only when this maker has agreed to exactly that. The words are answered and not kept: a person
 *            reads and corrects them, and keeps them.
 *   effects  a sound from a description, into the library, with the mark that a machine made it.
 * The price is known before, and said before. Not for agents: a voice is a person's, and money is a person's.
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { Heard, KeptSound, PaidOffer, Use } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { nowIso, type Q } from '../db'
import { bad, clash, HttpError, notFound } from '../errors'
import { consentOf, needConsent } from '../museum/consent'
import { keepSound } from '../museum/files'
import { actorOf, log } from '../museum/log'
import { lookOnly } from '../museum/registry'
import { filesOf } from '../museum/storage'
import { mustAsk, whyNotAsk } from './askers'
import { hold, letGo, noRoomFor, round, settle } from './money'
import { join } from './mp3'
import { chooseFor, refusedMine, SERVICES, type Choice } from './services'
import { EFFECT, effect, SCRIBE, scribe, speechTrouble } from './speech'
import { stopped } from './stop'

const up = (n: number) => Math.ceil(n * 100 - 1e-6) / 100
const NOT_ALLOWED = 'An owner has not allowed for this museum that recordings are sent to a company. It is switched on under Connections, at “Writing down speech”.'
/** Why it cannot be done just now, or null. */
async function why(c: Call, by: Choice, rupees: number): Promise<string | null> {
  const q = c.db, m = c.museum.id
  return (await whyNotAsk(q, m, c.who.person.id, rupees, by.own))?.why ?? (await stopped(q, m)) ?? (await noRoomFor(q, { museum: m, shared: by.shared, own: by.own, person: c.who.person.id }, rupees))
}
const mineSaid = (by: Choice) => (by.own ? ' It is paid with your own key.' : '')
const agreed = (most: unknown, rupees: number) => {
  if (!(typeof most === 'number' && most > 0 && most <= 1e6)) return bad('How much may it cost at most, in rupees?', 'most')
  if (rupees > most) return clash(`It would cost ₹${rupees} by now, more than the ₹${most} that were agreed.`)
}
/** Kept aside, asked, paid. `may`: what must still hold in the moment before anything is sent; it throws. */
async function paid<T>(c: Call, use: Use, by: Choice, rupees: number, run: (key: string) => Promise<{ got: T; rupees: number }>, may?: (q: Q) => Promise<unknown>): Promise<{ got: T; rupees: number }> {
  const ref = await hold(c.db, { museum: c.museum.id, job: `${use}-${randomUUID()}`, service: by.service, model: by.model, use, shared: by.shared, person: c.who.person.id, own: by.own }, rupees, async (q) => { await mustAsk(q, c.museum.id, c.who.person.id, rupees, by.own); await may?.(q) })
  let done: { got: T; rupees: number }
  try { done = await run(by.key()) } catch (e) {
    const t = speechTrouble(e), name = SERVICES[by.service].name
    if (t?.answered) await letGo(c.db, ref); else await settle(c.db, ref, rupees)
    if (!t) throw e
    console.error('[sutradhar] a company that hears or makes sound said no:', t.log)
    throw new HttpError(t.kind === 'later' ? 502 : 409, 'failed', (by.own ? refusedMine(name)[t.kind] : undefined) ?? { key: `${name} does not accept the key, or the key may not do this.`, credit: `The account at ${name} has no credit left, or has reached its own limit.`, later: `${name} does not answer. Please try again.` }[t.kind as string] ?? `${name} refused it.`)
  }
  await settle(c.db, ref, done.rupees)
  return done
}

/* ------------------------------------------------------------------ a recording written down */
interface Told { id: string; invite: string; title: string; lang: string; seconds: number; bytes: number }
const toldOf = async (c: Call) => (await c.db.one<Told>('SELECT s.id, s.invite, i.title, i.lang, s.seconds, octet_length(s.sound) AS bytes FROM sd_stories s JOIN sd_invites i ON i.id = s.invite WHERE s.museum = $1 AND s.id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
async function mayListen(q: Q, m: string, invite: string, person: string): Promise<Choice> {
  const by = await chooseFor(q, m, 'listen', person)
  if (typeof by === 'string') return clash(by)
  if (!by.allowed) throw new HttpError(409, 'not_allowed', by.withheld ?? NOT_ALLOWED)
  await needConsent(q, invite, 'listen')
  return by
}
async function listenOffer(c: Call): Promise<PaidOffer> {
  const s = await toldOf(c), no = (w: string): PaidOffer => ({ ok: false, why: w, sends: '', rupees: 0 })
  if (!Number(s.bytes)) return no('This story was written down, and has no sound.')
  const k = await consentOf(c.db, s.invite)
  if (!k?.uses.includes('listen')) return no('The maker has not agreed that a company’s computer writes down the recording.')
  const by = await chooseFor(c.db, c.museum.id, 'listen', c.who.person.id)
  if (typeof by === 'string') return no(by)
  if (!by.allowed) return no(by.withheld ?? NOT_ALLOWED)
  const rupees = up(SCRIBE.rupees(s.seconds)), w = await why(c, by, rupees)
  return { ok: !w, why: w, sends: `The recording, with the maker’s voice, is sent to ${SERVICES[by.service].name}.${mineSaid(by)}`, rupees }
}
async function listen(c: Call): Promise<Heard> {
  const most = (await c.json()).most, s = await toldOf(c)
  if (!Number(s.bytes)) return clash('This story was written down, and has no sound.')
  const by = await mayListen(c.db, c.museum.id, s.invite, c.who.person.id), rupees = up(SCRIBE.rupees(s.seconds))
  agreed(most, rupees)
  let sound: { mime: string; bytes: string } | undefined
  const r = await paid(c, 'listen', by, rupees, async (key) => { const x = await scribe(key, by.model, { bytes: Buffer.from(sound!.bytes, 'base64'), mime: sound!.mime, lang: s.lang }); return { got: x.text, rupees: Math.max(rupees, SCRIBE.rupees(x.seconds)) } },
    // it may have been taken back, or switched off, since the page was opened
    async (q) => { await mayListen(q, c.museum.id, s.invite, c.who.person.id); sound = (await q.one<{ mime: string; bytes: string }>("SELECT mime, encode(sound, 'base64') AS bytes FROM sd_stories WHERE museum = $1 AND id = $2", [c.museum.id, s.id])) ?? notFound('There is no such story.') })
  // or while the company listened: then nobody here gets the words
  await toldOf(c)
  await needConsent(c.db, s.invite, 'listen')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'story', `Had the recording of “${s.title}” written down by ${SERVICES[by.service].name}`, { kind: 'story', id: s.id })
  return { text: r.got.slice(0, 20_000), rupees: round(r.rupees) }
}

/* ------------------------------------------------------------------ a sound from a description */
const seconds = (v: unknown) => (typeof v === 'number' && v >= 0.5 && v <= EFFECT.most ? v : bad(`Between half a second and ${EFFECT.most} seconds.`, 'seconds'))
async function effectOffer(c: Call): Promise<PaidOffer> {
  const n = seconds(Number(c.url.searchParams.get('seconds') ?? 5)), by = await chooseFor(c.db, c.museum.id, 'sounds', c.who.person.id), shut = lookOnly(c.museum) ?? (filesOf(c.museum.id) ? null : 'The place for this museum’s files is not set up here.')
  if (typeof by === 'string' || shut) return { ok: false, why: shut ?? (by as string), sends: '', rupees: 0 }
  const rupees = up(EFFECT.rupees(n)), w = await why(c, by, rupees)
  return { ok: !w, why: w, sends: `Your description is sent to ${SERVICES[by.service].name}.${mineSaid(by)}`, rupees }
}
async function makeEffect(c: Call): Promise<KeptSound> {
  const b = await c.json(), text = typeof b.text === 'string' && b.text.trim() && b.text.trim().length <= 400 ? b.text.trim() : bad('Describe the sound in at most 400 letters.', 'text'), n = seconds(b.seconds), loop = b.loop === undefined ? false : typeof b.loop === 'boolean' ? b.loop : bad('Yes or no?', 'loop')
  const shut = lookOnly(c.museum)
  if (shut) throw new HttpError(409, 'look_only', shut)
  if (!filesOf(c.museum.id)) return clash('The place for this museum’s files is not set up here.')
  const by = await chooseFor(c.db, c.museum.id, 'sounds', c.who.person.id)
  if (typeof by === 'string') return clash(by)
  const rupees = up(EFFECT.rupees(n))
  agreed(b.most, rupees)
  const r = await paid(c, 'sounds', by, rupees, async (key) => ({ got: join([await effect(key, by.model, { text, seconds: n, loop })]), rupees }))
  const file = await keepSound(c.db, c.museum, actorOf(c.who, c.museum.id), `${text.slice(0, 60)}.mp3`, r.got.bytes, (q, id) => q.run('INSERT INTO sd_made (museum, file, how, service, model, seconds, job, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)', [c.museum.id, id, 'sound', by.service, by.model, Math.round(r.got.seconds * 10) / 10, `sounds-${id}`, nowIso()]))
  c.status = 201
  return { file, rupees: round(r.rupees) }
}

const M = '/museums/:m'
export const heardRoutes: Route[] = [
  { method: 'GET', path: `${M}/stories/:id/listen`, for: 'works', agents: 'never', writes: null, run: listenOffer },
  { method: 'POST', path: `${M}/stories/:id/listen`, for: 'works', agents: 'never', fresh: true, writes: 'sd_stories', run: listen },
  { method: 'GET', path: `${M}/effects`, for: 'works', agents: 'never', writes: null, run: effectOffer },
  { method: 'POST', path: `${M}/effects`, for: 'works', agents: 'never', fresh: true, writes: 'media', run: makeEffect },
]
