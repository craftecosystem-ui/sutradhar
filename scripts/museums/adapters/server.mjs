/* global __MUSEUM__ */
/**
 * In place of a museum's server, for its request handlers (scripts/museums/bundle.mjs): whoever asks is staff, nothing else
 * is stored, and what would be written is kept in `db.saved`.
 */
/* @__NO_SIDE_EFFECTS__ */
export function route(handler) { return handler }
export const HttpError = class extends Error {}
export const API_VERSION = 0
export const DEFAULT_DELETED_KEY = ''
export const DEFAULT_RETENTION_DAYS = 0
export const ITEMS_ONLY = ''
export const nowIso = () => ''
export const siteId = () => __MUSEUM__
export const metaKey = (k) => k
export const currentSite = () => ({ defaultExhibitionId: '' })
export const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v)
export const hasRole = () => true
export const isCollection = () => true

export const findExhibition = (db) => db.row ?? { id: 'exhibition', title: '' }
export const toExhibition = () => ({})
export const putItem = (db, _collection, item) => { db.saved = item; return { item } }
export const putMetaJson = (db, _key, value) => { db.saved = value }
export const upsertArtisan = (db, id, row) => { db.saved = { id, ...row }; return true }
export const toArtisan = () => undefined

const nothing = () => undefined
export { nothing as audit, nothing as bumpVersion, nothing as deleteItem, nothing as getContent, nothing as getVersion, nothing as itemHistory, nothing as listArtisansPublic, nothing as listItems, nothing as listStamps, nothing as listTrash, nothing as readSeed, nothing as restoreItem, nothing as seedContent, nothing as setMeta }

// What is set in Sutradhar: nothing. A check asks only whether the museum could keep a record.
export const seenThrough = (_db, _url, doc) => doc
export const valuesFor = () => []
export const known = () => []
export const settled = () => []
