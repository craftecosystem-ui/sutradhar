/**
 * What a maker has agreed to, where the words of a story went, and how they leave again. Nothing of a story is kept before there is a consent.
 * When it is taken back the words themselves go at once; what stays is that a story was here, and prints of its words: short sums from which
 * they cannot be read, only known again. By these the words are taken off the site, kept from coming back, and taken out of all that is old (erase.ts).
 * Words that somebody copied by hand can only be guessed: a person looks and says.
 */
import 'server-only'
import { createHash, randomUUID } from 'node:crypto'
import type { ContentType, Item } from '@/shared/manifest'
import { CONSENT_USES } from '@/shared/tell-words'
import { STORY_GONE, type ConsentUse, type Json, type StoryConsent } from '@/shared/types'
import { config } from '../config'
import { json, nowIso, type Q, type Tx } from '../db'
import { bad, clash, HttpError } from '../errors'
import { getAt, overlap, placeOf, setAt, unsetAt } from './paths'
import type { MuseumInfo } from './registry'
import { filesOf } from './storage'
import { shownOf } from './release'
import { readOne } from './stores'

export const USES = CONSENT_USES
export interface ConsentRow { id: string; museum: string; invite: string; who: string; uses: ConsentUse[]; how: StoryConsent['how']; said: string; by_email: string; at: string; ended_at: string | null }
export const toConsent = (r: ConsentRow | undefined): StoryConsent | null => (r ? { who: r.who, uses: r.uses, how: r.how, said: r.said, by: r.by_email || null, at: new Date(r.at).toISOString() } : null)
export const consentOf = (q: Q, invite: string) => q.one<ConsentRow>('SELECT * FROM sd_consents WHERE invite = $1 AND ended_at IS NULL', [invite])
export const NO_CONSENT = 'The maker’s consent is not written down yet. Without it nothing of a story is kept or used.'
export async function needConsent(q: Q, invite: string, use?: ConsentUse): Promise<ConsentRow> {
  const r = await consentOf(q, invite)
  if (!r) throw new HttpError(409, 'no_consent', NO_CONSENT)
  if (use && !r.uses.includes(use)) throw new HttpError(409, 'no_consent', { listen: 'The maker has not agreed that a company’s computer writes down the recording.', site: 'The maker has not agreed that these words are shown on the site.', translate: 'The maker has not agreed to translations.', voice: 'The maker has not agreed that the words are read aloud.', agents: 'The maker has not agreed that agents read the words.' }[use])
  return r
}
export async function writeConsent(q: Tx, i: { id: string; museum: string; maker: string }, x: { uses: unknown; how: StoryConsent['how']; said: unknown; by: string }): Promise<ConsentRow> {
  const uses = Array.isArray(x.uses) && x.uses.every((u) => USES.includes(u as ConsentUse)) ? [...new Set(x.uses as ConsentUse[])] : bad(`“uses” are some of ${USES.join(', ')}; none: it may only be kept and heard here.`, 'uses')
  const said = typeof x.said === 'string' && x.said.trim() && x.said.length <= 4000 ? x.said.trim() : bad(x.how === 'link' ? 'Send the words the maker agreed to.' : 'Write down how the maker agreed, in at most 4000 letters.', 'said')
  await q.query('SELECT 1 FROM sd_invites WHERE id = $1 FOR UPDATE', [i.id])
  // a new one takes the place of the last, which stays written down. Fewer uses than before: what is on the site by the use that went is not taken off by this
  const was = await consentOf(q, i.id), less = was?.uses.find((u) => !uses.includes(u))
  if (less && (await q.one("SELECT 1 FROM sd_story_places p JOIN sd_stories s ON s.id = p.story WHERE s.invite = $1 AND p.answer = 'yes' LIMIT 1", [i.id]))) return clash('Words of a story are in the museum already. To take a part of the consent back, take back the story.')
  await q.run('UPDATE sd_consents SET ended_at = $2 WHERE invite = $1 AND ended_at IS NULL', [i.id, nowIso()])
  return (await q.one<ConsentRow>('INSERT INTO sd_consents (id, museum, invite, who, uses, how, said, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *', [randomUUID(), i.museum, i.id, i.maker, json(uses), x.how, said, x.by, nowIso()]))!
}

/* ------------------------------------------------------------------ prints */
const RUN = 8, sum = (s: string) => createHash('sha256').update(s).digest('base64url').slice(0, 16)
const wordsOf = (s: string) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
const runs = (w: string[], n: number) => Array.from({ length: Math.max(0, w.length - n + 1) }, (_, i) => w.slice(i, i + n).join(' '))
/** The address of a file is known only as a whole: its beginning is the same for all files. */
const running = (s: string, w: string[]) => (/\s/.test(s.trim()) ? runs(w, RUN) : [])
/** Of every eight words that follow each other, and of the whole. */
export const printsOf = (s: string): string[] => { const w = wordsOf(s); return w.length ? [...new Set([sum(`all ${w.join(' ')}`), ...running(s, w).map(sum)])] : [] }
/** `short`: also a short text that is wholly the same; elsewhere three words may be anybody's. */
const from = (p: ReadonlySet<string>, s: string, short: boolean) => { const w = wordsOf(s); return w.length > 0 && ((short || w.length >= 5) && p.has(sum(`all ${w.join(' ')}`)) || running(s, w).some((r) => p.has(sum(r)))) }
/** Is there anything of the one in the other? Three words that follow each other. */
const kin = (a: string, b: string) => { const x = wordsOf(a), y = wordsOf(b), n = Math.min(3, x.length, y.length); if (!n) return false; const l = new Set(runs(x, n)); return runs(y, n).some((r) => l.has(r)) }
export function strings(v: unknown, path: string, out: (path: string, text: string) => void): void {
  if (typeof v === 'string') out(path, v)
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out)
}
/** The value with its texts changed; what has no change in it stays the same object. */
function changeTexts(v: unknown, path: string, to: (text: string, path: string) => string): unknown {
  if (typeof v === 'string') return to(v, path)
  if (Array.isArray(v)) { const l = v.map((x, i) => changeTexts(x, `${path}[${i}]`, to)); return l.some((x, i) => x !== v[i]) ? l : v }
  if (!v || typeof v !== 'object') return v
  const l = Object.entries(v).map(([k, x]) => [k, changeTexts(x, path ? `${path}.${k}` : k, to)] as const)
  return l.some(([k, x]) => x !== (v as Record<string, unknown>)[k]) ? Object.fromEntries(l) : v
}

/* ------------------------------------------------------------------ what was taken back */
export interface PlaceRow { id: string; museum: string; story: string; type: string; item: string; exhibition: string | null; path: string; title: string; kind: 'words' | 'translation' | 'voice' | 'summary' | 'picture' | 'copy'; answer: 'yes' | 'no'; by_email: string; at: string; cleared_at: string | null; batch: number | null }
export interface EndRow { story: string; museum: string; invite: string; title: string; by_email: string; at: string; prints: string[] }
export const MARK = { test: (x: string) => x.trimStart().startsWith(STORY_GONE) }
const who = (e: EndRow) => (e.by_email ? 'the museum, for the maker' : 'the maker')
const says = (e: EndRow) => `${STORY_GONE} ${e.at.slice(0, 10)} by ${who(e)}.`
export type At = { type: string; exhibition: string | null; id: string }
const isAt = (p: PlaceRow, r: At) => p.type === r.type && p.item === r.id && p.exhibition === r.exhibition

export class Gone {
  private readonly sets: { e: EndRow; p: ReadonlySet<string> }[]
  constructor(readonly ends: EndRow[], readonly places: PlaceRow[]) { this.sets = ends.map((e) => ({ e, p: new Set(e.prints) })) }
  /** Whose words these are, if they are of a story taken back. `story`: only that one. */
  of(text: string, short = true, story?: string): EndRow | null {
    if (short || story) return this.look(text, short, story)
    // copies of a museum hold the same texts many times
    const had = this.seen.get(text)
    if (had !== undefined) return had
    const e = this.look(text, false)
    this.seen.set(text, e)
    return e
  }
  private readonly seen = new Map<string, EndRow | null>()
  private look(text: string, short: boolean, story?: string): EndRow | null { return this.sets.find((x) => (!story || x.e.story === story) && from(x.p, text, short))?.e ?? null }
  /** A person has looked and said that this is not from it. */
  private free = (e: EndRow, r: At, path: string) => this.places.some((p) => p.story === e.story && p.answer === 'no' && isAt(p, r) && p.path === path)
  /** Would this bring words back, at this place? */
  back(text: string, r: At, path: string): boolean { const e = this.of(text, false) ?? this.ends.find((x) => this.of(text, true, x.story) && this.places.some((p) => p.story === x.story && p.answer === 'yes' && isAt(p, r))); return !!e && !this.free(e, r, path) }
  /** Where it still stands in a record. `everywhere`: also where nobody has said yet that it is from a story, for what comes from an old version. */
  found(item: unknown, r: At, everywhere: boolean): { path: string; e: EndRow }[] {
    const here = new Set(this.places.filter((p) => p.answer === 'yes' && isAt(p, r)).map((p) => p.story)), out: { path: string; e: EndRow }[] = []
    if (!everywhere && !here.size) return out
    strings(item, '', (path, text) => {
      const x = this.sets.find((s) => (everywhere || here.has(s.e.story)) && from(s.p, text, here.has(s.e.story)) && !this.free(s.e, r, path))
      if (x) out.push({ path, e: x.e })
      // an old version has the note where the words were: that is no text for the museum either
      else if (everywhere && MARK.test(text)) out.push({ path, e: this.ends.find((e) => says(e) === text) ?? this.ends[0] })
    })
    return out
  }
  /**
   * The value without these words, and the very same value when there are none in it. In their place the note, or nothing: "" and not a
   * missing field, since the museums' own programs read what lies in their tables. `r`: the record it is of, where a short text counts too
   * and a person may have said that a text is not from the story. `path`: where in the record the value stands.
   */
  clean<T>(v: T, r: At | null, as: 'note' | 'nothing', path = ''): T {
    const here = new Set(r ? this.places.filter((p) => p.answer === 'yes' && isAt(p, r)).map((p) => p.story) : [])
    const of = (text: string, at: string) => (here.size || (r && this.places.some((p) => p.answer === 'no' && isAt(p, r))) ? this.sets.find((s) => from(s.p, text, here.has(s.e.story)) && !this.free(s.e, r!, at))?.e : text.length > 11 ? this.of(text, false) : null)
    return changeTexts(v, path, (text, at) => { const e = MARK.test(text) ? null : of(text, at); return e ? (as === 'note' ? says(e) : '') : text }) as T
  }
  /**
   * The record without these words. From the last to the first, so that no entry of a list slips. `now`: for what comes from an old
   * version, the record as it stands: such a place keeps what stands there now, if that is another text and the same entry of a list.
   */
  strip<T extends Item | null>(item: T, r: At, everywhere: boolean, now?: Item | null): T {
    return item && this.found(item, r, everywhere).reverse().reduce<T>((x, f) => {
      const v = now && getAt(now, f.path), entry = /^(.*\[\d+\])/.exec(f.path)?.[1], idAt = (y: Item) => (entry && entry !== f.path ? getAt(y, `${entry}.id`) : null)
      return (typeof v === 'string' && v.trim() && !this.of(v) && !MARK.test(v) && idAt(now!) === idAt(x!) ? setAt(x, f.path, v) : unsetAt(x, f.path)) as T
    }, item)
  }
  /** An answer in which such words are replaced by the fact. */
  hide<T>(v: T): T {
    return this.clean(v, null, 'note')
  }
  /** Places from which something has still to be taken. */
  get open() { return this.places.filter((p) => p.answer === 'yes' && !p.cleared_at) }
}
/** null: nothing was ever taken back here. `museum` null: in any. */
export async function goneOf(q: Q, museum: string | null): Promise<Gone | null> {
  const ends = await q.query<EndRow>(`SELECT * FROM sd_story_ends${museum ? ' WHERE museum = $1' : ''}`, museum ? [museum] : [])
  return ends.length ? new Gone(ends, await q.query<PlaceRow>(`SELECT p.* FROM sd_story_places p JOIN sd_story_ends e ON e.story = p.story${museum ? ' WHERE p.museum = $1' : ''}`, museum ? [museum] : [])) : null
}

/** The same words in all languages: the field and its translations. `first`: the path is the field itself, so that the others came from it. */
function family(t: ContentType, path: string): { all: string[]; first: boolean } {
  const p = placeOf(t, path)
  if (!p?.field.translations) return { all: [path], first: true }
  const n = /\[\d+\]/.exec(path)?.[0] ?? '[0]', to = p.field.translations.path.replaceAll('[]', n)
  return { all: [p.field.path.replaceAll('[]', n), ...p.field.translations.languages.map((l) => to.replaceAll('{lang}', l))], first: !p.translation }
}
/** Edits that would bring such words back, or put something new where they still stand. */
export function refuse(gone: Gone | null, t: ContentType, r: At, e: { path: string; op: string; value: unknown }, machine: boolean) {
  strings(e.value, e.path, (path, text) => {
    if (MARK.test(text)) throw new HttpError(409, 'taken_back', 'This is only the note that a story stood here. It cannot be put into the museum.')
    if (gone?.back(text, r, path)) throw new HttpError(409, 'taken_back', 'A maker has taken these words back. They cannot be used any more.')
  })
  // a machine still at work on them: its translation or voice would come from words that are gone
  if (machine && e.op !== 'unset' && gone?.open.some((p) => isAt(p, r) && (e.path === '' || family(t, p.path).all.some((x) => overlap(x, e.path))))) throw new HttpError(409, 'taken_back', 'A maker has taken back what stands here. A person has to take it off the site first.')
}
/** May what stands at this place be translated, or read aloud? null: yes. */
export async function barred(q: Q, museum: string, r: At, t: ContentType, path: string, use: 'translate' | 'voice'): Promise<string | null> {
  const rows = await q.query<{ path: string; ended: boolean; uses: ConsentUse[] | null }>("SELECT p.path, e.story IS NOT NULL AS ended, c.uses FROM sd_story_places p LEFT JOIN sd_story_ends e ON e.story = p.story LEFT JOIN sd_stories s ON s.id = p.story LEFT JOIN sd_consents c ON c.invite = s.invite AND c.ended_at IS NULL WHERE p.museum = $1 AND p.type = $2 AND p.item = $3 AND p.exhibition IS NOT DISTINCT FROM $4 AND p.answer = 'yes' AND p.cleared_at IS NULL", [museum, r.type, r.id, r.exhibition])
  const x = rows.find((p) => family(t, p.path).all.includes(path))
  return !x ? null : x.ended ? 'A maker has taken these words back.' : x.uses?.includes(use) ? null : use === 'translate' ? 'It is a maker’s story, and the maker has not agreed to translations.' : 'It is a maker’s story, and the maker has not agreed that it is read aloud.'
}

/** Remembers that what stands, or will stand, at a place came from a story. */
export async function putPlace(q: Tx, x: Pick<PlaceRow, 'museum' | 'story' | 'type' | 'item' | 'exhibition' | 'path' | 'title' | 'kind' | 'answer' | 'by_email'>): Promise<PlaceRow> {
  await q.run('DELETE FROM sd_story_places WHERE museum = $1 AND story = $2 AND type = $3 AND item = $4 AND exhibition IS NOT DISTINCT FROM $5 AND path = $6', [x.museum, x.story, x.type, x.item, x.exhibition, x.path])
  return (await q.one<PlaceRow>('INSERT INTO sd_story_places (id, museum, story, type, item, exhibition, path, title, kind, answer, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *', [randomUUID(), x.museum, x.story, x.type, x.item, x.exhibition, x.path, x.title, x.kind, x.answer, x.by_email, nowIso()]))!
}
/** All that came from the story at one place: what stands there, what stood or waited there since, its translations, its recordings. */
async function comeFrom(q: Q, m: MuseumInfo, p: PlaceRow, words: string | null): Promise<string[]> {
  const t = m.manifest?.types.find((x) => x.id === p.type), out: string[] = []
  if (!t) return out
  const { all, first } = family(t, p.path), paths = first ? all : [p.path], s = await readOne(q, m, t, p.exhibition, p.item), items = [s.item, (await shownOf(q, m, t, p.exhibition, s)) ?? null]
  // somebody may have written something else there since: that is not the story's, and stays
  const mine = (v: unknown): v is string => typeof v === 'string' && !!v.trim() && !MARK.test(v) && (words === null || p.kind !== 'words' || kin(words, v))
  const stands = items.filter((i) => { const now = i && getAt(i, p.path); if (mine(now)) out.push(now); return now === undefined || now === null || mine(now) })
  for (const c of await q.query<{ path: string; after: Json }>('SELECT path, after FROM sd_changes WHERE museum = $1 AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4 AND at >= $5 ORDER BY id', [m.id, p.type, p.item, p.exhibition, p.at])) if (typeof c.after === 'string' && !MARK.test(c.after) && paths.includes(c.path) && (c.path !== p.path || mine(c.after))) out.push(c.after)
  if (!stands.length) return out
  for (const item of stands) for (const x of paths) if (x !== p.path) { const v = item && getAt(item, x); if (typeof v === 'string' && v.trim() && !MARK.test(v)) out.push(v) }
  const f = await q.query<{ folder: string; stored_name: string }>(`SELECT f.folder, f.stored_name FROM sd_made d JOIN media f ON f.id = d.file AND f.site = d.museum WHERE d.museum = $1 AND d.how = 'voice' AND d.type = $2 AND d.item = $3 AND d.exhibition IS NOT DISTINCT FROM $4 AND (d.at >= $5 OR d.hash IN (SELECT jsonb_array_elements_text($6::jsonb))) AND d.path IN (${all.map((_, i) => `$${i + 7}`).join(', ')})`, [m.id, p.type, p.item, p.exhibition, p.at, json(out.map((x) => createHash('sha256').update(x.trim()).digest('hex'))), ...all])
  out.push(...f.map((x) => filesOf(m.id)?.urlOf(`${x.folder}/${x.stored_name}`) ?? '').filter(Boolean))
  return out
}

/** The consent is taken back. The museum is locked, and the caller cleans what is kept (erase.ts), once for all stories it ends. `by`: whoever noted it, "" for the maker. The words go at once; what stands on the site waits for a person. */
export async function endStory(q: Tx, m: MuseumInfo, id: string, by: string): Promise<EndRow | null> {
  const s = (await q.one<{ invite: string; title: string; text: string }>('SELECT s.invite, i.title, s.text FROM sd_stories s JOIN sd_invites i ON i.id = s.invite WHERE s.museum = $1 AND s.id = $2 FOR UPDATE OF s', [m.id, id]))
    // also out of the bin
    ?? (await q.one<{ invite: string; title: string; text: string }>("SELECT i.id AS invite, i.title, b.holds->0->'rows'->0->>'text' AS text FROM sd_bin b JOIN sd_invites i ON i.id = b.holds->0->'rows'->0->>'invite' WHERE b.museum = $1 AND b.kind = 'story' AND b.item = $2", [m.id, id]))
  if (!s) return null
  const places = await q.query<PlaceRow>("SELECT * FROM sd_story_places WHERE museum = $1 AND story = $2 AND answer = 'yes'", [m.id, id]), texts = [s.text]
  for (const p of places) texts.push(...(await comeFrom(q, m, p, s.text)))
  const row = (await q.one<EndRow>('INSERT INTO sd_story_ends (story, museum, invite, title, by_email, at, prints) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *', [id, m.id, s.invite, s.title, by, nowIso(), json([...new Set(texts.flatMap(printsOf))])]))!
  // what visitors of such a museum read is not only what we keep. Words that only waited, as a draft, were never there
  const shut = config.lookOnly(m.id), stood = shut && places.length > 0 && (places.some((p) => p.kind === 'copy') || !!(await q.one("SELECT 1 FROM sd_story_places p JOIN sd_changes c ON c.museum = p.museum AND c.type = p.type AND c.item = p.item AND c.exhibition IS NOT DISTINCT FROM p.exhibition AND c.path = p.path WHERE p.museum = $1 AND p.story = $2 AND p.answer = 'yes' AND c.state = 'published' AND c.decided_at >= p.at LIMIT 1", [m.id, id])))
  await q.run('DELETE FROM sd_stories WHERE museum = $1 AND id = $2', [m.id, id])
  await q.run("DELETE FROM sd_bin WHERE museum = $1 AND kind = 'story' AND item = $2", [m.id, id])
  await dropWaiting(q, m.id, row)
  await forget(q, m.id, row)
  await settle(q, m)
  if (stood || (shut && (await q.one("SELECT 1 FROM sd_story_places WHERE museum = $1 AND story = $2 AND answer = 'yes' AND cleared_at IS NULL LIMIT 1", [m.id, id])))) await mustConfirm(q, m.id, [id])
  return row
}
/** The task stays, until a person has looked at the site and says that the words are gone. */
export async function mustConfirm(q: Tx, museum: string, stories: string[]) {
  for (const s of new Set(stories)) await q.run('INSERT INTO sd_site_checks (story, museum, since) VALUES ($1, $2, $3) ON CONFLICT (story) DO UPDATE SET since = excluded.since, looked = NULL, confirmed_by = NULL, confirmed_at = NULL', [s, museum, nowIso()])
}
/** Places where nothing of a story stands any more are done with. */
export async function settle(q: Tx, m: MuseumInfo) {
  const gone = await goneOf(q, m.id)
  for (const x of gone?.open ?? []) {
    const t = m.manifest?.types.find((y) => y.id === x.type), at = { type: x.type, exhibition: x.exhibition, id: x.item }
    const s = t && (await readOne(q, m, t, x.exhibition, x.item))
    if (!s || ![s.item, await shownOf(q, m, t, x.exhibition, s)].some((i) => gone!.found(i, at, false).some((f) => f.e.story === x.story))) await q.run('UPDATE sd_story_places SET cleared_at = $2 WHERE id = $1', [x.id, nowIso()])
  }
}
/** Where the museum cannot do without a value: the record with what stood there before the story, and nothing newer. Same as emptied where nothing is known. */
export async function asBefore<T extends Item | null>(q: Q, museum: string, gone: Gone, item: T, r: At): Promise<T> {
  let out = item
  for (const f of gone.found(item, r, false).reverse()) {
    const came = (await q.query<{ after: Json; held: { type: string; id: string; exhibition: string | null; before: Item | null }[] }>("SELECT c.after, b.held FROM sd_changes c JOIN sd_batches b ON b.museum = c.museum AND b.number = c.batch WHERE c.museum = $1 AND c.type = $2 AND c.item = $3 AND c.exhibition IS NOT DISTINCT FROM $4 AND c.path = $5 AND c.state = 'published' ORDER BY c.id", [museum, r.type, r.id, r.exhibition, f.path])).find((c) => typeof c.after === 'string' && (MARK.test(c.after) || gone.of(c.after, true, f.e.story)))
    const old = came?.held.find((h) => h.type === r.type && h.id === r.id && h.exhibition === r.exhibition)?.before, v = old && getAt(old, f.path)
    out = (typeof v === 'string' && v.trim() && !gone.of(v) && !MARK.test(v) ? setAt(out!, f.path, v) : unsetAt(out!, f.path)) as T
  }
  return out
}
/** What waits and has these words in it does not wait any more. */
export async function dropWaiting(q: Tx, museum: string, e: EndRow) {
  const g = new Gone([e], []), rows = await q.query<{ id: number; after: Json }>("SELECT id, after FROM sd_changes WHERE museum = $1 AND state IN ('draft', 'proposed')", [museum]), out: number[] = []
  for (const r of rows) { let hit = false; strings(r.after, '', (_p, t) => { hit ||= !!g.of(t, false) }); if (hit) out.push(r.id) }
  for (const id of out) await q.run("UPDATE sd_changes SET state = 'undone', decided_by = $2, decided_at = $3 WHERE id = $1", [id, e.by_email || 'maker', nowIso()])
}
/** Conversations of the museum's own agent that had these words: they end, and begin anew without them. One over all museums may have read them wherever it was asked. */
async function forget(q: Tx, museum: string, e: EndRow) {
  const g = new Gone([e], [])
  for (const r of await q.query<{ job: string; messages: unknown; talk: unknown; plan: unknown; steps: unknown }>('SELECT r.job, r.messages, r.talk, r.plan, j.steps FROM sd_runs r JOIN sd_jobs j ON j.id = r.job WHERE r.museum = $1 OR j.home IS NOT NULL FOR UPDATE OF r', [museum])) {
    let hit = false
    // the result of a tool is itself JSON in a text
    const look = (v: unknown) => strings(v, '', (_p, t) => { if (hit) return; if (g.of(t, false)) hit = true; else if (/^\s*[[{]/.test(t)) try { look(JSON.parse(t)) } catch { /* only a text */ } })
    for (const v of [r.messages, r.talk, r.plan, r.steps]) if (!hit) look(v)
    if (!hit) continue
    await q.run("UPDATE sd_runs SET messages = '[]', talk = $2, plan = $3, round = round + 1, last_read = 0 WHERE job = $1", [r.job, json(g.hide(r.talk)), json(g.hide(r.plan))])
    await q.run('UPDATE sd_jobs SET steps = $2 WHERE id = $1', [r.job, json(g.hide(r.steps))])
    await q.run('DELETE FROM sd_says WHERE job = $1', [r.job])
    await q.run("UPDATE sd_jobs SET state = 'stopped', steps = steps || $2::jsonb, updated_at = $3 WHERE id = $1 AND state IN ('waiting', 'running', 'paused')", [r.job, json([{ at: nowIso(), text: 'Stopped: a maker took back a story it had read.' }]), nowIso()])
  }
}
/** One more place of a story that is gone: a person says that this came from it. The caller cleans what is kept. */
export async function addPrints(q: Tx, m: MuseumInfo, e: EndRow, p: PlaceRow): Promise<EndRow> {
  const more = (await comeFrom(q, m, p, null)).flatMap(printsOf)
  const prints = [...new Set([...e.prints, ...more])]
  await q.run('UPDATE sd_story_ends SET prints = $2 WHERE story = $1', [e.story, json(prints)])
  return { ...e, prints }
}
