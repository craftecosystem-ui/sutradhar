/**
 * What a program may put beside a conversation by its address (resources), the tasks a curator may begin with a name (prompts),
 * and the names offered while somebody types. All of it is read through the tools, so it has their rights and no others.
 */
import 'server-only'
import { Protocol } from './caller'
import type { Args, Content } from './tool'

/** Asks a tool as the program itself would. null: refused. */
export type Read = (tool: string, args: Args) => Promise<{ value: Record<string, unknown>; content: Content[] } | null>
interface Template { uriTemplate: string; name: string; title: string; description: string; tool: string }
const AT = 'sutradhar://museum/{museum}', JSON_TYPE = 'application/json'
export const TEMPLATES: Template[] = [
  { uriTemplate: AT, name: 'museum', title: 'A museum', description: 'Its exhibitions, rooms, kinds of record, languages and settings.', tool: 'describe_museum' },
  { uriTemplate: `${AT}/type/{type}`, name: 'type', title: 'A kind of record', description: 'Every field of it, from the museum’s own description (its manifest).', tool: 'describe_museum' },
  { uriTemplate: `${AT}/room/{room}`, name: 'room', title: 'A room', description: 'Its plan, its stands and what stands on each.', tool: 'room_plan' },
  { uriTemplate: `${AT}/record/{type}/{id}`, name: 'record', title: 'A record', description: 'As published, with the drafts in it. In a museum with several exhibitions: ?exhibition= at the end for another than the usual one.', tool: 'read_record' },
  { uriTemplate: `${AT}/file/{id}`, name: 'file', title: 'A file of the library', description: 'What is known of it, and the picture itself where it is one.', tool: 'read_file' },
  { uriTemplate: `${AT}/change/{id}`, name: 'change', title: 'A change', description: 'A proposal or a draft, before and after, and what became of it.', tool: 'read_change' },
  { uriTemplate: `${AT}/house`, name: 'house', title: 'How a museum writes', description: 'Its manner of writing and its glossary, as a person has set them.', tool: 'house_style' },
]
const ROOT = 'sutradhar://museums', missing = (uri: string) => new Protocol(-32602, 'Resource not found', { uri })

/** Which tool gives what lies at an address, and with which arguments. */
export function whereIs(uri: string): { tool: string; args: Args } | null {
  if (uri === ROOT) return { tool: 'list_museums', args: {} }
  if (uri.length > 600) return null
  const [path, more, ...rest] = uri.split('?'), parts = path.split('/')
  if (rest.length) return null
  for (const t of TEMPLATES) {
    const want = t.uriTemplate.split('/'), args: Args = {}
    if (want.length !== parts.length) continue
    try { if (!want.every((w, i) => { const k = /^\{(\w+)\}$/.exec(w)?.[1]; if (!k) return w === parts[i]; const v = decodeURIComponent(parts[i]); args[k] = v; return v !== '' })) continue } catch { return null }
    if (t.name === 'change') { if (!/^\d{1,15}$/.test(String(args.id))) return null; args.id = Number(args.id) }
    if (more !== undefined) { const ex = /^exhibition=([^&]+)$/.exec(more)?.[1]; if (t.name !== 'record' || !ex) return null; try { args.exhibition = decodeURIComponent(ex) } catch { return null } }
    return { tool: t.tool, args }
  }
  return null
}
export async function listThings(read: Read) {
  const all = ((await read('list_museums', {}))?.value.items ?? []) as { id: string; name: string; craft: string; ready: boolean }[]
  return [{ uri: ROOT, name: 'museums', title: 'Museums', description: 'The museums this person may see.', mimeType: JSON_TYPE }, ...all.filter((m) => m.ready).map((m) => ({ uri: `sutradhar://museum/${encodeURIComponent(m.id)}`, name: m.id, title: m.name, description: 'Its exhibitions, rooms, kinds of record, languages and settings.', mimeType: JSON_TYPE }))]
}
export const listTemplates = () => TEMPLATES.map(({ tool: _t, ...t }) => ({ ...t, ...(t.name === 'file' ? {} : { mimeType: JSON_TYPE }) }))
export async function readThing(read: Read, uri: string) {
  const w = whereIs(uri), r = w && (await read(w.tool, w.args))
  if (!r) throw missing(uri)
  return [{ uri, mimeType: JSON_TYPE, text: JSON.stringify(r.value) }, ...r.content.flatMap((c) => (c.type === 'image' ? [{ uri, mimeType: c.mimeType, blob: c.data }] : []))]
}

/* ------------------------------------------------------------------ a curator's tasks */
interface Prompt { name: string; title: string; description: string; arguments: { name: string; description: string; required?: true }[]; text(a: Record<string, string>): string }
const MUSEUM = { name: 'museum', description: 'Which museum.', required: true } as const, ROOM = { name: 'room', description: 'Which room.' }
const LAST = 'At the end say in a few sentences what you proposed, what you were not sure of, and what only a person can do now. Nothing you do reaches visitors before a person has taken and published it.'
export const PROMPTS: Prompt[] = [
  { name: 'translate_room', title: 'Translate a room', description: 'Proposes the missing words of one room in one language.', arguments: [MUSEUM, { ...ROOM, required: true }, { name: 'lang', description: 'Which language.', required: true }],
    text: (a) => `Translate what is missing in the room “${a.room}” of the museum “${a.museum}” into the language “${a.lang}”.\n\n1. Look with translations (museum, lang, room) at which texts are missing and at which path each belongs.\n2. Read each record with read_record, so that you know what the words are about, and look at how the same words were translated elsewhere in this museum.\n3. Translate from the English for visitors who stand before the work: natural, exact, no added facts. Names of makers and places, and words of the craft that have no equal, stay as they are and are written in the script of the language.\n4. Try all of them with propose_changes and dryRun, mend what is refused, then propose them together with a “why”.\n5. Do not touch translations that exist. When one seems wrong, say so.\n\n${LAST}` },
  { name: 'prepare_exhibition', title: 'Prepare an exhibition', description: 'Looks at what a room or a museum still needs before it can be shown, and proposes what can be proposed.', arguments: [MUSEUM, { name: 'about', description: 'What the exhibition is about.' }, ROOM],
    text: (a) => `Help to prepare an exhibition in the museum “${a.museum}”${a.room ? `, in the room “${a.room}”` : ''}${a.about ? `. It is about: ${a.about}` : ''}.\n\n1. Read describe_museum, and room_plan for ${a.room ? 'the room' : 'each room that matters'}: which stands are free and which kinds of record fit there.\n2. Find with find_records the works that belong to it, and those without a description, a maker, a licence or a picture (use “empty”).\n3. Look with find_files for pictures and models that nobody uses yet.\n4. Suggest an order of works that tells something, with one sentence for each on why it stands there, and ask me before you propose places.\n5. Then propose places and labels with propose_changes. Facts come from the records or from me. What you do not know, you ask or leave out.\n\n${LAST}` },
  { name: 'answer_points', title: 'Answer the points of a walk', description: 'Goes through what was noticed while walking the rooms, and proposes how to mend it.', arguments: [MUSEUM, ROOM],
    text: (a) => `Go through the open points in the museum “${a.museum}”${a.room ? `, room “${a.room}”` : ''}.\n\n1. Take list_points, and read_point for each: it has the picture that was taken and the place.\n2. For each point find the record it is about. When a value of a record can mend it, set the point to “working”, propose the change with a “why” that names the point, then set the point to “proposed”.\n3. When it cannot be mended by a value (a model, light, code), say so in the point’s words and leave it open.\n4. When a point is unclear, ask me. Do not guess what was meant.\n\n${LAST}` },
  { name: 'ready_to_publish', title: 'Ready for publishing?', description: 'Looks at everything that waits, and prepares the publication for a person.', arguments: [MUSEUM, { name: 'note', description: 'What the publication is to be called.' }],
    text: (a) => `Look whether what waits in the museum “${a.museum}” can be published.\n\n1. Read list_changes (drafts and proposals), publishing_rules and check_changes. When check_changes says “whole”: false, ask again after a few seconds.\n2. Tell me in plain words what would change for visitors, what stands in the way, and which proposals nobody has taken yet.\n3. Propose what mends a problem. Do not take proposals yourself unless I say so.\n4. When nothing stands in the way, make it ready with prepare_publication${a.note ? ` and call it “${a.note}”` : ''}. A person then opens the Publishing screen and presses.\n\n${LAST}` },
]
export const listPrompts = () => PROMPTS.map(({ text: _t, ...p }) => p)
export function getPrompt(name: unknown, given: unknown) {
  const p = PROMPTS.find((x) => x.name === name)
  if (!p) throw new Protocol(-32602, `There is no prompt “${String(name).slice(0, 80)}”.`)
  const a = (typeof given === 'object' && given !== null && !Array.isArray(given) ? given : {}) as Record<string, unknown>, known = p.arguments.map((x) => x.name)
  for (const [k, v] of Object.entries(a)) if (!known.includes(k) || typeof v !== 'string' || v.length > 500) throw new Protocol(-32602, `“${k.slice(0, 80)}” must be one of ${known.join(', ')}, as a text of at most 500 letters.`)
  for (const x of p.arguments) if (x.required && !a[x.name]) throw new Protocol(-32602, `“${x.name}” is needed.`)
  return { description: p.description, messages: [{ role: 'user', content: { type: 'text', text: p.text(a as Record<string, string>) } }] }
}

/* ------------------------------------------------------------------ names while somebody types */
interface Named { id: string; name: string }
const named = (l: unknown): Named[] => ((l ?? []) as Record<string, unknown>[]).map((x) => ({ id: String(x.id), name: String(x.name ?? x.title ?? x.id) }))
/** By id or by name; what begins so comes first. */
export function matching(all: Named[], typed: string): string[] {
  const t = typed.trim().toLowerCase(), rank = (x: Named) => { const i = x.id.toLowerCase(), n = x.name.toLowerCase(); return !t || i.startsWith(t) || n.startsWith(t) ? 0 : n.split(/\s+/).some((w) => w.startsWith(t)) ? 1 : i.includes(t) || n.includes(t) ? 2 : 3 }
  return [...new Set(all.map((x) => ({ x, r: rank(x) })).filter((y) => y.r < 3).sort((a, b) => a.r - b.r || (a.x.id < b.x.id ? -1 : 1)).map((y) => y.x.id))]
}
export async function complete(read: Read, p: Record<string, unknown>) {
  const ref = (p.ref ?? {}) as Record<string, unknown>, arg = (p.argument ?? {}) as Record<string, unknown>, ctx = ((p.context ?? {}) as { arguments?: unknown }).arguments, before = (typeof ctx === 'object' && ctx !== null ? ctx : {}) as Record<string, unknown>
  const names = ref.type === 'ref/prompt' ? PROMPTS.find((x) => x.name === ref.name)?.arguments.map((x) => x.name) : ref.type === 'ref/resource' ? (TEMPLATES.find((t) => t.uriTemplate === ref.uri)?.uriTemplate.match(/\{\w+\}/g) ?? undefined)?.map((x) => x.slice(1, -1)) : undefined
  if (!names) throw new Protocol(-32602, 'There is no such prompt or template.')
  if (typeof arg.name !== 'string' || !names.includes(arg.name) || typeof arg.value !== 'string' || arg.value.length > 200) throw new Protocol(-32602, `“argument” names one of ${names.join(', ')} and a text of at most 200 letters.`)
  const museum = typeof before.museum === 'string' ? before.museum : '', about = async () => (museum ? (await read('describe_museum', { museum }))?.value : undefined), what = arg.name, typed = arg.value
  const all: Named[] = what === 'museum' ? named((await read('list_museums', {}))?.value.items) : what === 'room' ? named((await about())?.rooms) : what === 'lang' ? named((await about())?.languages) : what === 'type' ? named((await about())?.types)
    : what !== 'id' || !museum ? []
    : ref.uri === `${AT}/record/{type}/{id}` && typeof before.type === 'string' ? named((await read('find_records', { museum, type: before.type, limit: 200, ...(typed.trim() ? { q: typed.trim() } : {}) }))?.value.items)
    : ref.uri === `${AT}/file/{id}` ? named((await read('find_files', { museum, limit: 100, ...(typed.trim() ? { q: typed.trim() } : {}) }))?.value.items) : []
  const values = matching(all, typed)
  return { completion: { values: values.slice(0, 100), total: values.length, hasMore: values.length > 100 } }
}
