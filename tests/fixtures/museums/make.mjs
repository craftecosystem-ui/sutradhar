// Small stand-ins for the museums' manifests and gates, for tests of the server. The real ones are in museums/.
import fs from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const f = (path, label, control = 'text', more = {}) => ({ path, label, control, group: 'Label', ...more })
const langs = { languages: ['hi', 'ta'] }
const texts = { id: 'introduction', name: 'Introduction', plural: 'Introductions', store: { table: 'exhibitions', column: 'exhibition_text' }, many: false, of: 'exhibition', fields: [f('title', 'Title'), f('subtitle', 'Second line'), f('intro', 'Introduction', 'longtext')] }
const makers = { id: 'maker', name: 'Maker', plural: 'Makers', store: { table: 'artisans', columns: { name: 'name', bio: 'bio', website: 'website', verified: 'verified', sort: 'sort' } }, many: true, of: 'museum', shows: 'at-once', titlePath: 'name', fields: [f('name', 'Name', 'text', { required: true }), f('bio', 'Story', 'longtext'), f('website', 'Page'), f('verified', 'Confirmed', 'switch'), f('sort', 'Order', 'number')] }
const works = { id: 'artwork', name: 'Picture', plural: 'Pictures', store: { table: 'content_items', collection: 'artworks' }, many: true, of: 'exhibition', shows: 'at-once', titlePath: 'title',
  fields: [f('title', 'Title', 'text', { required: true, translations: { path: 'i18n.{lang}.title', ...langs } }), f('description', 'Story', 'longtext'), f('placement.at', 'Along the wall', 'number', { group: 'Place', inherited: { from: 'museum', value: 0, says: 'the middle of the wall' } }), f('artisanId', 'Maker', 'item', { to: 'maker' })], blank: { title: '' } }
const exhibitions = { id: 'exhibition', name: 'Exhibition', plural: 'Exhibitions', store: { table: 'exhibitions', column: '*', columns: { title: 'title', subtitle: 'subtitle', slug: 'slug', status: 'status', theme: 'theme' } }, many: true, of: 'museum', shows: 'at-once', titlePath: 'title', settingsOnly: true, fields: [f('title', 'Title'), f('subtitle', 'Second line'), f('slug', 'Web address'), f('status', 'State', 'choice', { options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }] })] }
const tour = { id: 'tour', name: 'Guided walk', plural: 'Guided walks', store: { table: 'exhibitions', column: 'tour', wrap: 'stops' }, many: false, of: 'exhibition', shows: 'at-once', fields: [f('stops', 'Stops', 'list'), f('stops[].title', 'Title'), f('stops[].text', 'Words', 'longtext')] }
const base = (id, name, more) => ({ schema: 1, id, name, craft: id, state: 'live', ...more })
const manifests = {
  clay: base('clay', 'Clay Traditions', { publishing: { mode: 'at-once' }, types: [works, { ...texts, shows: 'at-once' }, tour, makers, exhibitions] }),
  'hand-block': base('hand-block', 'Hand Block Printing', { publishing: { mode: 'at-once' }, types: [works, { ...texts, shows: 'at-once' }, tour, makers, exhibitions] }),
  stone: base('stone', 'The Carved Mountain', {
    publishing: { mode: 'release', releases: { collection: 'stone-releases', live: { collection: 'stone-state', id: 'live' }, kept: 60 } },
    levels: [{ id: 'ground', name: 'Ground', y: 0 }], rooms: [{ id: 'gallery', name: 'The White Gallery', level: 'ground', floor: 0, outline: [[[0, 0], [10, 0], [10, 10]]] }],
    stands: ['n1', 'n2', 'n3'].map((s, i) => ({ id: s, room: 'gallery', at: [i, 0, 0], yaw: 0, kind: 'plinth', fits: ['sculpture'] })), standKinds: [{ id: 'plinth', name: 'Block' }],
    walks: [{ id: 'film', name: 'The way in', kind: 'film', type: 'film', stops: [{ id: 'a', title: '', t: 0, eye: [0, 2, 0], looksAt: [0, 2, 5] }, { id: 'b', title: '', t: 4, eye: [0, 2, 3], looksAt: [0, 2, 9], text: 'Come in' }] }],
    types: [
      { id: 'sculpture', name: 'Sculpture', plural: 'Sculptures', store: { table: 'content_items', collection: 'objects', kind: 'stone-piece' }, many: true, of: 'exhibition', shows: 'release', titlePath: 'title', standPath: 'slot',
        fields: [f('title', 'Title'), f('text', 'Story', 'longtext'), f('material', 'Material'), f('slot', 'Stand', 'stand'), f('light', 'Light', 'number'), f('height', 'Height', 'number'), f('held', 'On hold', 'switch'), f('visible', 'On show', 'switch'), f('releaseNote', 'Who confirmed it')], blank: { title: '', height: 1, visible: true, slot: '' } },
      { id: 'film', name: 'Film', plural: 'Films', store: { table: 'content_items', collection: 'stone-settings', id: 'film' }, many: false, of: 'exhibition', shows: 'release', fields: [f('stops', 'Stops', 'list'), f('stops[].say', 'Line')] },
      { id: 'opening', name: 'Opening hour', plural: 'Opening hours', store: { table: 'content_items', collection: 'stone-settings', id: 'opening' }, many: false, of: 'exhibition', shows: 'release', settingsOnly: true, fields: [f('hour', 'Hour', 'choice', { options: ['day', 'gold', 'night', 'local'].map((value) => ({ value, label: value })) })] },
      { ...texts, shows: 'release' }, makers, exhibitions,
      { id: 'listing', name: 'Shop item', plural: 'Shop items', store: { table: 'market_listings' }, many: true, of: 'museum', shows: 'own', titlePath: 'title', fields: [f('title', 'Title'), f('text', 'Words'), f('price', 'Price', 'json'), f('photos', 'Photographs', 'list')], blank: { title: '', photos: [] } },
    ],
  }),
}
const gate = (id) => `// Made by ../make.mjs: a small stand-in for the museum's own checks.
const no = (field, message, adminOnly) => { throw Object.assign(new Error(message), { refusal: { field, message, ...(adminOnly ? { adminOnly } : {}) } }) }
export const about = { museum: ${JSON.stringify(id)}, commit: '0'.repeat(40) }
export const types = ${JSON.stringify(manifests[id].types.map((t) => t.id))}
export function normalise(type, item, previous = null, writer = {}) {
  if (!types.includes(type)) throw new Error('unknown type ' + type)
  const out = structuredClone(item), name = type === 'maker' ? 'name' : 'title'
  if (['artwork', 'maker', 'sculpture', 'listing', 'exhibition'].includes(type)) {
    if (typeof out[name] !== 'string' || !out[name].trim()) no(name, 'Give it a title.')
    out[name] = out[name].trim()
  }
  if (type === 'sculpture') {
    if (typeof out.height !== 'number' || out.height < 0.1 || out.height > 8) no('height', 'This must be between 0.1 and 8.')
    if (previous?.held === true && out.held !== true) {
      if (writer.restoring) out.held = true
      else if (!writer.admin) no('held', 'Only an admin can lift a hold.', true)
      else if ((out.releaseNote ?? '').length < 10) no('releaseNote', 'Write who confirmed the material.')
    }
    if (out.held !== true) delete out.held
  }
  if (type === 'opening' && !['day', 'gold', 'night', 'local'].includes(out.hour)) no('hour', 'The opening hour is day, gold, night or local.')
  return out
}
export function check(content, { quick } = {}) {
  const out = [], seen = new Map()
  // stands for a check that takes long: can visitors still walk everywhere?
  if (!quick && (content.sculpture ?? []).some((p) => p.title === 'After a long check')) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1500)
  for (const p of content.sculpture ?? []) {
    if (/ivory/i.test(p.material ?? '')) out.push({ level: 'block', on: p.id, type: 'sculpture', field: 'material', message: 'That is not stone, so it cannot be shown here.' })
    if (p.slot && seen.has(p.slot)) out.push({ level: 'block', on: p.id, type: 'sculpture', field: 'slot', message: 'Another work stands there.' })
    seen.set(p.slot, p.id)
  }
  if (content.sculpture && !content.sculpture.length) out.push({ level: 'block', on: 'collection', message: 'Nothing would be on show.' })
  for (const a of content.artwork ?? []) if (a.description === 'FORBIDDEN') out.push({ level: 'block', on: a.id, type: 'artwork', field: 'description', message: 'This may not be shown.' })
  return out
}
`
for (const id of Object.keys(manifests)) {
  fs.mkdirSync(path.join(here, id), { recursive: true })
  fs.writeFileSync(path.join(here, id, 'manifest.json'), JSON.stringify(manifests[id], null, 1) + '\n')
  fs.writeFileSync(path.join(here, id, 'gate.mjs'), gate(id))
}
