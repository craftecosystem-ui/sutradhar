/** What The Carved Mountain has: its plan (world/plan.ts), its collection, its film and walk, and the rules its studio shows. */
import { ENGLISH } from '../src/stone/i18n/core'
import { LANGUAGES } from '../src/stone/i18n/languages'
import { FILM_MAX, RANGE, TEXT_MAX } from '../src/stone/content/check'
import { FILM_STOPS } from '../src/stone/content/film'
import { ceilingAt, standing } from '../src/stone/content/fit'
import { bundledPieces, missingModels } from '../src/stone/content/seed'
import { LICENSES } from '../src/stone/content/types'
import { AVAILABILITY, CATEGORIES, CURRENCIES, LIMITS } from '../src/stone/market/types'
import { placesFor, staying, wordsAt } from '../src/stone/tour/stops'
import { outline } from '../src/stone/world/outline'
import { LAYOUT, RIM, RING, SLOTS, ZONES, zoneAt } from '../src/stone/world/plan'
import { SITE } from '../src/site'
import { exhibitionRow, exhibitionsType, makersType, option, without } from './facts-gallery.mjs'
import { wound } from './rings.mjs'

const STANDS = { plinth: 'Plinth', low: 'Low base', floor: 'On the floor', wall: 'Against the wall', altar: 'Altar' }
const LICENCE = { CC0: 'Free to use. No credit required, but we give it.', 'CC BY 4.0': 'Free to use with credit and a link to the original.', Workshop: 'Made or lent by the workshop, shown with its permission.' }
const HOURS = [option('day', 'Day'), option('gold', 'Evening'), option('night', 'Night')]
const UPPER = { upper: ['upper', RING.up], rim: ['rim', RIM.y] }
const mm = (v) => Math.round(v * 1000) / 1000 + 0
const text = (path, label, control, group, extra = {}) => ({ path, label, control, group, ...extra })
const words = (path, label, group, extra = {}) => text(path, label, 'text', group, { maxLength: TEXT_MAX[path], ...extra })
const span = (k) => ({ min: RANGE[k][0], max: RANGE[k][1] })

export default function facts({ at }) {
  const engine = (t) => at('src/stone/engine/engine.ts', t), own = bundledPieces(), leftOver = []
  at('src/server/contentStore.ts', "Only an admin can lift a hold.") // the one rule of the gate that is not in src/stone
  for (const k of ['grey', 'mount']) {
    const with_ = own.filter((p) => p[k] !== undefined).map((p) => p.id)
    if (with_.length) leftOver.push({ what: `sculptures: ${k}`, why: `The build sets it for ${with_.join(', ')}, but the museum's own check drops it when one of them is saved${k === 'mount' ? ', so the bronze cup that holds it goes' : ''}.` })
  }
  const stripped = own.map((p) => without(p, 'grey', 'mount'))
  const types = [
    { id: 'sculptures', name: 'Sculpture', plural: 'Sculptures', store: { table: 'content_items', collection: 'objects', kind: 'stone-piece' }, many: true, of: 'exhibition', shows: 'release', titlePath: 'title', standPath: 'slot', bundled: own.length,
      blank: { kind: 'stone-piece', title: '', place: '', date: '', material: '', text: '', slot: '', height: 1.4, model: '', credit: '', confirmed: false, visible: true },
      kept: [{ path: 'kind', why: 'Says that the row is a sculpture of this museum.' }],
      fields: [
        words('title', 'Title', 'Label', { required: true }), words('text', 'Story', 'Words', { help: 'Two or three sentences read best on the wall.' }), words('place', 'Place', 'Label'), words('date', 'Date', 'Label'), words('material', 'Material', 'Label', { help: 'Only stone is shown here.' }),
        text('confirmed', 'These facts are confirmed', 'switch', 'Label', { help: 'By the lending museum, the scanner, or the workshop.' }),
        text('model', '3D model', 'file', 'Model', { accept: 'model', required: true, help: 'A GLB file with its textures inside, under 60 MB.' }),
        text('license', 'Licence', 'choice', 'Rules', { required: true, options: LICENSES.map((v) => ({ value: v, label: v, help: LICENCE[v] })) }), words('credit', 'Credit', 'Rules', { required: true }), words('source', 'Link to the original', 'Rules', { help: 'Begins with https://. CC BY needs it.' }),
        text('slot', 'Stands at', 'stand', 'Place', { required: true }),
        text('height', 'Height as shown', 'number', 'Place', { required: true, unit: 'm', step: 0.05, ...span('height') }), text('real', 'Real height', 'number', 'Place', { unit: 'm', step: 0.01, ...span('real'), help: 'Only if the source states it.' }),
        text('turn', 'Turn', 'slider', 'Place', { unit: '°', step: 1, ...span('turn'), inherited: { from: 'stand', value: 0, says: 'the way the stand faces', readBy: [engine('pc.turn ?? 0')] } }),
        text('light', 'Light', 'slider', 'Light', { step: 0.05, ...span('light'), inherited: { from: 'room', value: 1, says: 'the light of its room', readBy: [engine('q.piece.light ?? 1')] } }),
        text('warmth', 'Warmth of its light', 'slider', 'Light', { unit: 'K', step: 100, ...span('warmth'), inherited: { from: 'room', says: 'the colour of the lamps in its room', readBy: [engine('q.piece.warmth ? kelvin')] } }),
        text('polish', 'Polish', 'slider', 'Model', { step: 0.01, ...span('polish'), inherited: { from: 'museum', value: 0.08, readBy: [engine('pc.polish ?? 0.08')] } }),
        text('tint', 'Stone colour', 'colour', 'Model', { help: 'For scans that came without colour.', inherited: { from: 'model', says: 'the model’s own colours', readBy: [engine("pc.tint ?? '#ffffff'")] } }),
        text('visible', 'On show', 'switch', 'Rules', { help: 'Off keeps it in the studio only. Visitors see the change at the next release.' }), text('held', 'On hold', 'switch', 'Rules', { staffOnly: true, help: 'For a piece whose material or rights are in doubt. Anybody may put it on hold; only an admin can lift it.' }),
        text('releaseNote', 'Why the hold can be lifted', 'longtext', 'Rules', { staffOnly: true, maxLength: TEXT_MAX.releaseNote, help: 'Who confirmed what it is made of, and how.' }),
        text('dims', 'Measured size of the model', 'json', 'Model', { staffOnly: true, readOnly: true, help: 'Width, height and depth in metres, triangles and bytes. Measured by the server from an uploaded file, never typed.' }),
      ] },
    { id: 'film', name: 'Film', plural: 'Film', store: { table: 'content_items', collection: 'stone-settings', id: 'film' }, kept: [{ path: 'title', why: 'What the studio calls the record.' }], many: false, of: 'exhibition', shows: 'release', titlePath: 'title', bundled: 1, fields: [
      text('stops', 'Stops', 'list', 'Words', { required: true, help: `Between 2 and ${FILM_MAX}. The first is at 0 seconds.`, readBy: [at('src/stone/engine/film.ts', 'KEYS[KEYS.length - 1].t')] }),
      text('stops[].t', 'At', 'number', 'Rules', { required: true, unit: 's', min: 0, max: 1800, step: 0.5 }), text('stops[].p', 'Camera', 'point', 'Place', { required: true, unit: 'm', min: -400, max: 400 }), text('stops[].l', 'Looks at', 'point', 'Place', { required: true, unit: 'm', min: -400, max: 400 }),
      text('stops[].say', 'Spoken line', 'text', 'Words', { maxLength: 240 }),
      // since the lines have lasting names
      ...(FILM_STOPS.some((s) => s.id) ? [text('stops[].id', 'Lasting name of the line', 'text', 'Words', { maxLength: 40, help: 'Its translations are kept under this name, wherever the line stands.' })] : []),
      text('stops[].hour', 'Hour turns to', 'choice', 'Light', { options: HOURS, readBy: [at('src/stone/engine/film.ts', 'KEYS[k].hour')] }),
    ] },
    { id: 'opening', name: 'Opening hour', plural: 'Opening hour', store: { table: 'content_items', collection: 'stone-settings', id: 'opening' }, kept: [{ path: 'title', why: 'What the studio calls the record.' }], many: false, of: 'exhibition', shows: 'release', settingsOnly: true, titlePath: 'title', bundled: 1, fields: [text('hour', 'The hour a visit begins in', 'choice', 'Light', { required: true, options: [option('local', 'The visitor’s own'), ...HOURS], readBy: [at('src/stone/ui/StoneApp.tsx', 'content.opening ===')] })] },
    { id: 'introduction', name: 'Introduction', plural: 'Introduction', store: { table: 'exhibitions', column: 'exhibition_text' }, many: false, of: 'exhibition', shows: 'release', settingsOnly: true, titlePath: 'title', kept: [{ path: 'kicker', why: 'The server asks for this text; the museum does not show it.' }], blank: { kicker: '', title: '', subtitle: '', intro: '' }, fields: [
      text('title', 'Title on the first page', 'text', 'Words', { help: 'In English. Empty: the museum’s name.', readBy: [at('app/page.tsx', 'ours?.title')] }), text('subtitle', 'Line under the title', 'text', 'Words', { help: 'In English. Empty: the museum’s own line.', readBy: [at('app/page.tsx', 'ours?.subtitle')] }),
      text('intro', 'Introduction of the guide', 'longtext', 'Words', { help: 'In English. Empty: the museum’s own.', readBy: [at('app/guide/page.tsx', 'texts?.intro')] }),
    ] },
    { id: 'listings', name: 'Listing in the Bazaar', plural: 'Bazaar', store: { table: 'market_listings' }, many: true, of: 'museum', shows: 'own', titlePath: 'title', picturePath: 'photos', bundled: 0, blank: { title: '', description: '', category: 'sculpture', photos: [], material: '', size: '', confirmed: false, availability: 'ask', leadTime: '' }, fields: [
      text('title', 'Title', 'text', 'Label', { required: true, maxLength: LIMITS.title }), text('description', 'Description', 'longtext', 'Words', { required: true, maxLength: LIMITS.description, help: 'Say only what can be seen, or what the workshop has confirmed.' }), text('category', 'Kind', 'choice', 'Label', { required: true, options: CATEGORIES.map((c) => option(c.id, c.label)) }),
      text('piece', 'Piece in the collection', 'item', 'Model', { to: 'sculptures', help: 'Gives the 3D model.' }), text('photos', 'Photographs', 'list', 'Media', { help: `At most ${LIMITS.photos}.` }), text('photos[].src', 'Photograph', 'file', 'Media', { accept: 'image', required: true }), text('photos[].alt', 'What it shows, in words', 'text', 'Media', { required: true, maxLength: LIMITS.alt }),
      text('price.minor', 'Price, in the smallest coin (paise, cents)', 'number', 'Rules', { min: 1, step: 1, help: 'Leave empty for “Price on request”.' }), text('price.currency', 'Currency', 'choice', 'Rules', { options: CURRENCIES.map((c) => option(c, c)) }), text('guide', 'The price is only a guide', 'switch', 'Rules', { help: 'Visitors see “About”, and nobody can pay it.' }),
      text('availability', 'Availability', 'choice', 'Rules', { required: true, options: AVAILABILITY.map((a) => option(a.id, a.label)) }), text('leadTime', 'Lead time', 'text', 'Label', { maxLength: LIMITS.leadTime, help: 'For example “About six weeks”.' }), text('material', 'Stone', 'text', 'Label', { maxLength: LIMITS.material }), text('size', 'Size', 'text', 'Label', { maxLength: LIMITS.size, help: 'Its real size, not the height it is shown at in the museum.' }),
      text('confirmed', 'The workshop has confirmed the stone and the size', 'switch', 'Rules', { help: 'Visitors see them only when this is on.' }), text('maker', 'Maker', 'item', 'Label', { to: 'makers' }),
    ] },
    { ...makersType(), bundled: 0 }, exhibitionsType(false),
  ]
  const of = (type, path) => without(types.find((t) => t.id === type).fields.find((f) => f.path === path), 'required')
  const settings = [
    { ...of('opening', 'hour'), id: 'opening-hour', heading: 'Light and hours', type: 'opening' },
    ...['title', 'subtitle', 'intro'].map((p) => ({ ...of('introduction', p), id: `introduction-${p}`, heading: 'Words at the door', type: 'introduction' })),
  ]

  const zoneOf = Object.fromEntries(LAYOUT.rooms.map((r) => [r.id, r.zone])), parts = (z) => LAYOUT.rooms.filter((r) => r.zone === z)
  const level = (z) => UPPER[z] ?? ['ground', 0]
  const rooms = ZONES.map((z) => {
    const list = parts(z.id), heights = [...new Set(list.map((r) => r.h))]
    return {
      id: z.id, name: z.name, line: z.line, level: level(z.id)[0], floor: z.floor, outline: list.flatMap((r) => outline(r.shape).rings().map((ring, i) => wound(ring.map((p) => p.map(mm)), i > 0))),
      ...(heights.length === 1 && heights[0] ? { height: mm(heights[0]) } : {}), ...(list[0].h === undefined ? { outdoors: true } : {}), arrive: { x: z.arrive[0], z: z.arrive[1], yaw: z.arrive[2] },
    }
  })
  const doors = LAYOUT.doors.filter((d) => zoneOf[d.a] !== zoneOf[d.b]).map((d) => ({ between: [zoneOf[d.a], zoneOf[d.b]], at: [mm((d.p[0] + d.q[0]) / 2), mm((d.p[1] + d.q[1]) / 2)], width: mm(d.w), ...(d.h ? { height: mm(d.h) } : {}) }))
  for (const s of LAYOUT.stairs ?? []) if (zoneOf[s.a] !== zoneOf[s.b]) doors.push({ between: [zoneOf[s.a], zoneOf[s.b]], at: s.c.map(mm), ...(s.w ? { width: mm(s.w) } : {}), kind: 'stair' })
  doors.push({ between: ['ring', 'rim'], at: RIM.door.map(mm), kind: 'jump' })
  const count = {}
  const stands = SLOTS.map((s) => {
    const room = ZONES.find((z) => z.id === s.zone).name, n = (count[s.zone] = (count[s.zone] ?? 0) + 1), free = ceilingAt(s) - s.y - 0.05
    return { id: s.id, name: `${room} ${n}`, room: s.zone, at: [s.x, s.y, s.z].map(mm), yaw: ((Math.round(s.yaw * 10) / 10) % 360 + 360) % 360, kind: s.stand, radius: mm(s.r), ...(Number.isFinite(free) && free > 0 ? { tallest: mm(Math.min(free, RANGE.height[1])) } : {}), fits: ['sculptures'] }
  })
  const shown = own.filter((p) => p.visible && !p.held), tongue = { room: (z) => ENGLISH.rooms[z], station: (id) => ENGLISH.stations[id], work: (p) => p }
  const walk = placesFor(shown, standing(shown)).map((p, i) => {
    const w = wordsAt(p, shown, tongue), [x, z, yaw, pitch] = p.pose
    return { id: `stop-${i + 1}`, title: w.title, text: w.text, room: p.zone, stays: mm(staying(w.text)), stand: { x: mm(x), z: mm(z), yaw: mm(yaw), ...(typeof pitch === 'number' ? { pitch: mm(pitch) } : {}) }, ...(p.piece ? { shows: { type: 'sculptures', id: p.piece } } : {}) }
  })
  const link = [at('src/stone/ui/session.ts', "h.get('object')")]
  if (missingModels().length) leftOver.push({ what: `sculptures without a model: ${missingModels().join(', ')}`, why: 'They are in the collection’s list, but their models are not in this build, so the museum leaves them out.' })
  leftOver.push(
    { what: 'Translations of sculptures, rooms and film', why: 'They are files in the museum’s code (src/stone/i18n), not in its records. A change to an English text leaves its translations as they were.' },
    { what: 'The guided walk', why: 'Its stops are written in the museum’s code (src/stone/tour/stops.ts); they are listed here to be looked at.' },
    { what: 'A second stand for the same work', why: 'Which works stand twice is written in the museum’s code (src/stone/world/twins.ts).' },
    { what: 'A place off the middle of its stand, a period on show, a visitor’s lamp, looking closely', why: 'The museum reads no such field of a sculpture: a work stands in the middle, is shown or not, and every work can be looked at closely with a lamp.' },
    { what: 'Accent colour', why: 'The museum does not read the exhibition’s colours.' },
    { what: 'How long visits are counted', why: 'It is kept in the shared table “meta”, with the museum’s own studio, and does not change what visitors see.' },
  )
  return {
    name: SITE.defaultExhibitionTitle, names: { short: SITE.shortName, full: SITE.name }, craft: 'Stone carving', state: 'live', address: 'https://carved-mountain.vercel.app',
    publishing: { mode: 'release', releases: { collection: 'stone-releases', live: { collection: 'stone-state', id: 'live' }, kept: 60 } },
    languages: LANGUAGES.map(({ id, name, native, dir, shown, draft }) => ({ id, name, native, dir, shown, ...(draft ? { draft } : {}) })),
    exhibitions: [{ id: SITE.defaultExhibitionId, slug: SITE.defaultExhibitionId, title: SITE.defaultExhibitionTitle, subtitle: SITE.defaultExhibitionSubtitle, isDefault: true }],
    types, settings, levels: [{ id: 'ground', name: 'Ground floor', y: 0 }, { id: 'upper', name: 'Upper Walk', y: RING.up }, { id: 'rim', name: 'The Rim', y: RIM.y }], rooms, doors, stands,
    standKinds: Object.entries(STANDS).map(([id, name]) => ({ id, name })),
    walks: [
      { id: 'film', name: 'Film', kind: 'film', type: 'film', stops: FILM_STOPS.map((s, i) => ({ id: `film-${i + 1}`, title: s.say ?? `Stop ${i + 1}`, ...(s.say ? { text: s.say } : {}), room: zoneAt(s.p[0], s.p[2], s.p[1]), t: s.t, eye: s.p, looksAt: s.l, ...(s.hour ? { hour: s.hour } : {}) })), readBy: [at('src/stone/engine/film.ts', 'KEYS[KEYS.length - 1].t')] },
      { id: 'walk', name: 'Guided walk', kind: 'walk', stops: walk },
    ],
    links: [{ opens: 'gallery', pattern: '/gallery{exhibition}' }, { opens: 'room', pattern: '/gallery{exhibition}#zone={id}', readBy: [at('src/stone/ui/session.ts', "h.get('zone')")] }, { opens: 'sculptures', pattern: '/gallery{exhibition}#object={id}', readBy: link }, { opens: 'listings', pattern: '/bazaar/{id}', readBy: [at('app/bazaar/[id]/page.tsx', 'listingIn(')] }, { opens: 'makers', pattern: '/makers/{id}' }],
    leftOver,
    content: { sculptures: stripped, film: [{ id: 'film', title: 'Film', stops: FILM_STOPS }], opening: [{ id: 'opening', title: 'Opening hour', hour: 'local' }], listings: [], /* its server leaves the bundled ones out: they are the other museums’ people */ makers: [], exhibitions: [exhibitionRow(SITE)] },
  }
}
