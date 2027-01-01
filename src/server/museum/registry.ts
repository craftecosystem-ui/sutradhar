/**
 * The museums: those with a folder in museums/ (made from their repository) and those made here (`sd_museums.manifest`).
 * A museum's id is its `site` in the shared tables.
 */
import 'server-only'
import { BASE } from '@/shared/base'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { Manifest, type Gate, type Item } from '@/shared/manifest'
import type { MuseumState } from '@/shared/types'
import { config } from '../config'
import type { Q } from '../db'
import { notFound } from '../errors'
import { usual } from '@/shared/order'
import { plainGate } from './plain'

export interface MuseumInfo {
  id: string
  name: string
  craft: string
  state: MuseumState
  address: string | null
  picture: string | null
  /** The day it opened to visitors, "2026-12-29"; null: it has not, or nobody has said when. */
  opened: string | null
  /** When work on it began: its repository's first day, or when it was made here. */
  made: string | null
  /** Its place in the owners' own order; null: it was given none. */
  place: number | null
  /** null: nothing can be edited yet; `why` says the reason. */
  manifest: Manifest | null
  why: string | null
  /** Where the manifest is. */
  from: 'file' | 'here' | null
}
/** `own`: there is a row of it in sd_museums. What it opened on and its place stand beside, so that they never freeze the rest of its card. */
interface Row { own: string | null; name: string | null; craft: string | null; state: MuseumState | null; address: string | null; picture: string | null; manifest: unknown; created_at: string | null; opened: string | null; place: number | null }
const ROW = "m.id AS own, m.name, m.craft, m.state, m.address, m.picture, m.manifest, m.created_at, to_char(o.opened, 'YYYY-MM-DD') AS opened, o.place"

/** The museums that exist whether or not their manifest is here yet. */
/**
 * `opened`: the first release to its public address that succeeded, as GitHub lists the deployments of its repository;
 * `made`: the day of the first commit there. `sd_museums.sort` is no order any more: it held copies of an old one.
 */
export const KNOWN: Record<string, Pick<MuseumInfo, 'name' | 'craft' | 'state'> & { opened: string; made: string }> = {
  metal: { name: 'The Great Bell', craft: 'Metal', state: 'live', opened: '2026-12-29', made: '2026-12-24' },
  stone: { name: 'The Carved Mountain', craft: 'Stone', state: 'live', opened: '2026-12-23', made: '2026-12-23' },
  clay: { name: 'Clay Traditions', craft: 'Clay', state: 'live', opened: '2026-11-01', made: '2026-10-31' },
  'hand-block': { name: 'Hand Block Printing', craft: 'Textiles', state: 'live', opened: '2026-09-23', made: '2026-09-23' },
}
export const MUSEUM_ID = /^[a-z0-9][a-z0-9-]{0,59}$/

let folder: string | undefined
/** Tests point at their own. */
export const setMuseums = (dir: string | undefined) => { folder = dir; files.clear(); gates.clear() }
/** A file of a museum’s folder, there or not. */
export const fileOf = (id: string, name: string) => path.join(home(), id, name)
const home = () => folder ?? path.join(/* turbopackIgnore: true */ process.cwd(), 'museums')

const files = new Map<string, { at: number; manifest: Manifest | null; why: string | null }>()
function fromFile(id: string): { manifest: Manifest | null; why: string | null } | null {
  const file = path.join(home(), id, 'manifest.json')
  const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs
  if (at === undefined) return null
  const have = files.get(id)
  if (have && (have.at === at || config.production)) return have
  let raw: unknown
  // one that is broken closes that museum's editing, not every museum's
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { const broken = { at, manifest: null, why: `museums/${id}/manifest.json is not JSON: ${(e as Error).message.slice(0, 120)}` }; files.set(id, broken); return broken }
  const read = Manifest.safeParse(raw)
  const why = read.success ? (read.data.id === id ? null : `museums/${id}/manifest.json is of “${read.data.id}”.`) : `museums/${id}/manifest.json cannot be read: ${read.error.issues[0]?.path.join('.')} ${read.error.issues[0]?.message}`
  const now = { at, manifest: why ? null : read.data!, why }
  files.set(id, now)
  return now
}

function put(id: string, row?: Row): MuseumInfo {
  const f = fromFile(id), k = KNOWN[id], own = row?.manifest ? Manifest.safeParse(row.manifest) : null
  const m = f ? f.manifest : own?.success ? { ...own.data, name: row!.name!, craft: row!.craft! } : null
  return {
    id, name: row?.name ?? m?.name ?? k?.name ?? id, craft: row?.craft || m?.craft || k?.craft || '', state: row?.state ?? m?.state ?? k?.state ?? 'draft',
    address: row?.address ?? m?.address ?? null, picture: row?.picture ?? (k ? `${BASE}/museums/${id}.jpg` : null),
    opened: row?.opened ?? k?.opened ?? null, made: k?.made ?? (own ? row!.created_at : null), place: row?.place ?? null,
    manifest: m, from: m ? (f ? 'file' : 'here') : null,
    why: m ? null : f?.why ?? (own && !own.success ? 'Its description cannot be read.' : 'Its description has not been made yet, so nothing can be edited here.'),
  }
}

/** All of them, the one that opened last first. */
export async function museums(q: Q): Promise<MuseumInfo[]> {
  const rows = new Map((await q.query<Row & { id: string }>(`SELECT coalesce(m.id, o.museum) AS id, ${ROW} FROM sd_museums m FULL JOIN sd_openings o ON o.museum = m.id`)).map((r) => [r.id, r]))
  let dirs: string[] = []
  try { dirs = fs.readdirSync(home(), { withFileTypes: true }).filter((d) => d.isDirectory() && MUSEUM_ID.test(d.name)).map((d) => d.name) } catch { /* no folder: only what is made here */ }
  return [...new Set([...Object.keys(KNOWN), ...dirs, ...rows.keys()])].map((id) => put(id, rows.get(id))).sort(usual)
}
export async function findMuseum(q: Q, id: string): Promise<MuseumInfo> {
  if (!MUSEUM_ID.test(id)) return notFound('There is no such museum.')
  const row = await q.one<Row>(`SELECT ${ROW} FROM (SELECT $1::text AS id) x LEFT JOIN sd_museums m ON m.id = x.id LEFT JOIN sd_openings o ON o.museum = x.id`, [id])
  return row?.own || KNOWN[id] || fromFile(id) ? put(id, row) : notFound('There is no such museum.')
}

const brought = new Map<string, { at: number; all: Record<string, Item[]> }>()
/** The records the museum's own build brings (content.json), by type; null: not made. Read once and shared: nobody changes them in place. */
export function ownRecords(m: Pick<MuseumInfo, 'id'>): Record<string, Item[]> | null {
  try {
    const file = path.join(home(), m.id, 'content.json'), at = fs.statSync(file).mtimeMs, had = brought.get(file)
    if (had?.at === at) return had.all
    const all = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, Item[]>
    brought.set(file, { at, all })
    return all
  } catch { return null }
}

export const gateUrl = (id: string) => pathToFileURL(path.join(home(), id, 'gate.mjs')).href
const gates = new Map<string, Promise<Gate>>()
const told = new Map<string, { at: number; all: Record<string, Record<string, string>> }>()
const asides = new Map<string, { at: number; all: unknown }>()
function fileAs<A, B>(id: string, name: string, as: (all: A) => B): B | null {
  const file = path.join(home(), id, name), at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs, had = asides.get(file)
  if (at === undefined) return null
  if (had?.at === at) return had.all as B
  const all = as(JSON.parse(fs.readFileSync(file, 'utf8')) as A)
  asides.set(file, { at, all })
  return all
}
/** Sentences the museum says no more (old.json); null: it has no such list. */
export const oldWords = (m: Pick<MuseumInfo, 'id'>) => fileAs(m.id, 'old.json', (all: string[]): ReadonlySet<string> => new Set(all))
export interface OldPlace { surface: string; at: number }
/** Where the museum once hung a thing and does no more, by its id (old-places.json); null: it has moved nothing. */
export const oldPlaces = (m: Pick<MuseumInfo, 'id'>) => fileAs(m.id, 'old-places.json', (all: Record<string, OldPlace>) => all)
/** What the museum puts up itself where no row has it, by type (puts-up.json); null: it shows its rows and nothing else. */
export const putsUp = (m: Pick<MuseumInfo, 'id'>) => fileAs(m.id, 'puts-up.json', (all: Record<string, string[]>) => all)

/** What the museum tells about a room by itself, by language (told.json, where a museum reads it aloud); null: it is not known here. */
export function toldAt(m: Pick<MuseumInfo, 'id'>, room: string, lang: string): string | null {
  const file = path.join(home(), m.id, 'told.json'), at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs
  if (at === undefined) return null
  let have = told.get(file)
  if (have?.at !== at) told.set(file, (have = { at, all: JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, Record<string, string>> }))
  return have.all[room]?.[lang] ?? null
}

/** The museum's own checks; for one made here, those its description gives. A museum with a folder but no gate cannot be written: nothing here guesses its rules. */
export function gateOf(m: MuseumInfo): Promise<Gate> | null {
  if (m.from === 'here') return Promise.resolve(plainGate(m.manifest!))
  if (m.from !== 'file') return null
  let g = gates.get(m.id)
  if (!g) {
    const url = gateUrl(m.id)
    g = (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ url) as Promise<Partial<Gate> & { gate?: Gate; default?: Gate }>).then((x) => {
      const gate = x.gate ?? x.default ?? (x as Gate)
      if (!gate?.normalise || !gate.check) throw new Error(`museums/${m.id}/gate.mjs has no gate`)
      if (gate.about.museum !== m.id) throw new Error(`museums/${m.id}/gate.mjs is of “${gate.about.museum}”`)
      return gate
    })
    g.catch(() => gates.delete(m.id))
    gates.set(m.id, g)
  }
  return g
}

/** Said before anybody tries, and to whoever tries; null: open. */
export function lookOnly(m: Pick<MuseumInfo, 'id' | 'name'>): string | null {
  const why = config.lookOnly(m.id)
  return why && `${m.name} can be looked at and drafted in. Nothing goes to its visitors from here ${why === 'named' ? 'until the museum’s next release' : 'yet: publishing has not been opened for it'}.`
}
