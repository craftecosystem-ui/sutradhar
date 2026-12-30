/**
 * What The Great Bell has, from its own code: its plan (world/plan.ts), its collection, its film and walk, and the
 * rules its studio shows. It was made from the stone museum's code, so its records have the stone museum's shape and kinds
 * ("stone-piece", "stone-settings"); its rows are told apart by the museum and its exhibition. Rooms that are drawn and not
 * open yet are listed too, so that what is set for them waits for them.
 */
import { ENGLISH, LANGS } from '../src/metal/i18n/core'
import { FILM_MAX, normalizePiece, RANGE, TEXT_MAX } from '../src/metal/content/check'
import { ceilingAt, hasPlace } from '../src/metal/content/fit'
import { bundledContent, bundledPieces, missingModels } from '../src/metal/content/seed'
import * as TYPES from '../src/metal/content/types'
import { AVAILABILITY, CATEGORIES, CURRENCIES, LIMITS } from '../src/metal/market/types'
import { placesFor, staying, wordsAt } from '../src/metal/tour/stops'
import { NAMES, zoneNamed } from '../src/metal/world/base'
import { outline } from '../src/metal/world/outline'
import { gongOf, layoutOf, PLAN, SLOTS, WHOLE, ZONES, zoneUnder } from '../src/metal/world/plan'
import { SITE } from '../src/site'
import { exhibitionRow, exhibitionsType, makersType, option, without } from './facts-gallery.mjs'
import { fewer, wound } from './rings.mjs'

const { LICENSES } = TYPES, STOREYS = TYPES.STOREYS /* since the film of the whole house: an earlier commit has neither weather, jumps nor the gong in its film */
const TURNS = ['hour', 'sky', 'cut', 'gong', 'strike']
/** The film visitors see, by the museum's own word: content/film.ts has the short arrival beside it. */
const FILM = bundledContent().film
const STANDS = { plinth: 'Plinth', floor: 'On the floor' }
const LICENCE = { CC0: 'Free to use. No credit required, but we give it.', 'CC BY 4.0': 'Free to use with credit and a link to the original.', Workshop: 'Made or lent by the workshop, shown with its permission.' }
const HOURS = [option('day', 'Day'), option('gold', 'Evening'), option('night', 'Night')]
const SKIES = [option('clear', 'Clear'), option('rain', 'Rain'), option('storm', 'Storm')]
const mm = (v) => Math.round(v * 1000) / 1000 + 0
const cm = (v) => Math.round(v * 100) / 100 + 0
const text = (path, label, control, group, extra = {}) => ({ path, label, control, group, ...extra })
const words = (path, label, group, extra = {}) => text(path, label, 'text', group, { maxLength: TEXT_MAX[path], ...extra })
const span = (k) => ({ min: RANGE[k][0], max: RANGE[k][1] })
const big = (s) => s[0].toUpperCase() + s.slice(1)

export default function facts({ at }) {
  const leftOver = [], refused = new Map()
  /** The build shows them, and its own check would refuse them as soon as one is saved: with them in, nothing here could be published. */
  const own = bundledPieces().filter((p) => {
    try { normalizePiece(p); return true } catch (e) { const why = `${e.field}: ${e.message}`; refused.set(why, [...(refused.get(why) ?? []), p.id]); return false }
  })
  for (const [why, ids] of refused) leftOver.push({ what: `sculptures ${ids.join(', ')}`, why: `The museum shows them, but its own check refuses them (${why}). They come here when the check takes them.` })
  at('src/server/contentStore.ts', 'Only an admin can lift a hold.') // the one rule of the gate that is not in src/metal
  /** In the build's records, but its own check drops them when a work is saved. */
  const LOST = ['grey', 'mount', 'below', 'sacred', 'mirror', 'front', 'own'].filter((k) => own.some((p) => p[k] !== undefined && normalizePiece(p)[k] === undefined))
  for (const k of LOST) {
    const n = own.filter((p) => p[k] !== undefined).length
    if (n) leftOver.push({ what: `sculptures: ${k}`, why: `The build sets it for ${n} works, but the museum's own check drops it when one of them is saved.` })
  }
  const stripped = own.map((p) => without(p, ...LOST))
  const types = [
    { id: 'sculptures', name: 'Work', plural: 'Works', store: { table: 'content_items', collection: 'objects', kind: 'stone-piece' }, many: true, of: 'exhibition', shows: 'release', titlePath: 'title', standPath: 'slot', bundled: own.length,
      blank: { kind: 'stone-piece', title: '', place: '', date: '', material: '', text: '', slot: '', height: 0.4, model: '', credit: '', confirmed: false, visible: true },
      kept: [
        { path: 'kind', why: 'Says that the row is a work of this museum.' }, { path: 'sacred', why: 'Says that it is an image people pray to: it is never offered for play. The build sets it.' },
        { path: 'below', why: 'How far it reaches below its stand. The build sets it with the model.' }, { path: 'front', why: 'Where its front looks from its stand. The build sets it with the model.' },
        ...['turn', 'shift', 'centre', 'points'].map((k) => ({ path: `own.${k}`, why: 'How it lies on its own base. The build sets it with the model.' })),
      ],
      fields: [
        words('title', 'Title', 'Label', { required: true }), words('text', 'Story', 'Words', { help: 'Two or three sentences read best beside a work.' }), words('place', 'Place', 'Label'), words('date', 'Date', 'Label'), words('material', 'Metal', 'Label', { help: 'As the lending museum states it.' }),
        text('confirmed', 'These facts are confirmed', 'switch', 'Label', { help: 'By the lending museum, the scanner, or the workshop.' }),
        text('model', '3D model', 'file', 'Model', { accept: 'model', required: true, help: 'A GLB file with its textures inside, under 60 MB.' }),
        text('license', 'Licence', 'choice', 'Rules', { required: true, options: LICENSES.map((v) => ({ value: v, label: v, help: LICENCE[v] })) }), words('credit', 'Credit', 'Rules', { required: true }), words('source', 'Link to the original', 'Rules', { help: 'Begins with https://. CC BY needs it.' }),
        text('slot', 'Stands at', 'stand', 'Place', { required: true }),
        text('height', 'Height as shown', 'number', 'Place', { required: true, unit: 'm', step: 0.01, ...span('height') }), text('real', 'Real height', 'number', 'Place', { unit: 'm', step: 0.01, ...span('real'), help: 'Only if the source states it.' }),
        text('turn', 'Turn', 'slider', 'Place', { unit: '°', step: 1, ...span('turn'), inherited: { from: 'stand', value: 0, says: 'the way the stand faces', readBy: [at('src/metal/engine/works.ts', 'spun(root, slot, pc.turn ?? 0, spin, q.mid)')] } }),
        text('visible', 'On show', 'switch', 'Rules', { help: 'Off keeps it in the studio only. Visitors see the change at the next release.' }), text('held', 'On hold', 'switch', 'Rules', { staffOnly: true, help: 'For a work whose metal or rights are in doubt. Anybody may put it on hold; only an admin can lift it.' }),
        text('releaseNote', 'Why the hold can be lifted', 'longtext', 'Rules', { staffOnly: true, maxLength: TEXT_MAX.releaseNote, help: 'Who confirmed what it is made of, and how.' }),
        text('dims', 'Measured size of the model', 'json', 'Model', { staffOnly: true, readOnly: true, help: 'Width, height and depth in metres, triangles and bytes. Measured by the server from an uploaded file, never typed.' }),
      ] },
    { id: 'film', name: 'Film', plural: 'Film', store: { table: 'content_items', collection: 'stone-settings', id: 'film' }, kept: [{ path: 'title', why: 'What the studio calls the record.' }], many: false, of: 'exhibition', shows: 'release', titlePath: 'title', bundled: 1, fields: [
      text('stops', 'Stops', 'list', 'Words', { required: true, help: `Between 2 and ${FILM_MAX}. The first is at 0 seconds.`, readBy: [at('src/metal/engine/film.ts', 'KEYS[KEYS.length - 1].t')] }),
      text('stops[].t', 'At', 'number', 'Rules', { required: true, unit: 's', min: 0, max: 1800, step: 0.5 }), text('stops[].p', 'Camera', 'point', 'Place', { required: true, unit: 'm', min: -400, max: 400 }), text('stops[].l', 'Looks at', 'point', 'Place', { required: true, unit: 'm', min: -400, max: 400 }),
      text('stops[].say', 'Spoken line', 'text', 'Words', { maxLength: 240 }), text('stops[].hour', 'Hour turns to', 'choice', 'Light', { options: HOURS, readBy: [at('src/metal/engine/film.ts', 'KEYS[k].hour')] }),
      ...(STOREYS ? [
        text('stops[].sky', 'Weather turns to', 'choice', 'Light', { options: SKIES, readBy: [at('src/metal/engine/film.ts', 'KEYS[k].sky')] }), text('stops[].cut', 'Jumps here, without a way', 'switch', 'Rules', { readBy: [at('src/metal/engine/film.ts', 'KEYS[k].cut')] }),
        text('stops[].gong', 'The gong stands at', 'choice', 'Place', { options: STOREYS.map((s) => option(s, big(s))), help: 'Between two stops with different storeys it rides.', readBy: [at('src/metal/content/course.ts', 'k.gong === undefined')] }), text('stops[].strike', 'The gong is struck', 'switch', 'Rules', { readBy: [at('src/metal/engine/film.ts', 'k.strike && k.t > was')] }),
      ] : []),
    ] },
    { id: 'opening', name: 'Opening hour', plural: 'Opening hour', store: { table: 'content_items', collection: 'stone-settings', id: 'opening' }, kept: [{ path: 'title', why: 'What the studio calls the record.' }], many: false, of: 'exhibition', shows: 'release', settingsOnly: true, titlePath: 'title', bundled: 1, fields: [text('hour', 'The hour a visit begins in', 'choice', 'Light', { required: true, options: [option('local', 'The visitor’s own'), ...HOURS], readBy: [at('src/metal/ui/StoneApp.tsx', 'opensAt(readLink().hour, content.opening)')] })] },
    { id: 'introduction', name: 'Introduction', plural: 'Introduction', store: { table: 'exhibitions', column: 'exhibition_text' }, many: false, of: 'exhibition', shows: 'release', settingsOnly: true, titlePath: 'title', kept: [{ path: 'kicker', why: 'The server asks for this text; the museum does not show it.' }], blank: { kicker: '', title: '', subtitle: '', intro: '' }, fields: [
      text('title', 'Title on the first page', 'text', 'Words', { help: 'In English. Empty: the museum’s name.', readBy: [at('app/page.tsx', 'ours?.title')] }), text('subtitle', 'Line under the title', 'text', 'Words', { help: 'In English. Empty: the museum’s own line.', readBy: [at('app/page.tsx', 'ours?.subtitle')] }),
      text('intro', 'Introduction of the guide', 'longtext', 'Words', { help: 'In English. Empty: the museum’s own.', readBy: [at('app/guide/page.tsx', 'texts?.intro')] }),
    ] },
    { id: 'listings', name: 'Listing in the Bazaar', plural: 'Bazaar', store: { table: 'market_listings' }, many: true, of: 'museum', shows: 'own', titlePath: 'title', picturePath: 'photos', bundled: 0, blank: { title: '', description: '', category: 'vessel', photos: [], material: '', size: '', confirmed: false, availability: 'ask', leadTime: '' }, fields: [
      text('title', 'Title', 'text', 'Label', { required: true, maxLength: LIMITS.title }), text('description', 'Description', 'longtext', 'Words', { required: true, maxLength: LIMITS.description, help: 'Say only what can be seen, or what the workshop has confirmed.' }), text('category', 'Kind', 'choice', 'Label', { required: true, options: CATEGORIES.map((c) => option(c.id, c.label)) }),
      text('piece', 'Work in the collection', 'item', 'Model', { to: 'sculptures', help: 'Gives the 3D model.' }), text('photos', 'Photographs', 'list', 'Media', { help: `At most ${LIMITS.photos}.` }), text('photos[].src', 'Photograph', 'file', 'Media', { accept: 'image', required: true }), text('photos[].alt', 'What it shows, in words', 'text', 'Media', { required: true, maxLength: LIMITS.alt }),
      text('price.minor', 'Price, in the smallest coin (paise, cents)', 'number', 'Rules', { min: 1, step: 1, help: 'Leave empty for “Price on request”.' }), text('price.currency', 'Currency', 'choice', 'Rules', { options: CURRENCIES.map((c) => option(c, c)) }), text('guide', 'The price is only a guide', 'switch', 'Rules', { help: 'Visitors see “About”, and nobody can pay it.' }),
      text('availability', 'Availability', 'choice', 'Rules', { required: true, options: AVAILABILITY.map((a) => option(a.id, a.label)) }), text('leadTime', 'Lead time', 'text', 'Label', { maxLength: LIMITS.leadTime, help: 'For example “About six weeks”.' }), text('material', 'Metal', 'text', 'Label', { maxLength: LIMITS.material }), text('size', 'Size', 'text', 'Label', { maxLength: LIMITS.size, help: 'Its real size, not the height it is shown at in the museum.' }),
      text('confirmed', 'The workshop has confirmed the metal and the size', 'switch', 'Rules', { help: 'Visitors see them only when this is on.' }), text('maker', 'Maker', 'item', 'Label', { to: 'makers' }),
    ] },
    { ...makersType(), bundled: 0 }, exhibitionsType(false),
  ]
  const of = (type, path) => without(types.find((t) => t.id === type).fields.find((f) => f.path === path), 'required')
  const settings = [
    { ...of('opening', 'hour'), id: 'opening-hour', heading: 'Light and hours', type: 'opening' },
    ...['title', 'subtitle', 'intro'].map((p) => ({ ...of('introduction', p), id: `introduction-${p}`, heading: 'Words at the door', type: 'introduction' })),
  ]

  // a room is all pieces of one name; one that is on several floors is drawn on the floor where one arrives, or on its lowest
  const open = new Map(ZONES.map((z) => [z.id, z])), pieces = new Map()
  for (const r of PLAN.rooms) { const z = zoneNamed(r.name); pieces.set(z, [...(pieces.get(z) ?? []), r]) }
  const many = []
  const rooms = Object.keys(NAMES).filter((id) => id === 'gong' || pieces.has(id)).map((id) => {
    const z = open.get(id), craft = PLAN.bells.find((b) => b.id === id)?.craft, line = z?.line || (craft && big(craft)), arrive = z && { arrive: { x: cm(z.arrive[0]), z: cm(z.arrive[1]), yaw: cm(z.arrive[2]) } }
    if (id === 'gong') return { id, name: NAMES[id], line, level: 'mouth', floor: 0, outline: outline(layoutOf(WHOLE, gongOf(WHOLE)).rooms.find((r) => r.id === 'gong').shape).rings().map((ring, i) => wound(fewer(ring), i > 0)), ...arrive }
    const all = pieces.get(id), first = (z && all.find((r) => outline({ k: 'poly', p: r.p, ...(r.hole ? { holes: [r.hole] } : {}) }).holds(z.arrive[0], z.arrive[1]))) ?? all.find((r) => !r.way) ?? all[0], here = all.filter((r) => r.level === first.level), heights = [...new Set(here.map((r) => r.h))]
    if (here.length < all.length) many.push(NAMES[id])
    return { id, name: NAMES[id], ...(line ? { line } : {}), level: first.level, floor: cm(first.y), outline: here.flatMap((r) => [wound(fewer(r.p)), ...(r.hole ? [wound(fewer(r.hole), true)] : [])]), ...(heights.length === 1 && heights[0] ? { height: cm(heights[0]) } : {}), ...arrive }
  })
  const known = new Set(rooms.map((r) => r.id)), layout = layoutOf(WHOLE, gongOf(WHOLE)), zoneOf = Object.fromEntries(layout.rooms.map((r) => [r.id, r.zone])), seen = new Set()
  const doors = layout.doors.filter((d) => zoneOf[d.a] !== zoneOf[d.b] && known.has(zoneOf[d.a]) && known.has(zoneOf[d.b])).map((d) => ({ between: [zoneOf[d.a], zoneOf[d.b]], at: [cm((d.p[0] + d.q[0]) / 2), cm((d.p[1] + d.q[1]) / 2)], width: cm(d.w), ...(d.y && Math.abs(d.y[0] - d.y[1]) > 0.3 ? { kind: 'stair' } : {}) }))
    .filter((d) => { const k = JSON.stringify(d); return !seen.has(k) && seen.add(k) })
  const count = {}
  const great = SLOTS.filter((s) => / /.test(s.id)) // the beds of the great machines: they belong to the room, and no work goes there
  /** How many works have room on a stand by the museum's own rule, and never fewer than it was built with. */
  const holds = (slot) => { let n = 1; while (n < 20 && hasPlace(slot, Array(n).fill({ slot }))) n++; n = Math.max(n, own.filter((p) => p.slot === slot).length); return n > 1 ? { holds: n } : {} }
  const stands = SLOTS.filter((s) => !great.includes(s)).map((s) => { const free = ceilingAt(s) - s.y - 0.05; return { id: s.id, name: `${NAMES[s.zone]} ${(count[s.zone] = (count[s.zone] ?? 0) + 1)}`, room: s.zone, at: [s.x, s.y, s.z].map(mm), yaw: ((Math.round(s.yaw * 10) / 10) % 360 + 360) % 360, kind: s.stand, radius: mm(s.r), ...(Number.isFinite(free) && free > 0 ? { tallest: mm(Math.min(free, RANGE.height[1])) } : {}), ...holds(s.id), fits: ['sculptures'] } })
  const tongue = { t: (k) => ENGLISH.text[k], room: (z) => ENGLISH.rooms[z] }
  const walk = placesFor(own.filter((p) => p.visible && !p.held)).map((p) => {
    const w = wordsAt(p, tongue), [x, z, yaw, pitch] = p.pose
    return { id: p.stop.id, title: w.title, text: w.text, room: p.zone, stays: mm(staying(p, w.text)), stand: { x: mm(x), z: mm(z), yaw: mm(((yaw % 360) + 360) % 360), pitch: mm(pitch) }, ...(p.piece ? { shows: { type: 'sculptures', id: p.piece } } : {}) }
  })
  const closed = rooms.filter((r) => !open.has(r.id)).map((r) => r.name)
  if (missingModels().length) leftOver.push({ what: `sculptures without a model: ${missingModels().join(', ')}`, why: 'They are in the collection’s list, but their models are not in this build, so the museum leaves them out.' })
  const planned = PLAN.stands.length - SLOTS.length
  leftOver.push(
    ...(closed.length ? [{ what: `Rooms that are not open yet: ${closed.join(', ')}`, why: 'They are drawn in the plan and still being built. What is set for one holds from the day it opens.' }] : []),
    ...(great.length ? [{ what: `The places of the great machines: ${great.map((s) => s.id).join(', ')}`, why: 'The machines belong to the Fire and are no works of the collection, so no work can be put there.' }] : []),
    { what: `The other floors of ${many.join(', ')}`, why: 'These ways go through several floors. On the plan they stand on the floor where one arrives.' },
    ...(planned ? [{ what: `${planned} of the ${PLAN.stands.length} places for works`, why: 'They are in rooms that are not open yet, and the museum takes no work there before.' }] : []),
    { what: 'Translations of works, rooms and film', why: 'They are files in the museum’s code (src/metal/i18n), not in its records. A change to an English text leaves its translations as they were.' },
    { what: 'The guided walk', why: 'Its stops are written in the museum’s code (src/metal/tour/stops.ts); they are listed here to be looked at.' },
    { what: 'A lamp, its warmth, polish and colour of one work', why: 'The rooms do not read them from the record. Each has its own line in Sutradhar: its lamp, the strength and the warmth of it, the shine of its surface and the colour laid over it.' },
    { what: 'The makers and the opening of the bazaar', why: 'The museum brings none of its own. What is entered here is shown.' },
  )
  const floors = PLAN.floors, levels = Object.entries({ ...Object.fromEntries(PLAN.rooms.map((r) => [r.level, r.y])), ...floors }).filter(([id]) => id in floors || rooms.some((r) => r.level === id))
  return {
    name: SITE.defaultExhibitionTitle, names: { short: SITE.shortName, full: SITE.name }, craft: 'Metal', state: 'live', address: 'https://great-bell.vercel.app',
    publishing: { mode: 'release', releases: { collection: 'stone-releases', live: { collection: 'stone-state', id: 'live' }, kept: 60 } },
    languages: LANGS.map(({ id, name, native, dir, draft }) => ({ id, name, native, dir, shown: true, ...(draft ? { draft } : {}) })),
    exhibitions: [{ id: SITE.defaultExhibitionId, slug: SITE.defaultExhibitionId, title: SITE.defaultExhibitionTitle, subtitle: SITE.defaultExhibitionSubtitle, isDefault: true }],
    types, settings, levels: levels.sort((a, b) => a[1] - b[1]).map(([id, y]) => ({ id, name: big(id), y: cm(y) })), rooms, doors, stands,
    standKinds: Object.entries(STANDS).map(([id, name]) => ({ id, name })),
    walks: [
      { id: 'film', name: 'Film', kind: 'film', type: 'film', stops: FILM.map((s, i) => { const room = zoneUnder(s.p[0], s.p[2], s.p[1]); return { id: `film-${i + 1}`, title: s.say ?? `Stop ${i + 1}`, ...(s.say ? { text: s.say } : {}), ...(known.has(room) ? { room } : {}), t: s.t, eye: s.p, looksAt: s.l, ...Object.fromEntries(TURNS.flatMap((k) => (s[k] ? [[k, s[k]]] : []))) } }), readBy: [at('src/metal/engine/film.ts', 'KEYS[KEYS.length - 1].t')] },
      { id: 'walk', name: 'Guided walk', kind: 'walk', stops: walk },
    ],
    links: [{ opens: 'gallery', pattern: '/gallery{exhibition}' }, { opens: 'room', pattern: '/gallery{exhibition}#zone={id}', readBy: [at('src/metal/ui/session.ts', "h.get('zone')")] }, { opens: 'sculptures', pattern: '/gallery{exhibition}#object={id}', readBy: [at('src/metal/ui/session.ts', "h.get('object')")] }, { opens: 'listings', pattern: '/bazaar/{id}' }, { opens: 'makers', pattern: '/makers/{id}' }],
    leftOver,
    content: { sculptures: stripped, film: [{ id: 'film', title: 'Film', stops: FILM }], opening: [{ id: 'opening', title: 'Opening hour', hour: bundledContent().opening }], listings: [], makers: [], exhibitions: [exhibitionRow(SITE)] },
  }
}
