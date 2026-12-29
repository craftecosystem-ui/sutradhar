/** What every agent and every translation of a museum is told: its manner of writing, and its words that stay or are always said the same way. */
import 'server-only'
import type { House, HouseText, Term } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Q } from '../db'
import { bad, clash } from '../errors'
import { actorOf, log } from './log'
import type { MuseumInfo } from './registry'

interface Row { json: { style: string; glossary: Term[] }; updated_by: string | null; updated_at: string }
export async function houseOf(q: Q, museum: string): Promise<House> {
  const r = await q.one<Row>("SELECT json, updated_by, updated_at FROM sd_values WHERE museum = $1 AND scope = 'house' AND key = 'words'", [museum])
  return r ? { ...r.json, base: r.updated_at, by: r.updated_by, at: r.updated_at } : { style: '', glossary: [], base: 'none', by: null, at: null }
}
const text = (v: unknown, field: string, most: number) => (v === undefined || v === null ? '' : typeof v === 'string' && v.length <= most ? v.trim() : bad(`A text of at most ${most} letters.`, field))
function readTerms(m: MuseumInfo, v: unknown): Term[] {
  if (!Array.isArray(v) || v.length > 500) return bad('At most 500 words.', 'glossary')
  const langs = new Map((m.manifest?.languages ?? []).map((l) => [l.id, l.name])), seen = new Set<string>()
  return v.map((x: Record<string, unknown> | null, i) => {
    const at = `glossary[${i}]`, word = text(x?.word, `${at}.word`, 100) || bad('Which word?', `${at}.word`), given = x?.in ?? {}, never = x?.never === true
    if (seen.has(word.toLowerCase())) return bad(`“${word}” stands there twice.`, `${at}.word`)
    seen.add(word.toLowerCase())
    if (typeof given !== 'object' || Array.isArray(given)) return bad('Send { language: word }.', `${at}.in`)
    const said = Object.entries(given as Record<string, unknown>).flatMap(([l, w]) => (langs.has(l) ? (text(w, `${at}.in.${l}`, 100) ? [[l, text(w, `${at}.in.${l}`, 100)]] : []) : bad(`${m.name} has no language “${l.slice(0, 20)}”.`, `${at}.in`)))
    if (never && said.length) return bad(`“${word}” stays as it is in every language, or has a word in some: not both.`, at)
    return { word, about: text(x?.about, `${at}.about`, 300), never, in: Object.fromEntries(said) as Record<string, string> }
  })
}
export const readHouse = (m: MuseumInfo, b: Record<string, unknown>): HouseText => ({ style: text(b.style, 'style', 5000), glossary: readTerms(m, b.glossary ?? []) })
async function put(c: Call): Promise<House> {
  const b = await c.json(), m = c.museum.id, { style, glossary } = readHouse(c.museum, b)
  await c.db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2707, m])
    const was = await houseOf(q, m)
    if (b.base !== was.base) return clash(was.by ? `${was.by} changed this meanwhile. Load it again.` : 'This was changed meanwhile. Load it again.')
    await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'house', 'words', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [m, json({ style, glossary }), c.who.person.email, nowIso()])
    await log(q, m, actorOf(c.who, m), 'house', `Changed how this museum writes: ${glossary.length} ${glossary.length === 1 ? 'word' : 'words'} in the glossary`)
  })
  return houseOf(c.db, m)
}

const plain = (s: string) => s.normalize('NFC').toLowerCase(), LETTER = /[\p{L}\p{N}]/u
/** As a word of its own: “clay” is not in “claymation”. */
export function holds(text: string, word: string): boolean {
  const t = plain(text), w = plain(word)
  for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1)) if (!LETTER.test(t[i - 1] ?? '') && !/[\p{L}\p{N}\p{M}]/u.test(t[i + w.length] ?? '')) return true
  return false
}
/** The words of the glossary that stand in a text and are settled for this language, with what they shall be. */
export const termsIn = (h: Pick<House, 'glossary'>, text: string, lang: string) => h.glossary.flatMap((t) => { const to = t.never ? t.word : t.in[lang]; return to && holds(text, t.word) ? [{ word: t.word, to, about: t.about }] : [] })
/** For an agent, in words; empty: the museum has said nothing. */
export const houseWords = (h: House): string => [
  h.style ? `How this museum writes:\n${h.style}` : '',
  h.glossary.length ? `Its words:\n${h.glossary.map((t) => `- ${t.word}${t.about ? ` (${t.about})` : ''}${t.never ? ': stays as it is in every language' : Object.keys(t.in).length ? `: ${Object.entries(t.in).map(([l, w]) => `${l} “${w}”`).join(', ')}` : ''}`).join('\n')}` : '',
].filter(Boolean).join('\n\n')

export const houseRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/house', for: 'read', agents: 'read', writes: null, run: (c) => houseOf(c.db, c.museum.id) },
  { method: 'PUT', path: '/museums/:m/house', for: 'words', agents: 'never', writes: 'values', run: put },
]
