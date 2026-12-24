/* global __MUSEUM__, __COMMIT__ */
/** What every gate has in common (the interface `Gate` in src/shared/manifest.ts), and the museums' shared request handlers. */
import { adminPutArtisan } from '../src/server/handlers/artisans'
import { putContentItem, putExhibition, putWelcome, validateTour } from '../src/server/handlers/content'
import { adminCreateExhibition, adminPatchExhibition } from '../src/server/handlers/exhibitions'

export class Refused extends Error {
  constructor(field, message, adminOnly) {
    super(message)
    this.refusal = { field, message, ...(adminOnly ? { adminOnly: true } : {}) }
  }
}
export const refuse = (field, message, adminOnly) => { throw new Refused(field, message, adminOnly) }
export const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
/** A copy as the database would give it back: nothing undefined, nothing shared. */
export const plain = (v) => JSON.parse(JSON.stringify(v))

/** The field an answer is about: said by the answer, or named at the head of its sentence. */
function fieldOf(e, other) {
  if (typeof e.body?.field === 'string') return e.body.field
  const m = e.message
  if (/^"([\w.]+)"/.test(m)) return /^"([\w.]+)"/.exec(m)[1]
  if (/^Web address/.test(m)) return 'slug'
  if (/^(Invalid id|Body id|Invalid path)/.test(m)) return 'id'
  if (/cannot be unpublished/.test(m)) return 'status'
  return other
}
/** Runs a rule of the museum's and turns its refusal into ours. Anything else that goes wrong stays an error. */
export function ask(run, field = '') {
  try { return run() } catch (e) {
    if (e instanceof Refused) throw e
    if (typeof e?.field === 'string') return refuse(e.field, e.message) // the stone museum's FieldError
    if (typeof e?.status === 'number' && e.status < 500) return refuse(fieldOf(e, field), e.message, e.status === 403)
    throw e
  }
}
/** Puts a body to a request handler and returns what it would have stored. */
function put(handler, body, { params = {}, row, one } = {}) {
  const writes = []
  const db = { row, writes, one: () => one, query: () => [], run: (sql, values) => { writes.push([sql, values]); return 1 } }
  db.tx = (fn) => fn(db)
  const who = () => ({ email: '', role: 'admin' })
  ask(() => handler({ db, params, url: { searchParams: { get: () => null, has: () => false } }, req: { headers: { get: () => null } }, requireCurator: who, requireAdmin: who, json: () => body }))
  return db
}
const idOf = (item) => encodeURIComponent(typeof item.id === 'string' ? item.id : '')

const COLUMNS = { name: 'name', cluster: 'cluster', craft: 'craft', bio: 'bio', portrait: 'portrait', contact: 'contact', website: 'website', shopUrl: 'shop_url', commissionUrl: 'commission_url' }
/** The types all the museums have, each by the handler that saves it. */
export const shared = {
  item: (collection) => (item) => put(putContentItem, item, { params: { collection, id: idOf(item) } }).saved,
  introduction: (item) => ({ id: 'introduction', ...put(putExhibition, item).saved }),
  welcome: (item) => ({ id: 'welcome', ...put(putWelcome, item).saved }),
  /** No stops: the museum's own tour. */
  tour(item) {
    if (item.stops === null || (Array.isArray(item.stops) && !item.stops.length)) return { id: 'tour', stops: [] }
    return { id: 'tour', stops: ask(() => validateTour(item.stops)) }
  },
  makers(item) {
    const s = put(adminPutArtisan, item, { params: { id: idOf(item) } }).saved
    return { id: s.id, ...Object.fromEntries(Object.entries(COLUMNS).map(([k, c]) => [k, s[c]])), verified: s.verified === 1, placeholder: s.placeholder === 1, sort: s.sort }
  },
  /** The row of the exhibition itself. Which one is the default is changed by another button, not by saving. */
  exhibitions(item, previous) {
    const row = previous ? { id: previous.id, slug: previous.slug, title: previous.title, subtitle: previous.subtitle, status: previous.status, is_default: previous.isDefault ? 1 : 0 } : { id: item.slug, slug: item.slug, status: 'draft', is_default: 0 }
    if (previous && item.id !== previous.id) refuse('id', 'The id of an exhibition cannot be changed.')
    const out = previous ? plain(previous) : { id: '', slug: '', title: '', subtitle: '', theme: {}, status: 'draft', sort: 0, isDefault: false }
    if (!previous) put(adminCreateExhibition, item, { row })
    const { writes } = put(adminPatchExhibition, item, { params: { id: row.id }, row })
    for (const [sql, values] of writes) for (const [, column, n] of sql.matchAll(/(\w+) = \$(\d+)/g)) if (['slug', 'title', 'subtitle', 'theme', 'status', 'sort'].includes(column)) out[column] = column === 'theme' ? JSON.parse(values[n - 1]) : values[n - 1]
    if (!previous) out.id = out.slug
    return out
  },
}

/** `types`: id → (item, previous, writer) → item. */
export function gate(types, check) {
  return Object.freeze({
    about: Object.freeze({ museum: __MUSEUM__, commit: __COMMIT__ }),
    types: Object.freeze(Object.keys(types)),
    normalise(type, item, previous = null, writer = {}) {
      if (!Object.hasOwn(types, type)) throw new Error(`This museum has no “${type}”.`)
      if (!isRecord(item)) return refuse('', 'A record must be an object.')
      return plain(types[type](plain(item), previous ? plain(previous) : null, writer))
    },
    check: (content, options = {}) => plain(check(plain(content), options)),
  })
}
