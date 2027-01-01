/**
 * The companies whose services are paid with a key, and who does what. A key is a museum's own, or one for all museums ('*');
 * the museum's own goes first. It can be entered only for a company something here is finished with, is tried before it is
 * kept, lies sealed to its museum and its company, and is never answered, logged or given to an agent.
 *
 * A person may keep keys of their own (mine.ts). What a person starts goes with theirs first (chooseFor, keyForPerson); who pays is then written down
 * with the work, which keeps to it or stops: it never turns to another key by itself. `choose` and `keyFor` know the museum's keys alone.
 */
import 'server-only'
import type { AgentCompany, OwnKey, Service, ServiceKey, ServiceModel, Services, ServiceState, Use, UseState } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { canSeal, seal, unseal } from '../auth/seal'
import { config } from '../config'
import { json, nowIso, type Q } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { actorOf, log } from '../museum/log'
import { COMPANIES, isCompany, type AgentService, type Trouble } from './companies'
import { ALL, moneyOf, readLimit, setLimit, spending } from './money'
import { SARVAM_TRANSLATES } from './translate'
import { EFFECT, SCRIBE, SPEAKERS, speaks, speechTrouble, type SpeechService } from './speech'

interface Def {
  name: string
  sends: string
  looks: string
  key: RegExp
  /** Where one gets it. */
  from: string
  /** What is finished with it, and the models for it whose price we know; the first is the one we suggest. */
  uses: Partial<Record<Use, string[]>>
  price(model: string): string
  probe(key: string): Promise<void>
  list(key: string): Promise<{ id: string; name: string }[]>
  trouble(e: unknown): { kind: Trouble; log: string } | null
}
export const NOT_YET = 'Nothing here works with it yet, so no key can be entered.'
const forAgents = (id: AgentService, more: Pick<Def, 'sends' | 'looks' | 'from'>): Def => {
  const c = COMPANIES[id]
  return { ...more, name: c.name, key: c.key, uses: { agent: c.models, translate: c.models, pictures: c.models }, price: c.price, probe: (key) => c.probe(key, c.models[0]), list: c.list, trouble: c.trouble }
}
const forSpeech = (id: SpeechService, more: Pick<Def, 'sends' | 'looks' | 'from'>): Def => {
  const c = SPEAKERS[id]
  // what their keys look like is written nowhere, so little is asked of it here: the company itself says whether it holds
  return { ...more, name: c.name, key: /^[!-~]{20,300}$/, uses: { guide: c.models }, price: c.price, probe: c.probe, list: c.list, trouble: speechTrouble }
}
const sarvamDef = (d: Def): Def => ({ ...d, uses: { ...d.uses, translate: [SARVAM_TRANSLATES] }, price: (m) => (m === SARVAM_TRANSLATES ? '₹2 for 1,000 letters, without GST' : d.price(m)) })
const elevenDef = (d: Def): Def => ({ ...d, uses: { ...d.uses, sounds: EFFECT.models, listen: SCRIBE.models }, price: (m) => (EFFECT.models.includes(m) ? EFFECT.price : SCRIBE.models.includes(m) ? SCRIBE.price : d.price(m)) })
const AGENT_SENDS = (name: string) => `What you ask, and the records and pictures the agent reads for it, are sent to ${name}.`
export const SERVICES: Record<Service, Def> = {
  anthropic: forAgents('anthropic', { sends: AGENT_SENDS('Anthropic'), looks: 'sk-ant-…', from: 'https://platform.claude.com/settings/keys' }),
  openai: forAgents('openai', { sends: AGENT_SENDS('OpenAI'), looks: 'sk-…', from: 'https://platform.openai.com/api-keys' }),
  google: forAgents('google', { sends: `${AGENT_SENDS('Google')} Use a key of a project with billing: with Google’s free tier, Google uses what is sent to improve its products, and people there may read it.`, looks: 'one long word', from: 'https://aistudio.google.com/api-keys' }),
  elevenlabs: elevenDef(forSpeech('elevenlabs', { sends: 'The texts you have spoken, and the sounds you describe, are sent to ElevenLabs; recordings of makers only when an owner has allowed it and the maker has agreed. Its sounds may be used by a museum only with a paid plan there.', looks: 'one long word', from: 'https://elevenlabs.io/app/developers/api-keys' })),
  sarvam: sarvamDef(forSpeech('sarvam', { sends: 'The texts you have spoken or translated are sent to Sarvam, in India.', looks: 'one long word', from: 'https://indus.sarvam.ai' })),
}
export const IDS = Object.keys(SERVICES) as Service[]
/** `asks`: what makers or visitors said may be in it, so an owner allows it first. */
const USES: Record<Use, { name: string; asks?: true }> = {
  agent: { name: 'The museum’s own agent', asks: true }, texts: { name: 'Short texts' }, translate: { name: 'Translation' }, pictures: { name: 'Describing pictures' },
  guide: { name: 'The spoken guide' }, sounds: { name: 'Sound effects' }, listen: { name: 'Writing down speech', asks: true }, backgrounds: { name: 'Made pictures, for backgrounds' },
}
const USE_IDS = Object.keys(USES) as Use[]
export const serviceIn = (v: unknown): Service => (typeof v === 'string' && Object.hasOwn(SERVICES, v) ? (v as Service) : notFound('There is no such company here.'))
export const usesOf = (s: Service) => USE_IDS.filter((u) => SERVICES[s].uses[u]?.length)

/* ------------------------------------------------------------------ keys */
interface KeyRow { museum: string; service: Service; sealed: string; last4: string; by_email: string; at: string }
const lockFor = (museum: string, s: Service) => `${museum}/${s}`
/** The key of the first building, sealed for its museum only: sealed again, for museum and company. It stays where it was, for a server that still runs the old program. */
async function moveOld(q: Q, museum: string): Promise<void> {
  if (museum === ALL || !canSeal()) return
  const r = await q.one<{ company: AgentCompany; sealed: string; last4: string; model: string; month_limit: number | string; by_email: string; at: string }>(
    'SELECT k.* FROM sd_keys k WHERE k.museum = $1 AND NOT EXISTS (SELECT 1 FROM sd_service_keys s WHERE s.museum = k.museum AND s.service = k.company AND s.at >= k.at)', [museum])
  if (!r || !isCompany(r.company)) return
  let key: string
  // of another museum, or sealed with another word: it was of no use before either
  try { key = unseal(museum, r.sealed) } catch { return }
  await putRow(q, { museum, service: r.company, sealed: seal(lockFor(museum, r.company), key), last4: r.last4, by_email: r.by_email, at: r.at })
  await q.run('INSERT INTO sd_money (museum, month_limit, by_email, at) VALUES ($1, $2, $3, $4) ON CONFLICT (museum) DO NOTHING', [museum, Number(r.month_limit), r.by_email, r.at])
  await q.run("INSERT INTO sd_service_uses (museum, what, service, model, by_email, at) VALUES ($1, 'agent', $2, $3, $4, $5) ON CONFLICT (museum, what) DO NOTHING", [museum, r.company, r.model, r.by_email, r.at])
}
const putRow = (q: Q, r: KeyRow) => q.run('INSERT INTO sd_service_keys (museum, service, sealed, last4, by_email, at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, service) DO UPDATE SET sealed = excluded.sealed, last4 = excluded.last4, by_email = excluded.by_email, at = excluded.at', [r.museum, r.service, r.sealed, r.last4, r.by_email, r.at])
/** A museum's own keys and those for all. */
async function keysFor(q: Q, museum: string): Promise<{ own: Map<Service, KeyRow>; all: Map<Service, KeyRow> }> {
  await moveOld(q, museum)
  const rows = await q.query<KeyRow>('SELECT * FROM sd_service_keys WHERE museum = $1 OR museum = $2', [museum, ALL]), of = (m: string) => new Map(rows.filter((r) => r.museum === m && Object.hasOwn(SERVICES, r.service)).map((r) => [r.service, r]))
  return { own: museum === ALL ? new Map() : of(museum), all: of(ALL) }
}
const toKey = (r: KeyRow | undefined): ServiceKey | null => (r ? { last4: r.last4, by: r.by_email, at: r.at } : null)

/* ------------------------------------------------------------------ who does what */
interface UseRow { what: Use; service: Service | null; model: string | null; allowed: boolean | null; voices: UseState['voices'] }
export interface Choice { service: Service; model: string; /** With the key for all museums. */ shared: boolean; chosen: boolean; allowed: boolean; /** With a key of the person's own. */ own: boolean; /** Why the owner's word about what makers and visitors said does not hold for this key. */ withheld: string | null; key(): string }
function decide(use: Use, row: UseRow | undefined, k: Awaited<ReturnType<typeof keysFor>>): Choice | string {
  const have = (s: Service) => k.own.get(s) ?? k.all.get(s), can = IDS.filter((s) => SERVICES[s].uses[use]?.length)
  if (!can.length) return 'This is not built yet.'
  if (row?.service && !have(row.service)) return `It was given to ${SERVICES[row.service]?.name ?? row.service}, and there is no key of that company any more.`
  const s = row?.service && can.includes(row.service) ? row.service : can.find(have)
  if (!s) return `There is no key for it yet. It works with ${can.map((x) => SERVICES[x].name).join(' or ')}.`
  const models = SERVICES[s].uses[use]!, key = have(s)!, mine = row?.service === s
  return { service: s, model: mine && row.model && models.includes(row.model) ? row.model : models[0], shared: key.museum === ALL, chosen: mine, allowed: row?.allowed === true, own: false, withheld: null, key: () => unseal(lockFor(key.museum, s), key.sealed) }
}

/* ------------------------------------------------------------------ a person's own keys */
export interface MyRow { person: string; service: Service; sealed: string; last4: string; at: string }
/** No museum's id has a colon in it: a person's key never opens as a museum's, nor as another person's. */
export const myLock = (person: string, s: Service) => `person:${person}/${s}`
export const keysOf = async (q: Q, person: string) => new Map((await q.query<MyRow>('SELECT * FROM sd_person_keys WHERE person = $1', [person])).filter((r) => Object.hasOwn(SERVICES, r.service)).map((r) => [r.service, r]))
const openMine = (r: MyRow) => () => unseal(myLock(r.person, r.service), r.sealed)
/**
 * With a key of their own, or null: they have none that can do this. The museum's company goes first, then the first of theirs that can, with the model we
 * suggest. An owner's word that makers' and visitors' words may be sent was given for the company the museum uses, and holds for no other.
 */
function decideMine(use: Use, row: UseRow | undefined, its: Choice | string, my: Map<Service, MyRow>, only?: Service): Choice | null {
  const can = IDS.filter((s) => SERVICES[s].uses[use]?.length && my.has(s) && (!only || s === only)), now = typeof its === 'string' ? null : its.service, s = [row?.service, now].find((x) => !!x && can.includes(x)) ?? can[0]
  if (!s) return null
  const models = SERVICES[s].uses[use]!, mine = row?.service === s, allowed = row?.allowed === true && now === s
  return {
    service: s, model: mine && row.model && models.includes(row.model) ? row.model : models[0], shared: false, chosen: false, own: true, allowed, key: openMine(my.get(s)!),
    withheld: USES[use].asks && row?.allowed && !allowed ? `What makers and visitors said is not sent to ${SERVICES[s].name}, the company of your own key: an owner has allowed it only for ${now ? SERVICES[now].name : 'the company the museum uses, and the museum has no key now'}.` : null,
  }
}
/** For what a person starts: their own key first, then the museum's, then the one for all. */
export async function chooseFor(q: Q, museum: string, use: Use, person: string): Promise<Choice | string> {
  const row = (await chosenFor(q, museum)).get(use), its = decide(use, row, await keysFor(q, museum))
  return decideMine(use, row, its, await keysOf(q, person)) ?? its
}
/** For work that was begun with a key of that person's own, at this company. A text: it is not there any more, and the work stops. */
export async function chooseMine(q: Q, museum: string, use: Use, person: string, s: Service): Promise<Choice | string> {
  const row = (await chosenFor(q, museum)).get(use)
  return decideMine(use, row, decide(use, row, await keysFor(q, museum)), await keysOf(q, person), s) ?? goneMine(s)
}
const goneMine = (s: Service) => `The own key from ${SERVICES[s].name} that this was begun with is there no more. The museum is not charged instead. Whoever lets it go on pays from then on, with a key of their own, or else with the key the museum uses.`
export type Paying = { shared: boolean; own: boolean; key(): string }
/** The key of one company for what a person starts. */
export async function keyForPerson(q: Q, museum: string, s: Service, person: string): Promise<Paying | string> {
  const r = (await keysOf(q, person)).get(s)
  if (r) return { shared: false, own: true, key: openMine(r) }
  const k = await keyFor(q, museum, s)
  return typeof k === 'string' ? k : { ...k, own: false }
}
/** Only to look at voices, which costs nothing: the museum's key, or else the own key of whoever looks, so that voices can be chosen where the museum has none. */
export async function keyToLook(q: Q, museum: string, s: Service, person: string): Promise<{ key(): string } | string> {
  const k = await keyFor(q, museum, s), mine = typeof k === 'string' ? (await keysOf(q, person)).get(s) : undefined
  return mine ? { key: openMine(mine) } : k
}
/** For work under way, by what was written down when it began. */
export async function keyAgain(q: Q, museum: string, s: Service, person: string, own: boolean): Promise<Paying | string> {
  if (!own) { const k = await keyFor(q, museum, s); return typeof k === 'string' ? k : { ...k, own } }
  const r = (await keysOf(q, person)).get(s)
  return r ? { shared: false, own, key: openMine(r) } : goneMine(s)
}
/** Said in a job when somebody lets it go on and another key pays from then on. */
export const paysNow = (own: boolean) => (own ? 'From here on it is paid with the own key of whoever let it go on.' : 'From here on it is paid with the key the museum uses.')
/** What a company said of a key, in a job or to the person. `own`: the museum's is not taken in its place. */
export const refusedMine = (name: string): Record<string, string> => ({ key: `${name} does not accept the own key of whoever asked for this, or that key may not do this. The museum is not charged instead.`, model: `${name} does not let the own key of whoever asked for this use the model. The museum is not charged instead.`, credit: `The account at ${name} of whoever asked for this has no credit left, or has reached its own limit. The museum is not charged instead.` })
const chosenFor = async (q: Q, museum: string) => new Map((await q.query<UseRow>('SELECT * FROM sd_service_uses WHERE museum = $1', [museum])).map((r) => [r.what, r]))
/** Who does this here, and with which key. A text: why nobody can. */
export async function choose(q: Q, museum: string, use: Use): Promise<Choice | string> {
  const k = await keysFor(q, museum)
  return decide(use, (await chosenFor(q, museum)).get(use), k)
}

/** The key of a company that holds here. A text: there is none. */
export async function keyFor(q: Q, museum: string, s: Service): Promise<{ shared: boolean; key(): string } | string> {
  const k = await keysFor(q, museum), row = k.own.get(s) ?? k.all.get(s)
  return row ? { shared: row.museum === ALL, key: () => unseal(lockFor(row.museum, s), row.sealed) } : `There is no key from ${SERVICES[s].name} any more.`
}
export interface Chosen { service: SpeechService; model: string; voice: string; name: string; own: boolean }
/** The voice an owner chose for a language, with the key of whoever asks if they have one from its company. A text: why nobody speaks it. */
export async function voiceFor(q: Q, museum: string, lang: string, person: string): Promise<Chosen | string> {
  const v = (await chosenFor(q, museum)).get('guide')?.voices[lang]
  if (!v || !speaks(v.service) || !SPEAKERS[v.service].models.includes(v.model)) return 'No voice has been chosen for this language yet. An owner chooses it under Connections.'
  const k = await keyForPerson(q, museum, v.service, person)
  return typeof k === 'string' ? k : { ...v, service: v.service, own: k.own }
}
/** The voices as they shall be: each is looked for at its company, so that none is kept that does not exist. */
async function readVoices(c: Call, was: UseState['voices'], v: unknown): Promise<UseState['voices']> {
  const out = { ...was }, m = c.museum
  if (typeof v !== 'object' || v === null || Array.isArray(v) || Object.keys(v).length > 40) return bad('Send { language: { service, model, voice } }.', 'voices')
  for (const [lang, x] of Object.entries(v as Record<string, { service?: unknown; model?: unknown; voice?: unknown } | null>)) {
    if (!(m.manifest?.languages ?? []).some((l) => l.id === lang) && lang !== 'en') return bad(`${m.name} has no language “${lang.slice(0, 20)}”.`, 'voices')
    if (x === null) { delete out[lang]; continue }
    const s = x.service, co = speaks(s) ? SPEAKERS[s] : bad('This company does not speak here.', 'voices'), mod = co.models.includes(x.model as string) ? (x.model as string) : bad(`The model is one of ${co.models.join(', ')}.`, 'voices')
    if (!Object.hasOwn(co.langs(mod), lang)) return bad(`${co.name} does not speak this language with ${mod}.`, 'voices')
    const k = await keyToLook(c.db, m.id, s as SpeechService, c.who.person.id), id = typeof x.voice === 'string' && /^[\w-]{1,100}$/.test(x.voice) ? x.voice : bad('Which voice?', 'voices')
    if (typeof k === 'string') return bad(k, 'voices')
    let found: { id: string; name: string; models: string[]; langs: string[] } | undefined
    await tryKey(s as SpeechService, '', async () => { found = (await co.voices(k.key(), { id })).find((y) => y.id === id) })
    if (!found?.models.includes(mod) || (s === 'sarvam' && !found.langs.includes(lang))) return bad(`${co.name} has no such voice for this language and model.`, 'voices')
    out[lang] = { service: s as SpeechService, model: mod, voice: id, name: found.name.slice(0, 100) }
  }
  return out
}

/* ------------------------------------------------------------------ the screen */
const model = (s: Service, id: string, name = id): ServiceModel => ({ id, name, price: SERVICES[s].price(id), usable: true, why: null })
/** `person`: whoever asks. Of their own keys it says only to them whether one pays here. */
export async function show(q: Q, museum: string, person: string): Promise<Services> {
  const k = await keysFor(q, museum), rows = await chosenFor(q, museum), all = museum === ALL, my = all ? new Map<Service, MyRow>() : await keysOf(q, person)
  const paysAt = (s: Service) => (my.has(s) ? 'me' : k.own.has(s) ? 'museum' : k.all.has(s) ? 'all' : null)
  const items = IDS.map((id): ServiceState => {
    const d = SERVICES[id], uses = usesOf(id)
    return { id, name: d.name, usable: uses.length > 0, why: uses.length ? null : NOT_YET, uses, sends: d.sends, looks: d.looks, from: d.from, key: toKey((all ? k.all : k.own).get(id)), shared: !all && k.all.has(id) }
  })
  const uses = all ? [] : USE_IDS.map((use): UseState => {
    const d = decide(use, rows.get(use), k), ok = typeof d !== 'string', mine = decideMine(use, rows.get(use), d, my), by = mine ?? d
    // each voice is of one company, whoever pays: it is said to be mine only if all of them are
    const spoken = use === 'guide' ? Object.values(rows.get(use)?.voices ?? {}).map((v) => paysAt(v.service)).filter((x) => x !== null) : []
    // a voice may be chosen with a key of one's own (keyToLook); which company does other work is chosen among the museum's alone
    const offered = (s: Service) => k.own.has(s) || k.all.has(s) || (use === 'guide' && my.has(s))
    return {
      use, name: USES[use].name, usable: typeof by !== 'string', why: typeof by === 'string' ? by : null, service: ok ? d.service : null, model: ok ? d.model : null, chosen: ok && d.chosen, voices: rows.get(use)?.voices ?? {}, allowed: USES[use].asks ? rows.get(use)?.allowed === true : null,
      offers: IDS.filter((s) => SERVICES[s].uses[use]?.length && offered(s)).map((s) => ({ service: s, name: SERVICES[s].name, models: SERVICES[s].uses[use]!.map((m) => model(s, m)) })),
      pays: spoken.find((x) => x !== 'me') ?? spoken[0] ?? (typeof by === 'string' ? null : paysAt(by.service)), withheld: mine?.withheld ?? null,
    }
  })
  return { ready: canSeal(), items, uses, money: await moneyOf(q, museum, [...k.all.keys()].some((s) => !k.own.has(s))) }
}
const where = (c: Call) => c.museum?.id ?? ALL
const logFor = (q: Q, c: Call, action: string, line: string) => log(q, c.museum?.id ?? null, c.museum ? actorOf(c.who, c.museum.id) : { id: c.who.person.id, email: c.who.person.email, agent: null }, action, line)
const whose = (m: string) => (m === ALL ? 'the key for all museums' : 'the museum’s own key')

/** Tries it; says in plain words why not. */
export async function tryKey(s: Service, key: string, on = () => SERVICES[s].probe(key)) {
  const d = SERVICES[s]
  try { await on() } catch (e) {
    const t = d.trouble(e)?.kind
    if (t === 'key') return bad(`${d.name} does not accept this key.`, 'key')
    if (t === 'model') return bad('This key may not use that model.', 'model')
    if (t === 'credit') return bad(`The account at ${d.name} has no credit left, or has reached its own limit.`, 'key')
    throw new HttpError(502, 'failed', `${d.name} does not answer. Please try again.`)
  }
}
export function readKey(s: Service, v: unknown): string {
  const d = SERVICES[s], key = typeof v === 'string' ? v.trim() : ''
  if (!usesOf(s).length) return bad(NOT_YET, 'service')
  if (!key) return bad('Paste the key.', 'key')
  return d.key.test(key) ? key : bad(`That does not look like a key from ${d.name}. It looks like ${d.looks}`, 'key')
}
async function keep(q: Q, c: Call, s: Service, key: string) {
  const m = where(c)
  await putRow(q, { museum: m, service: s, sealed: seal(lockFor(m, s), key), last4: key.slice(-4), by_email: c.who.person.email, at: nowIso() })
  await logFor(q, c, 'key', `Set ${whose(m)} from ${SERVICES[s].name}`)
}
async function forget(q: Q, c: Call, s: Service) {
  const m = where(c), n = await q.run('DELETE FROM sd_service_keys WHERE museum = $1 AND service = $2', [m, s])
  if (m !== ALL) await q.run('DELETE FROM sd_keys WHERE museum = $1 AND company = $2', [m, s])
  if (n) await logFor(q, c, 'key', `Took away ${whose(m)} from ${SERVICES[s].name}`)
}
async function putKey(c: Call): Promise<Services> {
  const s = serviceIn(c.params.service), key = readKey(s, (await c.json()).key)
  await tryKey(s, key)
  await c.db.tx((q) => keep(q, c, s, key))
  return show(c.db, where(c), c.who.person.id)
}
async function dropKey(c: Call): Promise<Services> {
  const s = serviceIn(c.params.service)
  await moveOld(c.db, where(c))
  await c.db.tx((q) => forget(q, c, s))
  return show(c.db, where(c), c.who.person.id)
}
async function putMoney(c: Call): Promise<Services> {
  const limit = readLimit((await c.json()).limit), m = where(c)
  await moveOld(c.db, m)
  await c.db.tx(async (q) => { await setLimit(q, m, limit, c.who.person.email); await logFor(q, c, 'money', `At most ₹${limit} a month${m === ALL ? ' for all museums, with the key for all' : ''}`) })
  return show(c.db, m, c.who.person.id)
}
async function putUse(c: Call): Promise<Services> {
  const use = c.params.use as Use, b = await c.json(), m = c.museum.id
  if (!Object.hasOwn(USES, use)) return notFound('There is no such use.')
  if (b.voices !== undefined && use !== 'guide') return bad('Only the spoken guide has voices.', 'voices')
  const k = await keysFor(c.db, m), was = (await chosenFor(c.db, m)).get(use), voices = b.voices === undefined ? was?.voices ?? {} : await readVoices(c, was?.voices ?? {}, b.voices)
  const s = b.service === undefined ? was?.service ?? null : b.service === null ? null : serviceIn(b.service), models = s ? SERVICES[s].uses[use] ?? [] : []
  if (b.service && !models.length) return bad(`${SERVICES[s!].name} does not do this here.`, 'service')
  if (b.service && !k.own.has(s!) && !k.all.has(s!)) return bad(`There is no key from ${SERVICES[s!].name} yet.`, 'service')
  if (b.model !== undefined && !(s && models.includes(b.model as string))) return bad(models.length ? `The model is one of ${models.join(', ')}.` : 'Choose the company first.', 'model')
  if (b.allowed !== undefined && (typeof b.allowed !== 'boolean' || !USES[use].asks)) return bad('That needs no permission.', 'allowed')
  const mod = s ? ((b.model as string | undefined) ?? (was?.service === s ? was.model : null) ?? models[0]) : null, allowed = (b.allowed as boolean | undefined) ?? was?.allowed ?? null
  if (b.model !== undefined && b.model !== was?.model) { const row = k.own.get(s!) ?? k.all.get(s!); if (row && isCompany(s)) await tryKey(s, '', () => COMPANIES[s].probe(unseal(lockFor(row.museum, s), row.sealed), mod!)) }
  await c.db.tx(async (q) => {
    await saveUse(q, m, use, s, mod, allowed, c.who.person.email, voices)
    const said = [s !== was?.service || mod !== was?.model ? (s ? `${SERVICES[s].name}, ${mod}` : 'by itself, from the keys there are') : '', b.voices === undefined ? '' : `voices: ${Object.entries(voices).map(([l, v]) => `${l} ${v.name}`).join(', ') || 'none'}`, b.allowed === undefined ? '' : b.allowed ? 'what makers and visitors said may be sent' : 'what makers and visitors said is not sent'].filter(Boolean).join('; ')
    if (said) await logFor(q, c, 'key', `${USES[use].name}: ${said}`)
  })
  return show(c.db, m, c.who.person.id)
}
const saveUse = (q: Q, museum: string, use: Use, s: Service | null, mod: string | null, allowed: boolean | null, by: string, voices: UseState['voices'] = {}) => q.run(
  'INSERT INTO sd_service_uses (museum, what, service, model, allowed, voices, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (museum, what) DO UPDATE SET service = excluded.service, model = excluded.model, allowed = excluded.allowed, voices = excluded.voices, by_email = excluded.by_email, at = excluded.at', [museum, use, s, mod, allowed, json(voices), by, nowIso()])
/** All a company lists for the key that holds here. What we know no price of cannot be chosen, and says so. */
async function models(c: Call): Promise<{ items: ServiceModel[] }> {
  const s = serviceIn(c.params.service), k = await keysFor(c.db, c.museum.id), row = k.own.get(s) ?? k.all.get(s) ?? notFound(`There is no key from ${SERVICES[s].name}.`), key = unseal(lockFor(row.museum, s), row.sealed)
  let there: { id: string; name: string }[] = []
  await tryKey(s, key, async () => { there = await SERVICES[s].list(key) })
  const known = new Set(Object.values(SERVICES[s].uses).flat())
  return { items: there.map((m) => (known.has(m.id) ? model(s, m.id, m.name) : { ...m, price: null, usable: false, why: 'What it costs is not known here, so it cannot be used.' })).sort((a, b) => Number(b.usable) - Number(a.usable) || a.id.localeCompare(b.id)) }
}

/* ------------------------------------------------------------------ the address of the first building, until no screen asks it */
async function oldShow(q: Q, museum: string): Promise<OwnKey> {
  const k = await keysFor(q, museum), row = (await chosenFor(q, museum)).get('agent'), d = decide('agent', row, { own: k.own, all: new Map() }), m = await moneyOf(q, museum, false)
  const common = { ready: canSeal(), models: { anthropic: COMPANIES.anthropic.models, openai: COMPANIES.openai.models }, spent: m.spent + m.held, rupeesPerDollar: config.rupeesPerDollar }
  if (typeof d === 'string' || (d.service !== 'anthropic' && d.service !== 'openai')) return { ...common, company: null, last4: null, model: null, limit: null, by: null, at: null }
  const r = k.own.get(d.service)!
  return { ...common, company: d.service, last4: r.last4, model: d.model, limit: m.limit, by: r.by_email, at: r.at }
}
async function oldPut(c: Call): Promise<OwnKey> {
  const b = await c.json(), m = c.museum.id, was = await oldShow(c.db, m), k = await keysFor(c.db, m)
  const s = b.company === undefined ? was.company ?? 'anthropic' : b.company === 'anthropic' || b.company === 'openai' ? b.company : bad('A company is one of anthropic, openai.', 'company'), co = COMPANIES[s], same = was.company === s, have = k.own.get(s)
  const mod = b.model === undefined ? ((same && was.model) || co.models[0]) : co.models.includes(b.model as string) ? (b.model as string) : bad(`A model of ${co.name} is one of ${co.models.join(', ')}.`, 'model')
  const limit = b.limit === undefined && was.limit !== null ? was.limit : readLimit(b.limit)
  const key = typeof b.key === 'string' && b.key.trim() ? readKey(s, b.key) : have && same ? '' : bad(was.company ? `Paste a key from ${co.name}.` : 'Paste the key.', 'key')
  if (key || mod !== was.model) await tryKey(s, key, () => co.probe(key || unseal(lockFor(m, s), have!.sealed), mod))
  await c.db.tx(async (q) => {
    if (key) await keep(q, c, s, key)
    const u = (await chosenFor(q, m)).get('agent')
    await saveUse(q, m, 'agent', s, mod, u?.allowed ?? null, c.who.person.email)
    await setLimit(q, m, limit, c.who.person.email)
    await logFor(q, c, 'key', `Agents here: ${mod}, at most ₹${limit} a month`)
  })
  return oldShow(c.db, m)
}
async function oldDrop(c: Call): Promise<OwnKey> {
  const was = await oldShow(c.db, c.museum.id)
  if (was.company) await c.db.tx((q) => forget(q, c, was.company!))
  return oldShow(c.db, c.museum.id)
}

const M = '/museums/:m', EVERYWHERE = { everywhere: 'people' as const }
export const serviceRoutes: Route[] = [
  { method: 'GET', path: `${M}/services`, for: 'read', agents: 'never', writes: null, run: (c) => show(c.db, c.museum.id, c.who.person.id) },
  { method: 'PUT', path: `${M}/services/:service`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: putKey },
  { method: 'DELETE', path: `${M}/services/:service`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: dropKey },
  { method: 'GET', path: `${M}/services/:service/models`, for: 'people', agents: 'never', writes: null, run: models },
  { method: 'PUT', path: `${M}/uses/:use`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: putUse },
  { method: 'PUT', path: `${M}/money`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: putMoney },
  { method: 'GET', path: `${M}/spending`, for: 'read', agents: 'never', writes: null, run: spending },
  { method: 'GET', path: '/services', for: EVERYWHERE, agents: 'never', writes: null, run: (c) => show(c.db, ALL, c.who.person.id) },
  { method: 'PUT', path: '/services/:service', for: EVERYWHERE, agents: 'never', fresh: true, writes: 'keys', run: putKey },
  { method: 'DELETE', path: '/services/:service', for: EVERYWHERE, agents: 'never', fresh: true, writes: 'keys', run: dropKey },
  { method: 'PUT', path: '/services/money', for: EVERYWHERE, agents: 'never', fresh: true, writes: 'keys', run: putMoney },
  { method: 'GET', path: `${M}/key`, for: 'read', agents: 'never', writes: null, run: (c) => oldShow(c.db, c.museum.id) },
  { method: 'PUT', path: `${M}/key`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: oldPut },
  { method: 'DELETE', path: `${M}/key`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: oldDrop },
]
