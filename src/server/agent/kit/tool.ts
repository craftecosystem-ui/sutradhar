/** What a tool is, and the small words its two descriptions (what it takes, what it gives) are written with. */
import 'server-only'
import type { AgentScope } from '@/shared/types'
import type { Caller } from './caller'

export type Args = Record<string, unknown>
export type Schema = Record<string, unknown>
export interface Content { type: 'text' | 'image'; text?: string; data?: string; mimeType?: string }
/** One question to the API with the agent's own token. Only addresses the tool has named in `routes`. */
export interface Ask {
  <T = Record<string, unknown>>(method: string, path: string, body?: unknown): Promise<T>
  /** A picture instead of JSON. null: it is too big to look at here. */
  picture(path: string): Promise<{ data: string; mimeType: string } | null>
  /** Sutradhar's own address, for a link a person opens. */
  home: string
}
export interface Tool {
  name: string; title: string
  /** What it does. Never how a program is to behave. */
  description: string
  input: Record<string, Schema>; required?: string[]
  /** What it gives: always an object, as older programs know no other. */
  output: Schema
  /** Which scope it needs. A test holds it against `routes`. */
  scope: AgentScope
  /** The addresses it asks, as routes.ts writes them: "GET /museums/:m/records". */
  routes: string[]
  /** `changes`: it overwrites or takes away something kept here. `again`: twice is the same as once. */
  does?: { changes: boolean; again: boolean }
  /** Its answer holds words of visitors or makers. */
  others?: true
  /** Makes no sense for the museum's own agent, which works on one job inside. */
  outside?: true
  /** It may answer that something must come first, and is then asked again with a word (`requestState`). */
  waits?: true
  /** Its answer says `decided`; while that is false, a program that can hold tasks gets one. */
  tasks?: true
  /** Its answer can be shown as a card (card.ts). */
  card?: true
  run(ask: Ask, a: Args, who: Caller): Promise<object>
}
/** An answer with a picture beside it. */
export class WithPicture { constructor(readonly value: object, readonly picture: { data: string; mimeType: string } | null) {} }
/** What the API refused, for the agent to read. */
export class Refused extends Error { constructor(readonly status: number, readonly body: Record<string, unknown>) { super('refused') } }
export const refuse = (message: string, field?: string): never => { throw new Refused(400, { error: 'bad_request', message, ...(field ? { field } : {}) }) }

/* ------------------------------------------------------------------ what it takes */
export const e = (v: unknown) => encodeURIComponent(String(v ?? ''))
export const at = (a: Args, rest = '') => `/museums/${e(a.museum)}${rest}`
export const query = (a: Args, keys: string[], more: Record<string, string> = {}) => { const p = new URLSearchParams(more); for (const k of keys) if (a[k] !== undefined && a[k] !== null && a[k] !== '' && a[k] !== false) p.set(k, a[k] === true ? '1' : String(a[k])); const s = p.toString(); return s ? `?${s}` : '' }
export const only = (a: Args, keys: string[]) => Object.fromEntries(keys.filter((k) => a[k] !== undefined).map((k) => [k, a[k]]))
export const text = (description: string, more: Schema = {}): Schema => ({ type: 'string', description, ...more })
export const number = (description: string): Schema => ({ type: 'number', description })
export const whole = (description: string, more: Schema = {}): Schema => ({ type: 'integer', description, ...more })
export const yes = (description: string): Schema => ({ type: 'boolean', description })
export const oneOf = (description: string, values: (string | number)[]): Schema => ({ type: typeof values[0] === 'number' ? 'integer' : 'string', enum: values, description })
export const MUSEUM = text('The id of the museum, from list_museums.')
/** What every list takes to be put in another order; `ways`: the word, and what it means. */
export const sorts = (ways: Record<string, string>, usual = 'the newest first'): Record<string, Schema> => ({ sort: oneOf(`What to sort by: ${Object.entries(ways).map(([k, v]) => `${k} (${v})`).join(', ')}. Left out: ${usual}.`, Object.keys(ways)), down: yes('True: the other way round, so Z to A, the newest or the most first. What is not known stands at the end either way.') })
export const WORDS = text('Words that must all be in it.'), BY = text('Only those by this person: their e-mail address.')
export const CURSOR = text('`next` of the page before.'), limit = (usual: number, most: number) => whole(`How many at most; ${usual} when left out.`, { minimum: 1, maximum: most })
export const RECORD = { museum: MUSEUM, type: text('The kind of record.'), id: text('Its id.'), exhibition: text('Its exhibition; left out, the first one.') }

/* ------------------------------------------------------------------ what it gives */
export const S: Schema = { type: 'string' }, N: Schema = { type: 'number' }, B: Schema = { type: 'boolean' }, ANY: Schema = {}
export const orNull = (s: Schema): Schema => ({ anyOf: [s, { type: 'null' }] })
export const SN = orNull(S), NN = orNull(N)
export const list = (items: Schema): Schema => ({ type: 'array', items })
/** Every key is always there but those whose name ends in "?". */
export const obj = (p: Record<string, Schema>, description?: string): Schema => ({
  type: 'object', ...(description ? { description } : {}),
  properties: Object.fromEntries(Object.entries(p).map(([k, v]) => [k.replace(/\?$/, ''), v])), required: Object.keys(p).filter((k) => !k.endsWith('?')),
})
export const FREE: Schema = { type: 'object' }
export const page = (row: Schema, more: Record<string, Schema> = {}) => obj({ items: list(row), next: { ...SN, description: 'Give back as `cursor` for the rest; null: that was all.' }, 'total?': N, ...more })
export const PROBLEM = obj({ level: S, message: S, 'on?': S, 'type?': S, 'field?': S })
/** What a person has taken over. */
export const TAKEN: Schema = { ...list(obj({ record: FREE, title: S, by: S, at: S })), description: 'A person has taken these over: what you sent for them stands beside as proposals. Leave them to that person, and say so.' }
export const CHANGE = obj({ id: N, type: S, item: S, title: S, path: S, label: S, before: ANY, after: ANY, op: S, state: S, 'takenAs?': { ...N, description: 'The proposal was taken: the draft that came of it.' }, why: SN, stale: B, by: S, agent: SN, job: SN, at: S })

/** What is wrong with a value, in a sentence, or null. Only the words of JSON Schema used above. */
export function wrong(s: Schema, v: unknown, name: string): string | null {
  if ('const' in s && v !== s.const) return `“${name}” must be ${String(s.const)}.`
  const is = v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v, want = s.type as string | undefined
  if (want && is !== want && !(want === 'number' && is === 'integer')) return `“${name}” must be ${{ string: 'a text', integer: 'a whole number', number: 'a number', boolean: 'true or false', array: 'a list', object: 'an object' }[want] ?? want}.`
  if (Array.isArray(s.enum) && !s.enum.includes(v)) return `“${name}” is one of ${s.enum.join(', ')}.`
  if (typeof v === 'number' && ((typeof s.minimum === 'number' && v < s.minimum) || (typeof s.maximum === 'number' && v > s.maximum))) return `“${name}” is from ${String(s.minimum ?? '…')} to ${String(s.maximum ?? '…')}.`
  if (typeof v === 'string' && typeof s.maxLength === 'number' && v.length > s.maxLength) return `“${name}” has at most ${s.maxLength} letters.`
  if (Array.isArray(v)) {
    if (typeof s.minItems === 'number' && v.length < s.minItems) return `“${name}” is empty.`
    if (typeof s.maxItems === 'number' && v.length > s.maxItems) return `“${name}” has at most ${s.maxItems} entries. Send the rest in a second call.`
    if (s.items) for (const [i, x] of v.entries()) { const w = wrong(s.items as Schema, x, `${name}[${i}]`); if (w) return w }
  } else if (is === 'object' && s.properties) {
    const p = s.properties as Record<string, Schema>, o = v as Args, gone = ((s.required ?? []) as string[]).filter((k) => o[k] === undefined), strange = Object.keys(o).filter((k) => !Object.hasOwn(p, k)), inside = name ? `${name}.` : ''
    if (gone.length) return `Missing: ${gone.map((k) => inside + k).join(', ')}.`
    if (strange.length) return `Not known: ${strange.map((k) => inside + k).join(', ')}. Known are: ${Object.keys(p).join(', ')}.`
    for (const [k, x] of Object.entries(o)) if (x !== undefined) { const w = wrong(p[k], x, inside + k); if (w) return w }
  }
  return null
}
