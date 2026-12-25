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
import { plainGate } from './plain'

export interface MuseumInfo {
  id: string
  name: string
  craft: string
  state: MuseumState
  address: string | null
  picture: string | null
  sort: number
  /** null: nothing can be edited yet; `why` says the reason. */
  manifest: Manifest | null
  why: string | null
  /** Where the manifest is. */
  from: 'file' | 'here' | null
}
interface Row { id: string; name: string; craft: string; state: MuseumState; address: string | null; picture: string | null; manifest: unknown; sort: number }

/** The museums that exist whether or not their manifest is here yet. */
export const KNOWN: Record<string, Pick<MuseumInfo, 'name' | 'craft' | 'state' | 'sort'>> = {
  stone: { name: 'The Carved Mountain', craft: 'Stone', state: 'live', sort: 0 },
  clay: { name: 'Clay Traditions', craft: 'Clay', state: 'live', sort: 1 },
  'hand-block': { name: 'Hand Block Printing', craft: 'Textiles', state: 'live', sort: 2 },
  metal: { name: 'The Great Bell', craft: 'Metal', state: 'building', sort: 3 },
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
  const m = f ? f.manifest : own?.success ? { ...own.data, name: row!.name, craft: row!.craft } : null
  return {
    id, name: row?.name ?? m?.name ?? k?.name ?? id, craft: row?.craft || m?.craft || k?.craft || '', state: row?.state ?? m?.state ?? k?.state ?? 'draft',
    address: row?.address ?? m?.address ?? null, picture: row?.picture ?? (k ? `${BASE}/museums/${id}.jpg` : null), sort: row?.sort ?? k?.sort ?? 100,
    manifest: m, from: m ? (f ? 'file' : 'here') : null,
    why: m ? null : f?.why ?? (own && !own.success ? 'Its description cannot be read.' : 'Its description has not been made yet, so nothing can be edited here.'),
  }
}

export async function museums(q: Q): Promise<MuseumInfo[]> {
  const rows = new Map((await q.query<Row>('SELECT id, name, craft, state, address, picture, manifest, sort FROM sd_museums')).map((r) => [r.id, r]))
  let dirs: string[] = []
  try { dirs = fs.readdirSync(home(), { withFileTypes: true }).filter((d) => d.isDirectory() && MUSEUM_ID.test(d.name)).map((d) => d.name) } catch { /* no folder: only what is made here */ }
  return [...new Set([...Object.keys(KNOWN), ...dirs, ...rows.keys()])].map((id) => put(id, rows.get(id))).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
}
export async function findMuseum(q: Q, id: string): Promise<MuseumInfo> {
  if (!MUSEUM_ID.test(id)) return notFound('There is no such museum.')
  const row = await q.one<Row>('SELECT id, name, craft, state, address, picture, manifest, sort FROM sd_museums WHERE id = $1', [id])
  return row || KNOWN[id] || fromFile(id) ? put(id, row) : notFound('There is no such museum.')
}

/** The records the museum's own build brings (content.json), by type; null: not made. */
export function ownRecords(m: Pick<MuseumInfo, 'id'>): Record<string, Item[]> | null {
  try { return JSON.parse(fs.readFileSync(path.join(home(), m.id, 'content.json'), 'utf8')) as Record<string, Item[]> } catch { return null }
}

export const gateUrl = (id: string) => pathToFileURL(path.join(home(), id, 'gate.mjs')).href
const gates = new Map<string, Promise<Gate>>()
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
