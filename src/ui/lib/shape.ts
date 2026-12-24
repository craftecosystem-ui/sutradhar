/**
 * What a museum made here is made of, changed one step at a time: kinds of record, fields, languages, floors, rooms and stands.
 * Each function gives a whole new description and leaves the old one as it was. The server checks it once more and decides.
 * A museum with a program of its own (`source`) is not changed here: its program would know nothing of it.
 */
import type { ContentType, Control, Field, Group, Language, Manifest, Option, Room, Stand } from '../../shared/manifest'

export const madeHere = (m: Manifest) => !m.source
const no = (text: string): never => {
  throw new Error(text)
}
/** A name for the data out of a label: "Year made" → "yearMade". One already taken gets a number. */
export function nameFor(label: string, taken: readonly string[]): string {
  const w = label.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
  const s = w.map((x, i) => (i ? x[0].toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase())).join('')
  const base = /^[a-z]/.test(s) && !['id', 'constructor', 'prototype'].includes(s) ? s : 'field' + (s === 'id' ? 'Id' : s.replace(/^[^A-Za-z0-9]+/, ''))
  for (let n = 1; ; n++) if (!taken.includes(n === 1 ? base : base + n)) return n === 1 ? base : base + n
}
export const idFor = (name: string, taken: readonly string[]): string => nameFor(name, taken).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
const others = (m: Manifest) => m.languages.filter((l) => l.id !== 'en').map((l) => l.id)
const translated = (path: string, m: Manifest): Pick<Field, 'translations'> => (others(m).length ? { translations: { path: 'i18n.{lang}.' + path, languages: others(m) } } : {})
const TEXTS: readonly Control[] = ['text', 'longtext']
/** Entries of a list have no place for other languages: the path of a translation names one record, not one entry. */
export const canTranslate = (c: Control, path: string) => TEXTS.includes(c) && !path.includes('[]')

export function withType(m: Manifest, o: { name: string; plural: string; many: boolean }): Manifest {
  const name = o.name.trim() || no('Give it a name.')
  const id = idFor(name, m.types.map((t) => t.id))
  const field = (path: string, label: string, control: Control, more: Partial<Field> = {}): Field => ({ path, label, control, group: 'Label', ...more })
  const fields: Field[] = [field('title', 'Title', 'text', { required: true, ...translated('title', m) }), field('description', 'Description', 'longtext', { group: 'Words', ...translated('description', m) }), field('picture', 'Picture', 'file', { group: 'Media', accept: 'image' })]
  if (o.many) fields.push(field('stand', 'Stand', 'stand', { group: 'Place' }))
  const t: ContentType = { id, name, plural: o.plural.trim() || name, many: o.many, of: 'museum', shows: 'at-once', store: { table: 'sd_values', key: id }, titlePath: 'title', picturePath: 'picture', ...(o.many ? { standPath: 'stand' } : {}), fields }
  return { ...m, types: [...m.types, t], stands: o.many ? m.stands.map((s) => ({ ...s, fits: [...s.fits, id] })) : m.stands }
}
const change = (m: Manifest, type: string, f: (t: ContentType) => ContentType): Manifest => ({ ...m, types: m.types.map((t) => (t.id === type ? f(t) : t)) })
export const named = (m: Manifest, type: string, name: string, plural: string): Manifest => change(m, type, (t) => ({ ...t, name: name.trim() || no('Give it a name.'), plural: plural.trim() || name.trim() }))
export function withoutType(m: Manifest, type: string): Manifest {
  const asks = m.types.find((t) => t.id !== type && t.fields.some((f) => f.to === type))
  if (asks) no(`“${asks.name}” has a field that leads to it. Take that field away first.`)
  return { ...m, types: m.types.filter((t) => t.id !== type), stands: m.stands.map((s) => ({ ...s, fits: s.fits.filter((x) => x !== type) })) }
}
export interface FieldForm { label: string; control: Control; group: Group; help: string; required: boolean; staffOnly: boolean; translate: boolean; options: string; accept: NonNullable<Field['accept']>; to: string; min: number | undefined; max: number | undefined; unit: string; inside: string }
export const formOf = (f?: Field): FieldForm => ({ label: f?.label ?? '', control: f?.control ?? 'text', group: f?.group ?? 'Label', help: f?.help ?? '', required: !!f?.required, staffOnly: !!f?.staffOnly, translate: f ? !!f.translations : true, options: (f?.options ?? []).map((o) => o.label).join('\n'), accept: f?.accept ?? 'image', to: f?.to ?? '', min: f?.min, max: f?.max, unit: f?.unit ?? '', inside: '' })
/** A choice keeps the value it had while its words stay the same, so that records which use it do not lose it. */
function optionsOf(text: string, was: readonly Option[]): Option[] {
  const words = [...new Set(text.split('\n').map((x) => x.trim()).filter(Boolean))]
  if (!words.length) no('Write what can be chosen, one on each line.')
  const out: Option[] = []
  for (const label of words) out.push(was.find((o) => o.label === label) ?? { value: idFor(label, [...was, ...out].map((o) => String(o.value))), label })
  return out
}
/** Adds a field, or changes the one at `at`. The name in the data and the kind of a field that exists stay: records are written with them. */
export function withField(m: Manifest, type: string, o: FieldForm, at?: string): Manifest {
  const label = o.label.trim() || no('Give it a name.')
  return change(m, type, (t) => {
    const was = t.fields.find((f) => f.path === at)
    const pre = o.inside ? o.inside + '[].' : ''
    const path = was?.path ?? pre + nameFor(label, t.fields.filter((f) => f.path.startsWith(pre)).map((f) => f.path.slice(pre.length)).filter((p) => !p.includes('[')))
    const c = was?.control ?? o.control
    const number = c === 'number' || c === 'slider'
    if (c === 'slider' && (o.min === undefined || o.max === undefined)) no('A slider needs the least and the most.')
    if (number && o.min !== undefined && o.max !== undefined && o.min >= o.max) no('The most has to be more than the least.')
    if (c === 'item' && !o.to) no('Choose what it leads to.')
    const { label: _l, help: _h, required: _r, staffOnly: _s, translations: _t, options: _o, accept: _a, to: _to, min: _i, max: _x, unit: _u, ...rest } = was ?? ({ path, control: c } as Field)
    const f: Field = {
      ...rest, path, control: c, label, group: o.group,
      ...(o.help.trim() ? { help: o.help.trim() } : {}), ...(o.required ? { required: true } : {}), ...(o.staffOnly ? { staffOnly: true } : {}),
      ...(o.translate && canTranslate(c, path) ? translated(path, m) : {}),
      ...(c === 'choice' ? { options: optionsOf(o.options, was?.options ?? []) } : {}), ...(c === 'file' ? { accept: o.accept } : {}), ...(c === 'item' ? { to: o.to } : {}),
      ...(number && o.min !== undefined ? { min: o.min } : {}), ...(number && o.max !== undefined ? { max: o.max } : {}), ...(number && o.unit.trim() ? { unit: o.unit.trim() } : {}),
    }
    return { ...t, fields: was ? t.fields.map((x) => (x === was ? f : x)) : [...t.fields, f] }
  })
}
export const withoutField = (m: Manifest, type: string, path: string): Manifest =>
  change(m, type, (t) => {
    if (path === t.titlePath) no('Every record is called by this field. It has to stay.')
    const by = t.fields.find((f) => f.when?.path === path)
    if (by) no(`“${by.label}” depends on it. Take that field away first.`)
    const { picturePath, roomPath, standPath, ...rest } = t
    const keep = (k: 'picturePath' | 'roomPath' | 'standPath', v: string | undefined) => (v && v !== path ? { [k]: v } : {})
    return { ...rest, ...keep('picturePath', picturePath), ...keep('roomPath', roomPath), ...keep('standPath', standPath), fields: t.fields.filter((f) => f.path !== path && !f.path.startsWith(path + '[]')) }
  })
export const moved = (m: Manifest, type: string, path: string, by: -1 | 1): Manifest =>
  change(m, type, (t) => {
    const i = t.fields.findIndex((f) => f.path === path)
    const k = i + by
    if (i < 0 || k < 0 || k >= t.fields.length) return t
    return { ...t, fields: t.fields.map((f, n) => (n === i ? t.fields[k] : n === k ? t.fields[i] : f)) }
  })

const both = (m: Manifest, languages: Language[]): Manifest => {
  const next = { ...m, languages }
  // a field that was written in other languages is written in all of them; one kept to English stays so
  return { ...next, types: m.types.map((t) => ({ ...t, fields: t.fields.map((f) => { const { translations, ...rest } = f; const was = !!translations || (!others(m).length && canTranslate(f.control, f.path)); return was ? { ...rest, ...translated(f.path, next) } : f }) })) }
}
export const withLanguage = (m: Manifest, l: Omit<Language, 'shown'>): Manifest => {
  const en: Language = { id: 'en', name: 'English', native: 'English', dir: 'ltr', shown: true }
  const have = m.languages.length ? m.languages : [en]
  return have.some((x) => x.id === l.id) ? { ...m, languages: have } : both(m, [...have, { ...l, shown: true }])
}
export const withShown = (m: Manifest, id: string, shown: boolean): Manifest => ({ ...m, languages: m.languages.map((l) => (l.id === id ? { ...l, shown } : l)) })

export interface RoomForm { name: string; line: string; level: string; x: number; z: number; width: number; depth: number; height: number | undefined; outdoors: boolean }
export const roomForm = (m: Manifest, r?: Room): RoomForm => {
  const p = r?.outline.flat() ?? []
  const x = p.map((q) => q[0]), z = p.map((q) => q[1])
  if (r) return { name: r.name, line: r.line ?? '', level: r.level, x: Math.min(...x), z: Math.min(...z), width: Math.max(...x) - Math.min(...x), depth: Math.max(...z) - Math.min(...z), height: r.height, outdoors: !!r.outdoors }
  // beside what is there already, so that a new room does not lie on another
  const right = Math.max(0, ...m.rooms.flatMap((q) => q.outline.flat().map((o) => o[0])))
  return { name: '', line: '', level: m.levels[0]?.id ?? '', x: m.rooms.length ? right + 1 : 0, z: 0, width: 8, depth: 6, height: 4, outdoors: false }
}
/** Four corners: other shapes stay as they are and are moved and stretched as a whole. */
export const isBox = (r: Room) => r.outline.length === 1 && r.outline[0].length === 4
export function withRoom(m: Manifest, o: RoomForm, id?: string): Manifest {
  const name = o.name.trim() || no('Give it a name.')
  if (!(o.width > 0 && o.depth > 0)) no('A room needs a width and a depth.')
  const levels = m.levels.length ? m.levels : [{ id: 'ground', name: 'Ground floor', y: 0 }]
  const level = levels.find((l) => l.id === o.level) ?? levels[0]
  const was = m.rooms.find((r) => r.id === id)
  const f = roomForm(m, was)
  const place = (p: readonly number[]): [number, number] => [o.x + ((p[0] - f.x) / (f.width || 1)) * o.width, o.z + ((p[1] - f.z) / (f.depth || 1)) * o.depth]
  const round = ([a, b]: [number, number]): [number, number] => [Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000]
  const outline = was ? was.outline.map((ring) => ring.map((p) => round(place(p)))) : [[[o.x, o.z], [o.x + o.width, o.z], [o.x + o.width, o.z + o.depth], [o.x, o.z + o.depth]].map((p) => round(p as [number, number]))]
  const { height: _h, outdoors: _o, line: _l, ...rest } = was ?? ({} as Room)
  const r: Room = { ...rest, id: was?.id ?? idFor(name, m.rooms.map((x) => x.id)), name, level: level.id, floor: was && was.level === level.id ? was.floor : level.y, outline, ...(o.line.trim() ? { line: o.line.trim() } : {}), ...(o.outdoors ? { outdoors: true } : o.height ? { height: o.height } : {}) }
  // what stands in the room goes with it
  const stands = was ? m.stands.map((s) => { if (s.room !== was.id) return s; const [x, z] = round(place([s.at[0], s.at[2]])); return { ...s, at: [x, r.floor + (s.at[1] - was.floor), z] as Stand['at'] } }) : m.stands
  return { ...m, levels, rooms: was ? m.rooms.map((x) => (x === was ? r : x)) : [...m.rooms, r], stands }
}
export function withoutRoom(m: Manifest, id: string): Manifest {
  if (m.stands.some((s) => s.room === id)) no('There are stands in it. Take them away first.')
  return { ...m, rooms: m.rooms.filter((r) => r.id !== id), doors: m.doors.filter((d) => !d.between.includes(id)) }
}
export interface StandForm { name: string; room: string; kind: string; x: number; z: number; up: number; yaw: number }
export const standForm = (m: Manifest, room: string, s?: Stand): StandForm => {
  const r = roomForm(m, m.rooms.find((x) => x.id === room))
  const floor = m.rooms.find((x) => x.id === (s?.room ?? room))?.floor ?? 0
  return s ? { name: s.name ?? '', room: s.room, kind: s.kind, x: s.at[0], z: s.at[2], up: s.at[1] - floor, yaw: s.yaw } : { name: '', room, kind: m.standKinds[0]?.id ?? 'plinth', x: r.x + r.width / 2, z: r.z + r.depth / 2, up: 0, yaw: 0 }
}
export const KINDS = [{ id: 'plinth', name: 'Plinth' }, { id: 'floor', name: 'On the floor' }, { id: 'wall', name: 'On a wall' }, { id: 'case', name: 'Glass case' }]
export function withStand(m: Manifest, o: StandForm, id?: string): Manifest {
  const r = m.rooms.find((x) => x.id === o.room) ?? no('Choose a room.')
  const f = roomForm(m, r)
  if (o.x < f.x || o.x > f.x + f.width || o.z < f.z || o.z > f.z + f.depth) no(`This place is not in ${r.name}. Across goes from ${f.x} to ${f.x + f.width}, along from ${f.z} to ${f.z + f.depth}.`)
  const was = m.stands.find((s) => s.id === id)
  const name = o.name.trim()
  const { name: _n, ...rest } = was ?? ({ fits: m.types.filter((t) => t.standPath).map((t) => t.id) } as unknown as Stand)
  const s: Stand = { ...rest, id: was?.id ?? idFor(name || `${r.id} ${m.stands.filter((x) => x.room === r.id).length + 1}`, m.stands.map((x) => x.id)), room: r.id, kind: o.kind, at: [o.x, r.floor + o.up, o.z], yaw: ((o.yaw % 360) + 360) % 360, ...(name ? { name } : {}) }
  const kind = KINDS.find((k) => k.id === o.kind)
  return { ...m, standKinds: kind && !m.standKinds.some((k) => k.id === kind.id) ? [...m.standKinds, kind] : m.standKinds, stands: was ? m.stands.map((x) => (x === was ? s : x)) : [...m.stands, s] }
}
export const withoutStand = (m: Manifest, id: string): Manifest => ({ ...m, stands: m.stands.filter((s) => s.id !== id) })
export const withLevel = (m: Manifest, name: string, y: number): Manifest => ({ ...m, levels: [...m.levels, { id: idFor(name.trim() || no('Give it a name.'), m.levels.map((l) => l.id)), name: name.trim(), y }] })

/** The languages of India's constitution and English, for a museum that has none yet. */
export const TONGUES: Omit<Language, 'shown'>[] = (
  [
    ['as', 'Assamese', 'অসমীয়া'], ['bn', 'Bengali', 'বাংলা'], ['brx', 'Bodo', 'बर’'], ['doi', 'Dogri', 'डोगरी'], ['gu', 'Gujarati', 'ગુજરાતી'], ['hi', 'Hindi', 'हिन्दी'], ['kn', 'Kannada', 'ಕನ್ನಡ'], ['ks', 'Kashmiri', 'کٲشُر', 'rtl'], ['kok', 'Konkani', 'कोंकणी'], ['mai', 'Maithili', 'मैथिली'], ['ml', 'Malayalam', 'മലയാളം'],
    ['mni', 'Manipuri', 'ꯃꯩꯇꯩꯂꯣꯟ'], ['mr', 'Marathi', 'मराठी'], ['ne', 'Nepali', 'नेपाली'], ['or', 'Odia', 'ଓଡ଼ିଆ'], ['pa', 'Punjabi', 'ਪੰਜਾਬੀ'], ['sa', 'Sanskrit', 'संस्कृतम्'], ['sat', 'Santali', 'ᱥᱟᱱᱛᱟᱲᱤ'], ['sd', 'Sindhi', 'سنڌي', 'rtl'], ['ta', 'Tamil', 'தமிழ்'], ['te', 'Telugu', 'తెలుగు'], ['ur', 'Urdu', 'اردو', 'rtl'],
  ] as [string, string, string, 'rtl'?][]
).map(([id, name, native, dir]) => ({ id, name, native, dir: dir ?? 'ltr' }))

/** The part of a museum's description that is its plan; a file of it can be taken out, changed and brought back. */
export const planIn = (m: Manifest) => ({ levels: m.levels, rooms: m.rooms, doors: m.doors, standKinds: m.standKinds, stands: m.stands })
/** The server looks at every value; here only what a person can get wrong with the file itself. */
export function withPlan(m: Manifest, text: string): Manifest {
  let v: unknown
  try {
    v = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    no('This file is not JSON. Take out the plan first and change that file.')
  }
  const o = (typeof v === 'object' && v !== null && !Array.isArray(v) ? v : no('This file is no plan.')) as Record<string, unknown>
  const list = <K extends keyof ReturnType<typeof planIn>>(k: K): Manifest[K] => (o[k] === undefined ? ([] as unknown as Manifest[K]) : Array.isArray(o[k]) ? (o[k] as Manifest[K]) : no(`“${k}” in this file is no list.`))
  const rooms = list('rooms')
  if (!rooms.length || !list('levels').length) no('A plan needs at least one level and one room.')
  return { ...m, levels: list('levels'), rooms, doors: list('doors'), standKinds: o.standKinds === undefined ? m.standKinds : list('standKinds'), stands: list('stands') }
}
