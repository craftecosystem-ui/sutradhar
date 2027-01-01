/**
 * What a service makes for many records in one job: the spoken guide, translations (translate.ts), and what pictures show (pictures.ts).
 *
 * The spoken guide: texts of records, read by a voice an owner chose, into sounds of the library. A person asks for it, sees first what
 * it costs at most, and it stops there. Every sound says that a machine made it; where the museum has a field for it, a proposal
 * is made, which a person takes or refuses. Each piece is paid once: what has come is kept until the sound is whole.
 */
import 'server-only'
import { createHash, randomUUID } from 'node:crypto'
import type { ContentType, Field, Item } from '@/shared/manifest'
import { offered } from '@/shared/control'
import { isScope, nearest, readScope } from '@/shared/reach'
import type { Estimate, Guide, House, Job, Json, RecordRef, Service, Voice, VoiceSample } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { mayStillBe, rightsOf } from '../auth/access'
import { toSignedIn, type UserRow } from '../auth/session'
import { config } from '../config'
import { json, nowIso, type Db, type Q } from '../db'
import { bad, clash, HttpError, notAllowed, notReady } from '../errors'
import { JOB_OVER, put, readEdit, rightFor, type Asker } from '../museum/changes'
import { everywhere, isValue, rightsFor, rowsOf, VALUE, valuesOfMuseum } from '../museum/controls'
import { baseOf, openChanges } from '../museum/drafts'
import { keepSound, madeOf } from '../museum/files'
import { actorOf, log } from '../museum/log'
import { getAt, overlap, placeOf, titleOf } from '../museum/paths'
import { placeIn } from '../museum/records'
import { houseOf } from '../museum/house'
import { findMuseum, lookOnly, toldAt, type MuseumInfo } from '../museum/registry'
import { filesOf } from '../museum/storage'
import { readOne, typeIn } from '../museum/stores'
import { afterAnswer } from '../museum/whole'
import { endJob, toJob, type JobRow } from '../museum/work'
import { dayHasRoom, dayIsPaid } from './limits'
import { altFields, atMost as pictureCost, byMachine, describePicture, lettersFor, load, pictureOf, sourceOf, type Seen } from './pictures'
import type { AgentService, Picture } from './companies'
import { barred } from '../museum/consent'
import { mustAsk, whyNotAsk } from './askers'
import { COST_OF_JOB, countHeld, hold, letGo, noRoom, noRoomMine, round, settle, type Paid, type Tokens } from './money'
import { heardRoutes } from './heard'
import { join } from './mp3'
import { atMost, cuts, doubts, groups, nameOf as companyOf, translate, translates, translateTrouble, Unreadable, whole, type Job as Turn, type Lines, type TranslateService } from './translate'
import { chooseFor, keyAgain, keyFor, keyForPerson, keyToLook, keysOf, paysNow, refusedMine, SERVICES, voiceFor, type Chosen } from './services'
import { NOT_HELD, notStopped, stopped } from './stop'
import { SPEAKERS, speaks, speechTrouble, type SpeechService } from './speech'

/** What the job is shown as, beside its proposals. */
const NAME = 'The spoken guide', TRANSLATOR = 'The translator', DESCRIBER = 'The describer of pictures', MOST_TASKS = 200, MOST_RECORDS = 100, SESSION_MS = 150_000, LEASE_MS = 330_000, TRIES = 3

/* ------------------------------------------------------------------ what is to be spoken */
interface Spoken {
  kind: 'guide'
  record: { type: string; id: string; exhibition: string | null }; title: string; lang: string; path: string; text: string
  service: SpeechService; model: string; voice: string; voiceName: string; pieces: number; rupees: number
  /** The field that plays it, if the museum has one. */
  field: string | null
  /** Without such a field, the scope of a line of the museum: `line`, or `works.spoken`. */
  value?: string; line?: string
  file?: string; asked?: true; left?: string
}
/** The words of one record in one language. `texts` and `to`: where they stand, and where the translation belongs. */
interface Translated {
  kind: 'translate'
  record: Spoken['record']; title: string; lang: string; texts: (Lines & { to: string })[]
  service: TranslateService; model: string; pieces: number; rupees: number
  asked?: true; left?: string
}
/** One picture, and where the words for it belong. */
interface Described {
  kind: 'describe'
  record: Spoken['record']; title: string; lang: string; path: string; picture: string; letters: number
  service: AgentService; model: string; pieces: number; rupees: number
  asked?: true; left?: string
}
/** `own`: paid with the key of whoever asked for it, and with no other. Written down with the task, so that it holds until a person lets it go on again. */
type Task = (Spoken | Translated | Described) & { own?: true }
const USE = { guide: 'guide', translate: 'translate', describe: 'pictures' } as const
const WHO = { guide: NAME, translate: TRANSLATOR, describe: DESCRIBER }
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const baseLang = (m: MuseumInfo) => m.manifest?.languages[0]?.id ?? 'en'
/** "stops[].text" for every entry there is. */
function entries(item: Item, path: string): string[] {
  const i = path.indexOf('[]')
  if (i < 0) return [path]
  const list = getAt(item, path.slice(0, i))
  return Array.isArray(list) ? list.flatMap((_, n) => entries(item, `${path.slice(0, i)}[${n}]${path.slice(i + 2)}`)) : []
}
/** The first long text for visitors: not what a picture shows, which is for a screen reader. */
const mainText = (t: ContentType): Field | undefined => { const f = t.fields.filter((x) => x.control === 'longtext' && !x.staffOnly && !/(^|\.)(alt|props)(\.|$)/.test(x.path)); return f.find((x) => x.translations) ?? f[0] }
/** The path of a field in a language; null: the museum keeps none in it. */
const inLang = (f: Field, lang: string, base: string) => (lang === base ? f.path : f.translations?.languages.includes(lang) ? f.translations.path.replace('{lang}', lang) : null)
/** The sound that goes with a text: a field for sound, in every language, in the same group. */
const soundFor = (t: ContentType, f: Field) => { const up = f.path.includes('.') ? f.path.slice(0, f.path.lastIndexOf('.') + 1) : ''; return t.fields.find((x) => x.control === 'file' && x.accept === 'audio' && !!x.translations && x.path.startsWith(up)) }

/** Where a museum plays a recording of a whole work, or null. Its main text is what is spoken there. */
function spokenAt(m: MuseumInfo, t: ContentType, id: string, lang: string, base: string): string | null {
  const l = valuesOfMuseum(m)?.lines.get(SPOKEN)
  if (!l || !offered(l) || !('value' in l.by) || !l.reach.includes('work') || !isScope(`work:${t.id}/${id}`)) return null
  if (l.reach.includes('lang') && m.manifest!.languages.some((x) => x.id === lang)) return `work:${t.id}/${id};lang:${lang}`
  return lang === base ? `work:${t.id}/${id}` : null
}
const SPOKEN = 'works.spoken', ROOM_SPOKEN = 'rooms.spoken', ROOM_TOLD = 'rooms.about'
/** What visitors are told about a room now: what is set and published, or the museum's own words in that language. */
async function toldNow(q: Q, m: MuseumInfo, room: string, lang: string): Promise<string | null> {
  const t = valuesOfMuseum(m)!, l = t.lines.get(ROOM_TOLD), rows = l ? [...rowsOf(l.id, (await readOne(q, m, t, null, l.id)).item), ...(await everywhere(q, l.id))].filter((r) => lang === 'en' || !l.english || readScope(r.scope)?.lang) : []
  const set = nearest(rows, ROOM_TOLD, { room, lang })?.json, now = typeof set === 'string' && set.trim() ? set : toldAt(m, room, lang)
  return now?.trim() || null
}
/** "room:hall;lang:hi" or "room:hall": which room; null: neither. */
const roomAt = (m: MuseumInfo, path: unknown): string | null => { const id = typeof path === 'string' && isScope(path) ? readScope(path)?.room : undefined; return m.manifest?.rooms.some((r) => r.id === id) ? id! : null }
/** The words about one room, or about all of them, for the museum's recording of them (stone, metal). */
async function planRooms(q: Q, m: MuseumInfo, b: Record<string, unknown>, who: Pick<Call, 'access'>, langs: string[], done: { path: string; hash: string }[], voices: Map<string, Chosen | string>, tasks: Task[], no: (title: string, lang: string | null, why: string) => void) {
  const l = valuesOfMuseum(m)?.lines.get(ROOM_SPOKEN), one = b.path === undefined ? null : roomAt(m, b.path) ?? bad('There is no such room.', 'path'), nameOf = (x: string) => m.manifest!.languages.find((y) => y.id === x)?.name ?? x
  if (!l || !offered(l) || !('value' in l.by)) return no(m.name, null, 'There is no text for visitors in it.')
  for (const r of m.manifest!.rooms.filter((x) => !one || x.id === one)) for (const lang of langs) {
    const path = `room:${r.id};lang:${lang}`, v = voices.get(lang)!
    if (typeof v === 'string') { no(r.name, lang, v); continue }
    // before anything is paid: may the one who asks have it proposed at all?
    if (!rightsFor(l, path).some((x) => who.access.rights.includes(x))) { no(r.name, lang, 'Your role does not include changing this.'); continue }
    const text = await toldNow(q, m, r.id, lang)
    if (!text) { no(r.name, lang, `There is no text in ${nameOf(lang)} yet.`); continue }
    if (done.some((d) => d.path === path && d.hash === hash(text))) { no(r.name, lang, 'It has been spoken already, and not changed since.'); continue }
    const co = SPEAKERS[v.service]
    tasks.push({ kind: 'guide', record: { type: VALUE, id: ROOM_TOLD, exhibition: null }, title: r.name, lang, path, text, service: v.service, model: v.model, voice: v.voice, voiceName: v.name, pieces: pieces(text, co.most(v.model)).length, rupees: co.rupees(v.model, text.length), field: null, value: path, line: ROOM_SPOKEN, ...(v.own ? { own: true } : {}) })
  }
}

/** Whole sentences, each piece as long as the company takes at once. */
export function pieces(text: string, most: number): string[] {
  const out: string[] = [], add = (part: string, sep: string) => { const last = out.at(-1); if (last !== undefined && last.length + sep.length + part.length <= most) out[out.length - 1] = last + sep + part; else out.push(part) }
  for (const para of text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) {
    if (para.length <= most) { add(para, '\n\n'); continue }
    let first = true
    for (let s of para.split(/(?<=[.!?।॥۔])\s+/)) {
      // one sentence that is too long: at a space, and where there is none, anywhere but inside a letter
      while (s.length > most) { let at = s.lastIndexOf(' ', most); if (at < most / 2) { at = most; while (/[\p{M}\u200d\udc00-\udfff]/u.test(s[at])) at-- } out.push(s.slice(0, at).trim()); s = s.slice(at).trim() }
      if (s) add(s, first ? '\n\n' : ' ')
      first = false
    }
  }
  return out
}

function readWhat(m: MuseumInfo, b: Record<string, unknown>) {
  const refs = Array.isArray(b.records) && b.records.length && b.records.length <= MOST_RECORDS ? (b.records as RecordRef[]) : bad(`Between 1 and ${MOST_RECORDS} records.`, 'records')
  const langs = Array.isArray(b.langs) && b.langs.length && b.langs.length <= 30 && b.langs.every((l) => typeof l === 'string') ? [...new Set(b.langs as string[])] : bad('In which languages?', 'langs')
  const base = baseLang(m), there = m.manifest?.languages ?? [], stray = langs.find((l) => l !== base && !there.some((x) => x.id === l))
  if (stray) return bad(`${m.name} has no language “${stray.slice(0, 20)}”.`, 'langs')
  return { refs, langs, base, there }
}

interface Plan { tasks: Task[]; skipped: Estimate['skipped'] }
async function plan(q: Q, m: MuseumInfo, b: Record<string, unknown>, who: Pick<Call, 'access' | 'who'>): Promise<Plan> {
  if (b.kind === 'translate') return planTranslation(q, m, b, who)
  if (b.kind === 'describe') return planPictures(q, m, b, who)
  if (b.kind !== 'guide') return bad('“kind” is “guide”, “translate” or “describe”.', 'kind')
  const { refs, langs, base, there } = readWhat(m, b)
  const voices = new Map<string, Chosen | string>(await Promise.all(langs.map(async (l) => [l, await voiceFor(q, m.id, l, who.who.person.id)] as const))), nameOf = (l: string) => there.find((x) => x.id === l)?.name ?? l
  const made = b.again === true ? [] : await q.query<{ type: string; item: string; exhibition: string | null; path: string; hash: string }>('SELECT d.type, d.item, d.exhibition, d.path, d.hash FROM sd_made d JOIN media f ON f.id = d.file AND f.site = d.museum WHERE d.museum = $1 AND d.how = $2', [m.id, 'voice'])
  const tasks: Task[] = [], skipped: Plan['skipped'] = [], seen = new Set<string>()
  for (const r of refs) {
    if (typeof r?.type !== 'string' || typeof r.id !== 'string') return bad('A record is { type, id, exhibition? }.', 'records')
    const t = typeIn(m, r.type)
    if ('lines' in t && r.id === ROOM_TOLD) { if (!seen.has(ROOM_TOLD)) await planRooms(q, m, b, who, langs, made.filter((d) => d.type === VALUE && d.item === ROOM_TOLD), voices, tasks, (title, lang, why) => skipped.push({ title, lang, why })); seen.add(ROOM_TOLD); continue }
    if ('lines' in t) return bad('A record is { type, id, exhibition? }.', 'records')
    const ex = await placeIn(q, m, t, r.exhibition), item = (await readOne(q, m, t, ex, r.id)).item, title = titleOf(t, item, r.id), key = `${t.id}/${ex}/${r.id}`
    if (seen.has(key)) continue
    seen.add(key)
    const f = b.path === undefined ? mainText(t) : typeof b.path === 'string' ? placeOf(t, b.path.replaceAll('[]', '[0]'))?.field : undefined
    if (!item) { skipped.push({ title, lang: null, why: 'There is no such record.' }); continue }
    if (!f || !['text', 'longtext'].includes(f.control) || f.staffOnly) { skipped.push({ title, lang: null, why: 'There is no text for visitors in it.' }); continue }
    const sound = soundFor(t, f), one = typeof b.path === 'string' && !b.path.includes('[]') ? /\[\d+\]/.exec(b.path)?.[0] : undefined
    for (const lang of langs) {
      const no = (why: string) => skipped.push({ title, lang, why }), v = voices.get(lang)!, general = inLang(f, lang, base)
      if (typeof v === 'string') { no(v); continue }
      if (!general) { no(`The museum keeps this text not in ${nameOf(lang)}.`); continue }
      const paths = one ? [general.replace('[]', one)] : entries(item, general), found = paths.flatMap((path) => { const x = getAt(item, path); return typeof x === 'string' && x.trim() ? [{ path, text: x.trim() }] : [] })
      if (found.length < paths.length || !paths.length) no(found.length ? `${paths.length - found.length} of ${paths.length} texts are missing in ${nameOf(lang)}.` : `There is no text in ${nameOf(lang)} yet.`)
      const fresh = found.filter((x) => !made.some((d) => d.type === t.id && d.item === r.id && d.exhibition === ex && d.path === x.path && d.hash === hash(x.text)))
      if (fresh.length < found.length) no(`${fresh.length ? `${found.length - fresh.length} texts have` : 'It has'} been spoken already, and not changed since.`)
      const co = SPEAKERS[v.service], play = sound && inLang(sound, lang, base)
      for (const x of fresh) {
        const not = await barred(q, m.id, { type: t.id, exhibition: ex, id: r.id }, t, x.path, 'voice')
        if (not) { no(not); continue }
        const at = /\[\d+\]/.exec(x.path)?.[0]
        tasks.push({ kind: 'guide', record: { type: t.id, id: r.id, exhibition: ex }, title: at ? `${title} (${Number(at.slice(1, -1)) + 1})` : title, lang, path: x.path, text: x.text, service: v.service, model: v.model, voice: v.voice, voiceName: v.name, pieces: pieces(x.text, co.most(v.model)).length, rupees: co.rupees(v.model, x.text.length), field: play ? (at ? play.replace('[]', at) : play) : null, ...(!play && f === mainText(t) && spokenAt(m, t, r.id, lang, base) ? { value: spokenAt(m, t, r.id, lang, base)! } : {}), ...(v.own ? { own: true } : {}) })
      }
    }
  }
  if (tasks.length > MOST_TASKS) return bad(`That would be ${tasks.length} sounds; at most ${MOST_TASKS} at once.`, 'records')
  return { tasks, skipped }
}
/** "stops[].i18n.hi.text" for "stops[3].text". */
const sameEntry = (general: string, path: string) => { const at = path.match(/\[\d+\]/g) ?? []; let i = 0; return general.replace(/\[\]/g, () => at[i++] ?? '[0]') }
const strings = (v: unknown): string[] => (typeof v === 'string' ? (v.trim() ? [v] : []) : Array.isArray(v) && v.length && v.every((x) => typeof x === 'string' && x.trim()) ? (v as string[]) : [])
const MOST_LETTERS = 400_000

async function planTranslation(q: Q, m: MuseumInfo, b: Record<string, unknown>, who: Pick<Call, 'who'>): Promise<Plan> {
  const { refs, langs, base, there } = readWhat(m, b), by = await chooseFor(q, m.id, 'translate', who.who.person.id), only = b.paths === undefined ? null : Array.isArray(b.paths) && b.paths.length && b.paths.length <= 100 && b.paths.every((p) => typeof p === 'string') ? (b.paths as string[]).map((p) => p.replace(/\[\d*\]/g, '[]')) : bad('Which fields?', 'paths')
  const name = (l: string) => there.find((x) => x.id === l)?.name ?? l, tasks: (Translated & { own?: true })[] = [], skipped: Plan['skipped'] = [], seen = new Set<string>(), house = await houseOf(q, m.id)
  if (typeof by === 'string') return { tasks, skipped: [{ title: m.name, lang: null, why: by }] }
  if (langs.every((l) => l === base)) return bad(`It is written in ${name(base)}: choose other languages.`, 'langs')
  const service = by.service as TranslateService
  for (const r of refs) {
    if (typeof r?.type !== 'string' || typeof r.id !== 'string') return bad('A record is { type, id, exhibition? }.', 'records')
    const t = typeIn(m, r.type)
    if ('lines' in t) return bad('A record is { type, id, exhibition? }.', 'records')
    const ex = await placeIn(q, m, t, r.exhibition), item = (await readOne(q, m, t, ex, r.id)).item, title = titleOf(t, item, r.id), key = `${t.id}/${ex}/${r.id}`
    if (seen.has(key)) continue
    seen.add(key)
    if (!item) { skipped.push({ title, lang: null, why: 'There is no such record.' }); continue }
    const fields = t.fields.filter((f) => f.translations && !f.staffOnly && !f.readOnly && ['text', 'longtext', 'lines'].includes(f.control) && (!only || only.includes(f.path)))
    if (!fields.length) { skipped.push({ title, lang: null, why: 'It has no words that are kept in other languages.' }); continue }
    const open = await openChanges(q, m.id, { type: t.id, exhibition: ex, id: r.id }), waits = (path: string) => open.some((x) => x.path === '' || overlap(x.path, path))
    for (const lang of langs) {
      if (lang === base) continue
      const no = (why: string) => skipped.push({ title, lang, why }), texts: Translated['texts'] = [], left = { there: 0, waits: 0, moves: 0, barred: 0 }
      if (!translates(service, lang)) { no(`${companyOf(service)} does not translate into ${name(lang)}.`); continue }
      for (const f of fields) {
        const general = inLang(f, lang, base)
        if (!general) continue
        for (const path of entries(item, f.path)) {
          const v = getAt(item, path), values = strings(v), to = sameEntry(general, path)
          if (!values.length) continue
          // the published words are translated: what somebody is still changing would be out of date at once
          const not = await barred(q, m.id, { type: t.id, exhibition: ex, id: r.id }, t, path, 'translate')
          if (not) { no(not); left.barred++; continue }
          if (waits(path)) { left.moves++; continue }
          if (waits(to)) { left.waits++; continue }
          if (b.again !== true && strings(getAt(item, to)).length) { left.there++; continue }
          texts.push({ path, to, values, list: Array.isArray(v) })
        }
      }
      const n = (x: number, one: string, more: string) => (x ? no(`${x} ${x === 1 ? one : more}`) : 0)
      n(left.there, 'text is there already.', 'texts are there already.'); n(left.waits, 'text already waits as a draft or a proposal.', 'texts already wait as drafts or proposals.'); n(left.moves, 'text is being changed. Publish it first.', 'texts are being changed. Publish them first.')
      if (!texts.length) { if (!left.there && !left.waits && !left.moves && !left.barred) no('There are no words in it yet.'); continue }
      const task: Translated & { own?: true } = { kind: 'translate', record: { type: t.id, id: r.id, exhibition: ex }, title, lang, texts, service, model: by.model, pieces: 0, rupees: 0, ...(by.own ? { own: true } : {}) }, d = translating(task, m, house)
      tasks.push({ ...task, pieces: d.parts, rupees: Array.from({ length: d.parts }, (_, i) => d.most(i)).reduce((x, y) => x + y, 0) })
    }
  }
  if (tasks.length > MOST_TASKS || tasks.reduce((n, t) => n + t.texts.reduce((x, y) => x + y.values.join('').length, 0), 0) > MOST_LETTERS) return bad('That is too much at once. Choose fewer records or languages.', 'records')
  return { tasks, skipped }
}

async function planPictures(q: Q, m: MuseumInfo, b: Record<string, unknown>, who: Pick<Call, 'access' | 'who'>): Promise<Plan> {
  const refs = Array.isArray(b.records) && b.records.length && b.records.length <= MOST_RECORDS ? (b.records as RecordRef[]) : bad(`Between 1 and ${MOST_RECORDS} records.`, 'records'), by = await chooseFor(q, m.id, 'pictures', who.who.person.id), lang = baseLang(m)
  if (typeof by === 'string') return { tasks: [], skipped: [{ title: m.name, lang: null, why: by }] }
  const tasks: (Described & { own?: true })[] = [], skipped: Plan['skipped'] = [], seen = new Set<string>()
  for (const r of refs) {
    if (typeof r?.type !== 'string' || typeof r.id !== 'string') return bad('A record is { type, id, exhibition? }.', 'records')
    const t = typeIn(m, r.type)
    if ('lines' in t) return bad('A record is { type, id, exhibition? }.', 'records')
    const ex = await placeIn(q, m, t, r.exhibition), item = (await readOne(q, m, t, ex, r.id)).item, title = titleOf(t, item, r.id), key = `${t.id}/${ex}/${r.id}`, no = (why: string) => skipped.push({ title, lang: null, why }), record = { type: t.id, id: r.id, exhibition: ex }
    if (seen.has(key)) continue
    seen.add(key)
    if (!item) { no('There is no such record.'); continue }
    // before anything is paid: here no machine may propose
    if (t.store.table === 'market_listings') { no('Only a person changes what is for sale.'); continue }
    const fields = altFields(t)
    if (!fields.length) { no('It has no field for what a picture shows.'); continue }
    const open = await openChanges(q, m.id, { type: t.id, exhibition: ex, id: r.id })
    for (const f of fields) for (const path of entries(item, f.path)) {
      const picture = pictureOf(t, item, path), now = getAt(item, path)
      if (!picture) { no('There is no picture in it.'); continue }
      if (open.some((x) => x.path === '' || overlap(x.path, path))) { no('A text for it waits already as a draft or a proposal.'); continue }
      if (typeof now === 'string' && now.trim()) {
        const machine = await byMachine(q, m.id, record, path, now)
        if (!machine || b.again !== true) { no(machine ? 'A machine has described it already.' : 'A person has written a text for it.'); continue }
      }
      // before anything is paid: may the one who asks change this place at all?
      if (!rightFor({ museum: m }, t, path, 'set', r.id).some((x) => who.access.rights.includes(x))) { no('Your role does not include changing this.'); continue }
      if (!sourceOf(m, picture)) { no('The picture does not lie in the museum’s library or at its own address.'); continue }
      const at = /\[\d+\]/.exec(path)?.[0], x: Described & { own?: true } = { kind: 'describe', record, title: at ? `${title} (${Number(at.slice(1, -1)) + 1})` : title, lang, path, picture, letters: lettersFor(f), service: by.service as AgentService, model: by.model, pieces: 1, rupees: 0, ...(by.own ? { own: true } : {}) }
      tasks.push({ ...x, rupees: pictureCost(seenAs(x, m)) })
    }
  }
  if (tasks.length > MOST_TASKS) return bad(`That would be ${tasks.length} pictures; at most ${MOST_TASKS} at once.`, 'records')
  return { tasks, skipped }
}
const seenAs = (t: Described, m: MuseumInfo): Seen => ({ service: t.service, model: t.model, language: m.manifest?.languages.find((l) => l.id === t.lang)?.name ?? t.lang, title: t.title, most: t.letters })

/** How a task is done, piece by piece: each is paid once and kept until all are there. */
interface Doing { name: string; use: 'guide' | 'translate' | 'pictures'; parts: number; /** What is needed before anything is paid; a text: why it cannot be done. */ ready?(): Promise<string | null>; most(part: number): number; run(key: string, part: number): Promise<{ bytes: Buffer; rupees: number; tokens?: Tokens }>; trouble(e: unknown): ReturnType<typeof translateTrouble> }
function speaking(t: Spoken): Doing {
  const co = SPEAKERS[t.service], parts = pieces(t.text, co.most(t.model)), most = (p: number) => co.rupees(t.model, parts[p].length)
  return { name: co.name, use: 'guide', parts: parts.length, most, trouble: speechTrouble, run: async (key, p) => ({ bytes: join(await co.say(key, { model: t.model, voice: t.voice, lang: t.lang, text: parts[p] })).bytes, rupees: most(p) }) }
}
function translating(t: Translated, m: MuseumInfo, house: House): Doing & { result(parts: Buffer[]): string[][] } {
  const all = cuts(t.texts, pieces), sets = groups(t.service, all), words = (p: number) => sets[p].map((i) => all[i].words), base = baseLang(m), lang = (id: string) => ({ id, name: m.manifest?.languages.find((l) => l.id === id)?.name ?? id })
  const turn: Turn = { service: t.service, model: t.model, from: lang(base), to: lang(t.lang), title: t.title, house }
  return {
    name: companyOf(t.service), use: 'translate', parts: sets.length, most: (p) => atMost(turn, words(p)), trouble: (e) => translateTrouble(t.service, e),
    run: async (key, p) => { const r = await translate(key, turn, words(p)); return { bytes: Buffer.from(JSON.stringify(r.said)), rupees: r.rupees, tokens: r.tokens } },
    result: (parts) => whole(t.texts, all, parts.flatMap((x) => JSON.parse(x.toString('utf8')) as string[])),
  }
}
function describing(t: Described, m: MuseumInfo): Doing {
  let picture: Picture | null = null
  const s = seenAs(t, m)
  return {
    name: companyOf(t.service), use: 'pictures', parts: 1, most: () => pictureCost(s), trouble: (e) => translateTrouble(t.service, e),
    ready: async () => { const p = await load(m, t.picture); if (typeof p === 'string') return p; picture = p; return null },
    run: async (key) => { const r = await describePicture(key, s, picture!); return { bytes: Buffer.from(r.said), rupees: r.rupees, tokens: r.tokens } },
  }
}
const sum = (l: { rupees: number }[]) => l.reduce((n, x) => n + x.rupees, 0)
/** Rounded up, so that what the person agrees to is never less than what is asked. */
const up = (n: number) => Math.ceil(n * 100 - 1e-6) / 100

/** What the museum pays of it, and what whoever asks pays themselves. */
const payers = (tasks: Task[]) => ({ museum: tasks.filter((t) => !t.own), mine: tasks.filter((t) => t.own) })
/** A tick of an owner, and its limit, is asked only for what the museum pays. */
const askedOf = (tasks: Task[]) => { const { museum, mine } = payers(tasks); return [up(sum(museum)), !museum.length && mine.length > 0] as const }
async function room(q: Q, m: string, person: string, all: Task[]): Promise<string | null> {
  const { museum: tasks, mine: own } = payers(all), no = own.length ? await noRoomMine(q, person, sum(own)) : null
  if (no) return no
  for (const shared of [false, true]) {
    const mine = []
    for (const s of new Set(tasks.map((t) => t.service))) { const k = await keyFor(q, m, s); if (typeof k !== 'string' && k.shared === shared) mine.push(...tasks.filter((t) => t.service === s)) }
    const why = mine.length ? await noRoom(q, m, shared, sum(shared ? tasks : mine)) : null
    if (why) return why
  }
  return null
}
/** Pictures are described under the day's limits of the museum's own agent: its acts whoever pays, its money only when the museum does. */
const day = async (q: Q, m: string, tasks: Task[]) => (tasks[0]?.kind === 'describe' ? (tasks.every((t) => t.own) ? null : await dayIsPaid(q, m)) ?? (await dayHasRoom(q, m)) : null)
/** A sound goes into the museum's library; words in another language need only the right to words, and end as proposals of ours. */
function mayMake(c: Call, b: Record<string, unknown>, now = false) {
  const one = b.kind === 'translate' ? (['words', 'works'] as const) : b.kind === 'describe' ? (['works', 'settings'] as const) : null
  if (one) { if (!one.some((r) => c.access.rights.includes(r))) notAllowed(); return }
  c.need('works')
  const shut = now && lookOnly(c.museum)
  if (shut) throw new HttpError(409, 'look_only', shut)
}
/** Said where it is said to whom the words go. */
function paidBy(tasks: Task[]): string {
  const { museum, mine } = payers(tasks), names = [...new Set(mine.map((t) => SERVICES[t.service].name))].join(' and ')
  return !mine.length ? '' : museum.length ? ` What goes to ${names} is paid with your own key, the rest by the museum.` : ` It is paid with your own ${names.includes(' and ') ? 'keys' : 'key'}.`
}
async function estimate(c: Call): Promise<Estimate> {
  const b = await c.json()
  mayMake(c, b)
  const { tasks, skipped } = await plan(c.db, c.museum, b, c), by = [...new Set(tasks.map((t) => `${t.service} ${t.model}`))].map((k) => { const l = tasks.filter((t) => `${t.service} ${t.model}` === k); return { service: l[0].service, model: l[0].model, rupees: up(sum(l)) } }), why = tasks.length ? (await whyNotAsk(c.db, c.museum.id, c.who.person.id, ...askedOf(tasks)))?.why ?? (await stopped(c.db, c.museum.id)) ?? (await room(c.db, c.museum.id, c.who.person.id, tasks)) ?? (await day(c.db, c.museum.id, tasks)) : null
  return { rupees: up(sum(tasks)), sounds: tasks.filter((t) => t.kind === 'guide').length, pictures: tasks.filter((t) => t.kind === 'describe').length, records: tasks.filter((t) => t.kind === 'translate').length, pieces: tasks.reduce((n, t) => n + t.pieces, 0), by, sends: by.length ? `${tasks[0].kind !== 'describe' ? 'These texts are' : tasks.length === 1 ? 'This picture, with the title of its record, is' : 'These pictures, each with the title of its record, are'} sent to ${[...new Set(by.map((x) => SERVICES[x.service].name))].join(' and ')}.${paidBy(tasks)}` : '', skipped, room: !why, why }
}
/** Do they have a key of their own that could pay for this? Exactly which pays for what is known with the plan. */
async function mayPay(c: Call, kind: unknown): Promise<boolean> {
  if (kind === 'guide') return [...(await keysOf(c.db, c.who.person.id)).keys()].some(speaks)
  const by = kind === 'translate' || kind === 'describe' ? await chooseFor(c.db, c.museum.id, USE[kind], c.who.person.id) : ''
  return typeof by !== 'string' && by.own
}
async function start(c: Call): Promise<Job> {
  const b = await c.json(), most = typeof b.most === 'number' && b.most > 0 && b.most <= 1e6 ? b.most : bad('How much may it cost at most, in rupees? Ask for the estimate first.', 'most')
  mayMake(c, b, true)
  await mustAsk(c.db, c.museum.id, c.who.person.id, 0, await mayPay(c, b.kind))
  if (b.kind === 'guide' && !filesOf(c.museum.id)) return notReady('The place for this museum’s files is not set up here.')
  await notStopped(c.db, c.museum.id)
  const { tasks, skipped } = await plan(c.db, c.museum, b, c), cost = up(sum(tasks)), a = actorOf(c.who, c.museum.id)
  if (!tasks.length) return clash(skipped[0]?.why ?? 'There is nothing to do.')
  if (cost > most) return clash(`It would cost ₹${cost} by now, more than the ₹${most} that were agreed. Look at the estimate again.`)
  await mustAsk(c.db, c.museum.id, c.who.person.id, ...askedOf(tasks))
  const none = await room(c.db, c.museum.id, c.who.person.id, tasks), full = none ? null : await day(c.db, c.museum.id, tasks)
  if (none || full) throw new HttpError(409, none ? 'no_money' : 'day_full', (none ?? full)!)
  const langs = [...new Set(tasks.map((t) => t.lang))], what = tasks[0].kind, spoken = what === 'guide', n = what !== 'translate' ? tasks.length : new Set(tasks.map((t) => json(t.record))).size, request = `${n} ${what === 'describe' ? (n === 1 ? 'picture' : 'pictures') : spoken ? (n === 1 ? 'text' : 'texts') : n === 1 ? 'record' : 'records'} ${what === 'describe' ? 'described' : spoken ? 'spoken' : 'translated'}: ${[...new Set(tasks.map((t) => t.title.replace(/ \(\d+\)$/, '')))].slice(0, 5).join(', ')} (${langs.join(', ')})`
  const r = await c.db.tx(async (q) => {
    const row = (await q.one<JobRow>('INSERT INTO sd_jobs (id, museum, request, cost_limit, by_email, at, updated_at, own) VALUES ($1, $2, $3, $4, $5, $6, $6, true) RETURNING *', [randomUUID(), c.museum.id, request, most, a.email, nowIso()]))!
    await q.run('INSERT INTO sd_makes (job, museum, person, tasks) VALUES ($1, $2, $3, $4)', [row.id, c.museum.id, c.who.person.id, json(tasks)])
    await log(q, c.museum.id, a, 'job', `Asked for ${request.slice(0, 200)}, for at most ₹${most}`, { kind: 'job', id: row.id })
    return row
  })
  await startMake(c.db, r.id)
  c.status = 201
  return toJob(r)
}

/* ------------------------------------------------------------------ the work */
export const startMake = (db: Db, job: string) => afterAnswer(work(db, job))
/** The job waits again: whoever let it is asked for from now on, and what is still to be done goes with their own key if they have one from its company. null: it is no job of this kind. `pays`: what is to be said in the job when another key pays than before. */
export async function readyMake(q: Q, job: string, person: string): Promise<{ pays: string | null } | null> {
  const r = await q.one<{ museum: string; tasks: Task[]; person: string }>('SELECT museum, tasks, person FROM sd_makes WHERE job = $1 FOR UPDATE', [job])
  if (!r) return null
  const open = r.tasks.filter((t) => !t.left && !(t.kind === 'guide' ? t.file : t.asked)), my = await keysOf(q, person), who = (by: string) => json(open.map((t) => (t.own ? by : ''))), was = who(r.person)
  for (const s of new Set<Service>(open.map((t) => t.service))) {
    const kind = open.find((t) => t.service === s)!.kind, by = my.has(s) || kind === 'guide' ? '' : await chooseFor(q, r.museum, USE[kind], person)
    // the work is in the form, and at the price, of one company
    if (typeof by !== 'string' && by.own) return clash(`This was begun with ${SERVICES[s].name}, and your own key is from ${SERVICES[by.service].name}. Ask for it anew, and your key is used.`)
    for (const t of open) if (t.service === s) { if (my.has(s)) t.own = true; else delete t.own }
  }
  await q.run('UPDATE sd_makes SET person = $2, tasks = $3, tries = 0 WHERE job = $1', [job, person, json(r.tasks)])
  const { museum, mine } = payers(open)
  await mustAsk(q, r.museum, person, 0, !museum.length && mine.length > 0)
  return { pays: who(person) === was ? null : museum.length && mine.length ? 'From here on a part is paid with the own key of whoever let it go on, and the rest with the key the museum uses.' : paysNow(!museum.length) }
}
/** For the scheduler: what waits, and what a server had to leave. */
export async function goOnWithMakes(db: Db): Promise<number> {
  const rows = await db.query<{ id: string }>(`SELECT j.id FROM sd_jobs j JOIN sd_makes r ON r.job = j.id WHERE j.state IN ('waiting', 'running') AND (r.lease IS NULL OR r.lease < now()) AND ${NOT_HELD('r.museum')} ORDER BY j.at LIMIT 2`)
  await Promise.all(rows.map((r) => work(db, r.id)))
  return rows.length
}

async function work(db: Db, id: string): Promise<void> {
  const began = Date.now()
  // once more when it was set going again while the last call was still under way
  // one clock for both: what is begun must end within the time the host gives
  do await session(db, id, began); while (Date.now() - began < SESSION_MS && (await db.one("SELECT 1 FROM sd_jobs j WHERE id = $1 AND state = 'waiting' AND EXISTS (SELECT 1 FROM sd_makes r WHERE r.job = j.id AND (r.lease IS NULL OR r.lease < now()))", [id])))
}
async function session(db: Db, id: string, began: number): Promise<void> {
  const until = () => new Date(Date.now() + LEASE_MS).toISOString()
  const run = await db.one<{ museum: string; person: string; tasks: Task[]; tries: number }>('UPDATE sd_makes SET lease = $2 WHERE job = $1 AND (lease IS NULL OR lease < now()) RETURNING museum, person, tasks, tries', [id, until()])
  if (!run) return
  const { tasks, museum } = run, what = tasks[0]?.kind ?? 'guide', spoken = what === 'guide', who = WHO[what], job = () => db.one<JobRow>('SELECT * FROM sd_jobs WHERE id = $1', [id])
  const step = (text: string) => db.run("UPDATE sd_jobs SET steps = steps || $2::jsonb, updated_at = $3 WHERE id = $1 AND state = 'running'", [id, json([{ at: nowIso(), text: text.slice(0, 1000) }]), nowIso()])
  const end = (state: 'proposed' | 'done' | 'failed' | 'stopped' | 'paused', text?: string) => db.tx((q) => endJob(q, id, state, text))
  const save = (q: Q = db) => q.run('UPDATE sd_makes SET tasks = $2, tries = $3, lease = $4 WHERE job = $1', [id, json(tasks), run.tries, until()])
  const costs = (q: Q) => q.run(`UPDATE sd_jobs SET cost = ${COST_OF_JOB}, updated_at = $2 WHERE id = $1`, [id, nowIso()])
  /** Stopped by a person: it waits where it is, and the scheduler asks again. */
  const heldBack = async (j: JobRow) => { const why = await stopped(db, museum); if (why && j.steps.at(-1)?.text !== why) await step(why); return !!why }
  try {
    let j = await job()
    if (!j || !['waiting', 'running'].includes(j.state)) return
    if (j.state === 'waiting') await db.run("UPDATE sd_jobs SET state = 'running', agent = $2, steps = steps || $3::jsonb, updated_at = $4 WHERE id = $1 AND state = 'waiting'", [id, who, json([{ at: nowIso(), text: 'Begun' }]), nowIso()])
    // a server that stopped in the middle of a call: it may have been paid, and is counted
    await countHeld(db, id)
    await db.tx(costs)
    const m = await findMuseum(db, museum), house = await houseOf(db, museum)
    const kept = async (n: number) => (await db.query<{ sound: string }>("SELECT encode(sound, 'base64') AS sound FROM sd_make_parts WHERE job = $1 AND task = $2 ORDER BY part", [id, n])).map((r) => Buffer.from(r.sound, 'base64'))
    for (const [n, t] of tasks.entries()) {
      if (t.left || (t.kind !== 'guide' && t.asked)) continue
      const d = t.kind === 'translate' ? translating(t, m, house) : t.kind === 'describe' ? describing(t, m) : speaking(t), co = { name: d.name }
      for (let p = 0; !(t.kind === 'guide' && t.file) && p < d.parts; p++) {
        if (await db.one('SELECT 1 FROM sd_make_parts WHERE job = $1 AND task = $2 AND part = $3', [id, n, p])) continue
        // before every call, since each costs: may it still be, here, and by this person?
        j = await job()
        if (j?.state !== 'running') return
        if (await heldBack(j)) return
        if (spoken && config.lookOnly(museum)) return await end('stopped', 'Stopped: this museum can only be looked at just now.')
        if (!(await mayStillBe(db, run.person, museum))) return await end('stopped', 'Stopped: whoever asked for this has no access here any more.')
        if (run.tries >= TRIES) return await end('failed', `${co.name} did not answer, several times. What was made is kept; let it go on later.`)
        if (Date.now() - began > SESSION_MS) return
        const full = await day(db, museum, tasks)
        if (full) return await end('paused', full)
        const not = await d.ready?.()
        if (not) { t.left = not; await save(); await step(`${t.title}: ${not}`); break }
        const own = !!t.own, k = await keyAgain(db, museum, t.service, run.person, own), rupees = d.most(p), paid: Paid = { museum, job: id, service: t.service, model: t.model, use: d.use, shared: typeof k !== 'string' && k.shared, person: run.person, own }
        if (typeof k === 'string') return await end(own ? 'stopped' : 'failed', k)
        if (Number(j.cost ?? 0) + rupees > Number(j.cost_limit) + 0.005) return await end('stopped', 'Stopped: it reached the limit of its cost.')
        let ref: string
        try { ref = await hold(db, paid, rupees, (q) => mustAsk(q, museum, run.person, rupees, own)) } catch (e) { if (e instanceof HttpError && (e.code === 'no_money' || e.code === 'not_allowed')) return await end('stopped', `Stopped: ${e.message}`); if (e instanceof HttpError && e.code === 'stopped') { await heldBack(j); return } throw e }
        run.tries++
        await save()
        try {
          const got = await d.run(k.key(), p)
          await db.tx(async (q) => { await settle(q, ref, got.rupees, got.tokens); await costs(q); await q.run("INSERT INTO sd_make_parts (job, museum, task, part, sound) VALUES ($1, $5, $2, $3, decode($4, 'base64'))", [id, n, p, got.bytes.toString('base64'), museum]) })
          run.tries = 0
        } catch (e) {
          const x = d.trouble(e), odd = e instanceof Unreadable
          if (odd) await settle(db, ref, e.rupees, e.tokens); else if (x?.answered) await letGo(db, ref); else await settle(db, ref, rupees)
          await db.tx(costs)
          if (!odd) console.error(`[sutradhar] ${who} was not answered:`, x ? x.log : (e as { code?: string }).code ?? (e as Error).message)
          const mine = own && x ? refusedMine(co.name)[x.kind] : undefined
          if (mine) return await end('failed', mine)
          if (x?.kind === 'key') return await end('failed', `${co.name} does not accept the key, or the key may not do this.`)
          if (x?.kind === 'credit') return await end('failed', `The account at ${co.name} has no credit left, or has reached its own limit.`)
          if (x?.kind === 'model') return await end('failed', `${co.name} does not let this key use the model.`)
          if (!odd && x?.kind !== 'no' && x?.kind !== 'refused') { await save(); await step('No answer just now. It goes on in a few minutes.'); return }
          t.left = odd ? `The answer of ${co.name} was no ${what === 'describe' ? 'description' : 'translation'} that can be used.` : what === 'describe' ? `${co.name} refused this picture.` : spoken ? `${co.name} refused this text or voice.` : `${co.name} refused these words.`; run.tries = 0
          await db.run('DELETE FROM sd_make_parts WHERE job = $1 AND task = $2', [id, n])
          await step(`${t.title}, ${t.lang}: ${t.left}`)
          break
        }
      }
      if (t.kind === 'translate') {
        if (t.left) continue
        j = await job()
        if (j?.state !== 'running' || (await heldBack(j))) return
        const words = (d as ReturnType<typeof translating>).result(await kept(n)), no = await proposeWords(db, run.person, id, m, t, words, house)
        if (no.includes(JOB_OVER)) return
        t.asked = true
        await db.tx(async (q) => { await q.run('DELETE FROM sd_make_parts WHERE job = $1 AND task = $2', [id, n]); await save(q) })
        await step(`${t.title}, ${t.lang}: ${no.length < t.texts.length ? `${t.texts.length - no.length} ${t.texts.length - no.length === 1 ? 'text' : 'texts'} proposed` : 'nothing proposed'}${no.length ? `. The museum did not take ${no.length}: ${[...new Set(no)].join(' ')}` : ''}`)
        if (no.length === t.texts.length) { t.left = no[0]; await save() }
        continue
      }
      if (t.kind === 'describe') {
        if (t.left) continue
        j = await job()
        if (j?.state !== 'running' || (await heldBack(j))) return
        const no = await proposeDescription(db, run.person, id, m, t, (await kept(n))[0].toString('utf8'))
        if (no === JOB_OVER) return
        // what has been paid for is kept, and proposed when there is room again
        if (no instanceof HttpError) return await end('paused', no.message)
        if (no) t.left = no; else t.asked = true
        await db.tx(async (q) => { await q.run('DELETE FROM sd_make_parts WHERE job = $1 AND task = $2', [id, n]); await save(q) })
        await step(`${t.title}: ${no ?? 'described'}`)
        continue
      }
      if (!t.file && !t.left) {
        const all = join(await kept(n))
        t.file = await keepSound(db, m, { id: run.person, email: j!.by_email, role: 'curator', agent: NAME }, `${t.title} (${t.lang}).mp3`, all.bytes, async (q, file) => {
          await q.run('INSERT INTO sd_made (museum, file, how, service, model, voice, voice_name, lang, type, item, exhibition, path, hash, seconds, job, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)', [museum, file, 'voice', t.service, t.model, t.voice, t.voiceName, t.lang, t.record.type, t.record.id, t.record.exhibition, t.path, hash(t.text), Math.round(all.seconds * 10) / 10, id, nowIso()])
          await q.run('DELETE FROM sd_make_parts WHERE job = $1 AND task = $2', [id, n])
          t.file = file
          await save(q)
        })
        await step(`${t.title}, ${t.lang}: ${Math.round(all.seconds)} seconds`)
      }
      if (t.file && (t.field || t.value) && !t.asked) {
        j = await job()
        if (j?.state !== 'running' || (await heldBack(j))) return
        const no = await propose(db, run.person, id, m, t)
        if (no === JOB_OVER) return
        t.asked = true
        await save()
        if (no) await step(`${t.title}, ${t.lang}: the sound is in the library. The museum did not take it as a proposal: ${no}`)
      }
    }
    const made = tasks.filter((t) => (t.kind === 'guide' ? t.file : t.asked && !t.left)).length, left = tasks.filter((t) => t.left).length, waits = await db.one("SELECT 1 FROM sd_changes WHERE museum = $1 AND job = $2 AND state = 'proposed' LIMIT 1", [museum, id])
    if (what === 'describe') return await end(waits ? 'proposed' : made ? 'done' : 'failed', `${made} of ${tasks.length} described.${waits ? ' They wait as proposals. Look at the picture before you take one.' : ''}`)
    if (!spoken) return await end(waits ? 'proposed' : made ? 'done' : 'failed', `${made} of ${tasks.length} translated.${waits ? ' They wait as proposals. Nobody has read them yet.' : ''}`)
    await end(waits ? 'proposed' : made ? 'done' : 'failed', `${made} ${made === 1 ? 'sound is' : 'sounds are'} in the library${left ? `, ${left} could not be made` : ''}.${waits ? ' Where the museum plays them, they wait as proposals.' : made ? ' No field of the museum plays them by itself.' : ''}`)
  } catch (e) {
    console.error(`[sutradhar] ${who} paused:`, (e as { code?: string }).code ?? (e as Error).stack)
    // a fault of ours: three times, then no more
    if (++run.tries >= TRIES) await end('failed', 'It could not be finished. What was made is kept.')
    else { await db.run('UPDATE sd_makes SET tries = $2 WHERE job = $1', [id, run.tries]); await step('Something went wrong. It goes on in a few minutes.') }
  } finally { await db.run('UPDATE sd_makes SET lease = NULL WHERE job = $1', [id]) }
}
/** Who proposes: the person who asked, with the rights they have now, and a machine in between. null: they are gone. */
async function askerFor(db: Db, person: string, job: string, m: MuseumInfo, name: string): Promise<Asker | null> {
  const u = await db.one<UserRow>('SELECT * FROM users WHERE id = $1', [person])
  if (!u) return null
  const who = toSignedIn(u), rights = await rightsOf(db, who)
  return { db, museum: m, access: rights.in(m.id), who: { person: who, rights, agent: { id: job, key: job, name, scopes: ['read', 'propose'], limits: { museums: null, types: null, langs: null } } } }
}
const GONE = 'The person who asked for it is gone.'
/** By the same checks as every agent's proposal. Answers why not, or null. */
async function propose(db: Db, person: string, job: string, m: MuseumInfo, t: Spoken): Promise<string | null> {
  const c = await askerFor(db, person, job, m, NAME), f = await db.one<{ folder: string; stored_name: string }>('SELECT folder, stored_name FROM media WHERE site = $1 AND id = $2', [m.id, t.file!]), of = t.field ? { type: t.record.type, id: t.record.id, ex: t.record.exhibition, path: t.field } : { type: VALUE, id: t.line ?? SPOKEN, ex: null, path: t.value! }, ex = of.ex, type = typeIn(m, of.type)
  if (!c) return GONE
  if (!f) return 'The sound is gone.'
  try {
    const base = baseOf(await readOne(db, m, type, ex, of.id), await openChanges(db, m.id, { type: type.id, exhibition: ex, id: of.id }))
    const e = await readEdit(c, { type: type.id, id: of.id, ...(ex ? { exhibition: ex } : {}), path: of.path, value: filesOf(m.id)!.urlOf(`${f.folder}/${f.stored_name}`), base }, 0)
    await put(c, [e], { proposal: true, job, why: `Spoken by a machine: ${SPEAKERS[t.service].name}, ${t.voiceName}. Listen to it before you take it.` }, { how: 'voice', service: t.service, model: t.model, voice: t.voiceName, at: nowIso(), taken: null })
    return null
  } catch (e) { if (e instanceof HttpError && e.status < 500) return e.message; throw e }
}
/** Only where still nobody has written something. Answers why not, or null; an error: the day is full. */
async function proposeDescription(db: Db, person: string, job: string, m: MuseumInfo, t: Described, said: string): Promise<string | HttpError | null> {
  const c = await askerFor(db, person, job, m, DESCRIBER), ex = t.record.exhibition, type = typeIn(m, t.record.type)
  if (!c) return GONE
  const now = await readOne(db, m, type, ex, t.record.id), open = await openChanges(db, m.id, { type: type.id, exhibition: ex, id: t.record.id }), there = now.item && getAt(now.item, t.path)
  // a server that stopped in between may have proposed it already
  if (open.some((o) => o.job === job && o.path === t.path)) return null
  if (!now.item || pictureOf(type, now.item, t.path) !== t.picture) return 'The picture was changed meanwhile.'
  if (open.some((x) => x.path === '' || overlap(x.path, t.path)) || (typeof there === 'string' && there.trim() && !(await byMachine(db, m.id, t.record, t.path, there)))) return 'Somebody has written a text meanwhile.'
  try {
    const e = await readEdit(c, { type: type.id, id: t.record.id, ...(ex ? { exhibition: ex } : {}), path: t.path, value: said, base: baseOf(now, open) }, 0)
    await put(c, [e], { proposal: true, job, why: `Described by a machine: ${companyOf(t.service)}, ${t.model}. Look at the picture before you take it.` }, { how: 'description', service: t.service, model: t.model, voice: null, at: nowIso(), taken: null })
    return null
  } catch (e) { if (e instanceof HttpError && e.status < 500) return e.code === 'day_full' ? e : e.message; throw e }
}
/** The words of a record in one language: together, or, where the museum refuses one, each by itself. Answers why for each that was refused. */
async function proposeWords(db: Db, person: string, job: string, m: MuseumInfo, t: Translated, words: string[][], house: House): Promise<string[]> {
  const c = await askerFor(db, person, job, m, TRANSLATOR), ex = t.record.exhibition, type = typeIn(m, t.record.type), name = companyOf(t.service)
  if (!c) return t.texts.map(() => GONE)
  const now = await readOne(db, m, type, ex, t.record.id), open = await openChanges(db, m.id, { type: type.id, exhibition: ex, id: t.record.id }), base = baseOf(now, open), no: string[] = []
  // published anew since it was sent: then this is the translation of something else
  // a server that stopped in between may have proposed some already
  const still = t.texts.flatMap((x, i) => (open.some((o) => o.job === job && o.path === x.to) ? [] : now.item && json(strings(getAt(now.item, x.path))) === json(x.values) ? [i] : (no.push('The text was changed meanwhile.'), [])))
  const send = async (some: number[]) => {
    const edits = await Promise.all(some.map((i, at) => readEdit(c, { type: type.id, id: t.record.id, ...(ex ? { exhibition: ex } : {}), path: t.texts[i].to, value: t.texts[i].list ? words[i] : words[i][0], base }, at)))
    const look = some.flatMap((i) => doubts(house, t.lang, t.texts[i].values, words[i]))
    await put(c, edits, { proposal: true, job, why: `Translated by a machine: ${name}, ${t.model}. Nobody has read it yet.${look.length ? ` Look at this first: ${look.join('; ')}.` : ''}` }, { how: 'translation', service: t.service, model: t.model, voice: null, at: nowIso(), taken: null })
  }
  const refused = (e: unknown) => { if (e instanceof HttpError && e.status < 500) return e.message; throw e }
  if (!still.length) return no
  try { await send(still) } catch (e) {
    const why = refused(e)
    if (still.length === 1) no.push(why); else for (const i of still) try { await send([i]) } catch (x) { no.push(refused(x)) }
  }
  return no
}

/* ------------------------------------------------------------------ voices, and what has been spoken */
const speaker = (v: unknown): SpeechService => (speaks(v) ? v : bad(`“service” is one of ${Object.keys(SPEAKERS).join(', ')}.`, 'service'))
async function ofCompany<T>(s: SpeechService, f: () => Promise<T>, own = false): Promise<T> {
  try { return await f() } catch (e) {
    const t = speechTrouble(e), name = SPEAKERS[s].name
    if (!t) throw e
    console.error('[sutradhar] a company that speaks said no:', t.log)
    throw new HttpError(t.kind === 'later' ? 502 : 409, 'failed', (own ? refusedMine(name)[t.kind] : undefined) ?? { key: `${name} does not accept the key, or the key may not do this.`, credit: `The account at ${name} has no credit left, or has reached its own limit.`, later: `${name} does not answer. Please try again.` }[t.kind as string] ?? `${name} refused this text or voice.`)
  }
}
async function voices(c: Call): Promise<{ items: Voice[] }> {
  const p = c.url.searchParams, s = speaker(p.get('service')), lang = p.get('lang'), model = p.get('model'), co = SPEAKERS[s], k = await keyToLook(c.db, c.museum.id, s, c.who.person.id)
  if (typeof k === 'string') return clash(k)
  if (model && !co.models.includes(model)) return bad(`The model is one of ${co.models.join(', ')}.`, 'model')
  const all = await ofCompany(s, () => co.voices(k.key(), { search: (p.get('q') ?? '').trim().slice(0, 100) || undefined }))
  // of ElevenLabs any voice speaks any language, better those it was tried in; of Sarvam only its own
  const fits = (v: { langs: string[] }) => !lang || v.langs.includes(lang), items = all.filter((v) => (!model || v.models.includes(model)) && (s === 'elevenlabs' || fits(v))).sort((a, b) => Number(fits(b)) - Number(fits(a)))
  return { items: items.map((v) => ({ ...v, service: s })) }
}
async function hear(c: Call): Promise<VoiceSample> {
  const b = await c.json(), s = speaker(b.service), co = SPEAKERS[s], k = await keyForPerson(c.db, c.museum.id, s, c.who.person.id), str = (f: string, most: number) => { const v = b[f]; return typeof v === 'string' && v.trim() && v.length <= most ? v.trim() : bad(`A text of at most ${most} letters.`, f) }
  if (typeof k === 'string') return clash(k)
  const model = co.models.includes(b.model as string) ? (b.model as string) : bad(`The model is one of ${co.models.join(', ')}.`, 'model'), voice = str('voice', 100), text = str('text', 300), lang = str('lang', 10)
  if (!co.langs(model)[lang]) return bad(`${co.name} does not speak this language with ${model}.`, 'lang')
  const rupees = co.rupees(model, text.length), ref = await hold(c.db, { museum: c.museum.id, job: `hear-${randomUUID()}`, service: s, model, use: 'guide', shared: k.shared, person: c.who.person.id, own: k.own }, rupees, (q) => mustAsk(q, c.museum.id, c.who.person.id, rupees, k.own))
  try {
    const got = await co.say(k.key(), { model, voice, lang, text })
    await settle(c.db, ref, rupees)
    return { sound: `data:audio/mpeg;base64,${join(got).bytes.toString('base64')}`, rupees: round(rupees) }
  } catch (e) {
    if (speechTrouble(e)?.answered) await letGo(c.db, ref); else await settle(c.db, ref, rupees)
    return ofCompany(s, () => Promise.reject(e), k.own)
  }
}
async function guide(c: Call): Promise<{ items: Guide[] }> {
  const p = c.url.searchParams, type = p.get('type') || bad('Of which record? type, id, exhibition.', 'type'), id = p.get('id') || bad('Of which record? type, id, exhibition.', 'id'), t = typeIn(c.museum, type)
  if ('lines' in t && id !== ROOM_TOLD) return { items: [] }
  const room = 'lines' in t ? p.get('path') : null, rooms = new Map<string, string | null>()
  const ex = await placeIn(c.db, c.museum, t, p.get('exhibition')), item = (await readOne(c.db, c.museum, t, ex, id)).item
  const rows = await c.db.query<{ file: string; folder: string; stored_name: string; lang: string; path: string; hash: string; seconds: number | string }>('SELECT d.file, f.folder, f.stored_name, d.lang, d.path, d.hash, d.seconds FROM sd_made d JOIN media f ON f.id = d.file AND f.site = d.museum WHERE d.museum = $1 AND d.how = $2 AND d.type = $3 AND d.item = $4 AND d.exhibition IS NOT DISTINCT FROM $5 AND ($6::text IS NULL OR starts_with(d.path, $6::text)) ORDER BY d.at DESC, d.file', [c.museum.id, 'voice', type, id, ex, room && `${room};`]), made = await madeOf(c.db, c.museum.id, rows.map((r) => r.file))
  if (isValue(t)) for (const r of rows) if (!rooms.has(r.path)) { const x = roomAt(c.museum, r.path); rooms.set(r.path, x && (await toldNow(c.db, c.museum, x, r.lang))) }
  return { items: rows.map((r) => {
    if (isValue(t)) { const now = rooms.get(r.path), l = t.lines.get(ROOM_SPOKEN), x = roomAt(c.museum, r.path); return { record: { type, id, exhibition: null }, title: c.museum.manifest!.rooms.find((y) => y.id === x)?.name ?? id, path: r.path, lang: r.lang, file: r.file, url: filesOf(c.museum.id)?.urlOf(`${r.folder}/${r.stored_name}`) ?? '', seconds: Number(r.seconds), made: made.get(r.file)!, old: !now || hash(now) !== r.hash, read: !!l && offered(l) } }
    const f = placeOf(t, r.path)?.field, now: Json | undefined = item ? getAt(item, r.path) : undefined
    return { record: { type, id, exhibition: ex }, title: titleOf(t, item, id), path: r.path, lang: r.lang, file: r.file, url: filesOf(c.museum.id)?.urlOf(`${r.folder}/${r.stored_name}`) ?? '', seconds: Number(r.seconds), made: made.get(r.file)!, old: typeof now !== 'string' || hash(now.trim()) !== r.hash, read: !!f && (!!soundFor(t, f) || (f === mainText(t) && !!spokenAt(c.museum, t, id, r.lang, c.museum.manifest?.languages.some((l) => l.id === 'en') ? 'en' : r.lang))) }
  }) }
}

const M = '/museums/:m'
export const makeRoutes: Route[] = [
  { method: 'POST', path: `${M}/make/estimate`, for: 'read', agents: 'never', writes: null, run: estimate },
  { method: 'POST', path: `${M}/make`, for: 'read', agents: 'never', fresh: true, writes: 'jobs', run: start },
  { method: 'GET', path: `${M}/voices`, for: 'read', agents: 'never', writes: null, run: voices },
  { method: 'POST', path: `${M}/voices/hear`, for: 'works', agents: 'never', fresh: true, writes: 'jobs', run: hear },
  { method: 'GET', path: `${M}/guide`, for: 'read', agents: 'never', writes: null, run: guide },
  ...heardRoutes,
]
