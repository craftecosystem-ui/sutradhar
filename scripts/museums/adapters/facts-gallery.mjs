/** What the hand block and clay museums have, read from their own lists: the studio's form (src/admin/fields.ts), the building (config/layout.ts), the seed. */
import { FIELDS, KIND_IDS, KIND_LABELS, LANGS, propSchemasOf, template } from '../src/admin/fields'
import { COLLECTIONS } from '../src/admin/pages/content/model'
import { SURFACES, WALLS, ZONES, zoneAt } from '../src/museum/config/layout'
import { BUNDLED_TOUR_STOPS, TOUR } from '../src/museum/config/tour'
import { bundledContent } from '../src/museum/content/content'
import { ARTISANS } from '../src/museum/content/artisans'
import { KIND_SCHEMAS } from '../src/museum/models/propSchemas'
import { SITE } from '../src/site'
import { doorsBetween } from './doors.mjs'
import { wound } from './rings.mjs'
import { LABELS, OF_KIND, OPTIONS, PROPS } from './words-gallery.mjs'

export const OTHERS = LANGS.map((l) => l.id)
const human = (k) => { const s = String(k).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1) }
export const option = (value, label) => ({ value, label: label ?? OPTIONS[value] ?? (value === '' ? 'None' : human(value)) })

const CONTROL = { text: 'text', textarea: 'longtext', number: 'number', checkbox: 'switch', select: 'choice', media: 'file', frame: 'choice', kv: 'pairs', lines: 'lines', vec3: 'point', color: 'colour', surface: 'stand', at: 'number', ref: 'item' }
const GROUP = { title: 'Label', kicker: 'Label', tradition: 'Label', artisan: 'Label', artisanId: 'Label', region: 'Label', material: 'Label', technique: 'Label', year: 'Label', metadata: 'Label', description: 'Words', context: 'Words', body: 'Words', steps: 'Words', alt: 'Words', hero: 'Rules', placeholder: 'Rules', interactive: 'Rules', inspectable: 'Rules', loop: 'Rules', playback: 'Rules', maxWidth: 'Place', maxHeight: 'Place', physicalWidth: 'Place', exhibitId: 'Label', artworkId: 'Label', zone: 'Place', kind: 'Model', model: 'Model', modelScale: 'Model', frame: 'Model', inkColor: 'Model', placeholderMotif: 'Model', icon: 'Media' }
const TO = { artisan: 'makers', artworks: 'artworks', exhibits: 'exhibits' }
export const without = (v, ...keys) => Object.fromEntries(Object.entries(v).filter(([k]) => !keys.includes(k)))
const unitOf = (label) => /\s*\((m|°)\)\s*$/.exec(label)?.[1]

function fieldOf(f) {
  const unit = unitOf(f.label), control = f.path === 'zone' ? 'room' : CONTROL[f.type]
  return {
    path: f.path, label: LABELS[f.path] ?? f.label.replace(/\s*\((m|°|\[.*?\].*)\)\s*$/, ''), control,
    group: GROUP[f.path] ?? { Details: 'Label', Media: 'Media', Placement: 'Place', Display: f.type === 'number' ? 'Place' : 'Model', Flags: 'Rules', Metadata: 'Label' }[f.group],
    help: f.hint, required: f.required, step: f.step, unit, accept: f.accept,
    ...(control === 'choice' ? { options: f.options.map((v) => option(v, f.optionLabels?.[v])) } : {}),
    ...(f.ref ? { to: TO[f.ref] } : {}),
  }
}
/** One setting of a built-in model, as a field. */
export function propField(kind, p) {
  const [label, unit] = OF_KIND[kind]?.[p.key] ?? PROPS[p.key] ?? [], own = p.label && unitOf(p.label)
  const ends = p.min !== undefined && p.max !== undefined
  return {
    path: `props.${p.key}`, label: p.label?.replace(/\s*\((m|°)\)\s*$/, '') ?? label ?? human(p.key), unit: own ?? (p.label ? undefined : unit), help: p.help,
    control: { number: ends ? 'slider' : 'number', bool: 'switch', text: p.multiline ? 'longtext' : 'text', color: 'colour', select: 'choice', media: 'file' }[p.type],
    group: /^(colorK|intensity|light|shaft|glow|flicker|dimTo)/.test(p.key) ? 'Light' : /^(title|kicker|caption|cardT)/.test(p.key) ? 'Words' : 'Model',
    min: p.min, max: p.max, step: p.step, accept: p.accept, ...(p.type === 'select' ? { options: p.options.map((v) => option(v)) } : {}),
    ...(p.default !== undefined ? { inherited: { from: 'kind', value: p.default } } : {}),
  }
}

/** Fields the museum stores and reads, but which its form leaves to the raw text: [collection, field, what reads it]. */
const MORE = [
  ['artworks', { path: 'spotlight.enabled', label: 'Has its own light', control: 'switch', group: 'Light', inherited: { from: 'museum', value: true } }, 'spotlight\\?\\.enabled'],
  ['artworks', { path: 'spotlight.intensity', label: 'Strength of its light', control: 'number', group: 'Light', inherited: { from: 'museum', says: 'the same as every picture' } }, 'spotlight\\?\\.intensity'],
  ['artworks', { path: 'spotlight.spread', label: 'Width of its light', control: 'number', group: 'Light', help: '1 just covers the frame.', inherited: { from: 'museum', value: 1 } }, 'spotlight\\?\\.spread'],
  ['artworks', { path: 'label', label: 'Has its own label on the wall', control: 'switch', group: 'Label', help: 'Off where several works share one label.', inherited: { from: 'museum', value: true } }, 'config\\.label !== false'],
  ['exhibits', { path: 'placeholderSize', label: 'Size of the stand-in: width and height in metres', control: 'json', group: 'Model' }, 'placeholderSize'],
  ['videos', { path: 'curveDeg', label: 'Bend of a curved screen', control: 'number', group: 'Model', unit: '°', when: { path: 'screen', in: ['curved'] }, inherited: { from: 'museum', value: 30 } }, 'curveDeg'],
  ['videos', { path: 'audio.mode', label: 'Sound', control: 'choice', group: 'Media', options: [option('spatial', 'From the screen'), option('surround', 'All round the room'), option('none', 'Silent')] }, 'audio\\.mode'],
  ['videos', { path: 'audio.volume', label: 'Loudness', control: 'slider', group: 'Media', min: 0, max: 1, step: 0.05 }, 'audio\\.volume'],
  ['videos', { path: 'audio.refDistance', label: 'Full loudness within', control: 'number', group: 'Media', unit: 'm' }, 'refDistance'],
  ['videos', { path: 'audio.rolloff', label: 'How fast it fades with distance', control: 'number', group: 'Media' }, 'rolloff'],
  ['videos', { path: 'audio.maxDistance', label: 'Fades until', control: 'number', group: 'Media', unit: 'm' }, 'maxDistance'],
  ['videos', { path: 'audio.speakers', label: 'Places of the loudspeakers', control: 'json', group: 'Media', when: { path: 'audio.mode', in: ['surround'] } }, 'audio\\.speakers'],
  ['videos', { path: 'audio.channels', label: 'Channels in the file', control: 'choice', group: 'Media', options: [option(2, 'Two'), option(6, 'Six (5.1)'), option(8, 'Eight (7.1)')], inherited: { from: 'model', says: 'what the file says' } }, 'audio\\.channels'],
  ['videos', { path: 'audio.reverb', label: 'Echo of the room', control: 'slider', group: 'Media', min: 0, max: 1, step: 0.01 }, 'audio\\.reverb'],
  ['videos', { path: 'lightSpill', label: 'The screen lights the room', control: 'switch', group: 'Light', inherited: { from: 'field', path: 'screen', says: 'only a curved screen does' } }, 'lightSpill'],
  ['videos', { path: 'activationDistance', label: 'Plays when somebody is within', control: 'number', group: 'Rules', unit: 'm', when: { path: 'playback', in: ['proximity', 'click'] } }, 'activationDistance'],
  ['videos', { path: 'zone', label: 'Plays while somebody is in', control: 'room', group: 'Rules' }, 'cfg\\.zone'],
  ['videos', { path: 'kind', label: 'Hangs or stands', control: 'choice', group: 'Place', options: [option('wall', 'On the wall'), option('portrait', 'On a stand of its own, upright')], inherited: { from: 'museum', value: 'wall' } }, "cfg\\.kind === 'portrait'"],
  ['videos', { path: 'stand.x', label: 'Its stand, east', control: 'number', group: 'Place', unit: 'm', help: 'When there is a stand, it is used and not the wall.' }, '\\.stand\\b'],
  ['videos', { path: 'stand.z', label: 'Its stand, south', control: 'number', group: 'Place', unit: 'm' }, '\\.stand\\b'],
  ['videos', { path: 'stand.rotationDeg', label: 'Its stand turned by', control: 'number', group: 'Place', unit: '°', help: '0 looks south.' }, '\\.stand\\b'],
  ['videos', { path: 'cropAspect', label: 'Width of the upright picture for a height of 1', control: 'number', group: 'Media', when: { path: 'kind', in: ['portrait'] }, inherited: { from: 'museum', value: 0.5625 } }, 'cropAspect'],
  ['objects', { path: 'height', label: 'Height', control: 'number', group: 'Place', unit: 'm', inherited: { from: 'kind', says: 'the height of its built-in model' } }, 'config\\.height'],
  ['objects', { path: 'footprint', label: 'Room it takes on the floor: along x and z in metres', control: 'json', group: 'Place', help: 'Without it visitors walk through it.' }, '\\.footprint'],
  ['objects', { path: 'artisanId', label: 'Maker', control: 'item', to: 'makers', group: 'Label' }, '\\.artisanId'],
  ['objects', { path: 'links', label: 'Links in its panel', control: 'list', group: 'Words' }, '\\.links\\b'],
  ['objects', { path: 'links[].label', label: 'Words of the link', control: 'text', group: 'Words' }, '\\.links\\b'],
  ['objects', { path: 'links[].href', label: 'Where it leads', control: 'text', group: 'Words', help: 'Without it the link is not shown.' }, '\\.links\\b'],
  ['objects', { path: 'links[].note', label: 'Note beside it', control: 'text', group: 'Words' }, '\\.links\\b'],
  ['objects', { path: 'credit.author', label: 'Credit: who made the model', control: 'text', group: 'Label' }, 'credit\\??\\.author'],
  ['objects', { path: 'credit.source', label: 'Credit: where it is from', control: 'text', group: 'Label' }, 'credit\\??\\.source'],
  ['objects', { path: 'credit.license', label: 'Credit: licence', control: 'text', group: 'Label' }, 'credit\\??\\.license'],
  ['objects', { path: 'credit.title', label: 'Credit: name of the model', control: 'text', group: 'Label' }, 'credit\\??\\.title'],
  ['objects', { path: 'credit.licenseUrl', label: 'Credit: address of the licence', control: 'text', group: 'Label' }, 'credit\\??\\.licenseUrl'],
]

const text = (path, label, control, group, extra = {}) => ({ path, label, control, group, ...extra })
const told = (path) => ({ translations: { path: path.replace(/([^.[\]]+)$/, 'i18n.{lang}.$1'), languages: OTHERS } })

/** A room's outline from its shape or, without one, its rectangle. */
function rings(z) {
  const arc = (s, r, back) => { const n = Math.max(2, Math.ceil((s.a1 - s.a0) / (Math.PI / 45))); const l = Array.from({ length: n + 1 }, (_, i) => { const a = s.a0 + ((s.a1 - s.a0) * i) / n; return [s.cx + r * Math.cos(a), s.cz + r * Math.sin(a)] }); return back ? l.reverse() : l }
  const of = (s) => {
    if (s.kind === 'union') return s.parts.flatMap(of)
    if (s.kind === 'poly') return [wound(s.points), ...(s.holes ?? []).map((h) => wound(h, true))]
    const whole = s.a1 - s.a0 >= Math.PI * 2 - 1e-9
    if (whole) return [wound(arc(s, s.r1).slice(0, -1)), ...(s.r0 > 0 ? [wound(arc(s, s.r0).slice(0, -1), true)] : [])]
    return [wound([...arc(s, s.r1), ...(s.r0 > 0 ? arc(s, s.r0, true) : [[s.cx, s.cz]])])]
  }
  if (z.shape) return of(z.shape)
  const { minX, maxX, minZ, maxZ } = z.rect
  return [wound([[minX, minZ], [maxX, minZ], [maxX, maxZ], [minX, maxZ]])]
}
const mm = (v) => Math.round(v * 1000) / 1000 + 0
export const compass = (nx, nz) => { const d = (Math.atan2(nx, -nz) * 180) / Math.PI; return Math.round((((d % 360) + 360) % 360) * 10) / 10 % 360 }

export function galleryFacts({ at, find }, { levelOf = () => ({ level: 'ground', floor: 0 }), outdoors = (z) => z.outdoor === true } = {}) {
  const leftOver = [], own = bundledContent()
  /** Hour and music at a stop, where the museum plays them and its server keeps them when a walk is saved. */
  const cues = () => {
    const has = (file, ...any) => { for (const x of any) { try { return at(file, x) } catch { /* this museum says it otherwise, or not at all */ } } return null }
    if (!has('src/server/handlers/content.ts', 'cleanCue(s.cue)', 's.cue.time')) return []
    const engine = 'src/museum/tour/engine.ts', hour = has(engine, 'stop.cue?.time', 'TIME_OF[c.time]'), music = has(engine, 'stop.cue?.music')
    return [
      ...(hour ? [text('stops[].cue.time', 'Hour from this stop on', 'choice', 'Rules', { options: [['morning', 'Morning'], ['midday', 'Midday'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']].map(([v, l]) => option(v, l)), help: 'Without one it stays as it is.', readBy: [hour] })] : []),
      ...(music ? [text('stops[].cue.music', 'Music on the way to this stop', 'choice', 'Rules', { options: [['drone', 'Drone'], ['water', 'Water'], ['pulse', 'Pulse'], ['air', 'Air'], ['fire', 'Fire'], ['coda', 'Close']].map(([v, l]) => option(v, l)), help: 'Without one it goes on as it is.', readBy: [music] })] : []),
    ]
  }
  const types = Object.keys(FIELDS).map((c) => {
    const meta = COLLECTIONS.find((x) => x.id === c), fields = []
    for (const f of FIELDS[c]) {
      const tr = /^i18n\.([a-z]+)\.(.+)$/.exec(f.path)
      if (tr) { const base = fields.find((x) => x.path === tr[2]); (base.translations ??= { path: `i18n.{lang}.${tr[2]}`, languages: [] }).languages.push(tr[1]) }
      else if (f.type !== 'props') fields.push(fieldOf(f))
    }
    for (const [of, f, pattern] of MORE) {
      if (of !== c) continue
      const seen = find(pattern)
      if (seen) fields.push({ ...f, readBy: [seen] })
      else if (own[c].some((x) => f.path.replace('[]', '').split('.').reduce((v, k) => v?.[k], x) !== undefined)) leftOver.push({ what: `${c}: ${f.path}`, why: 'The build stores it, but nothing in the museum reads it.' })
    }
    if (c === 'objects') for (const kind of KIND_IDS) for (const p of propSchemasOf(kind)) {
      const common = !KIND_SCHEMAS[kind]?.props.some((x) => x.key === p.key)
      if (common && kind !== KIND_IDS[0]) continue // the ones every object may have, once
      const word = `(\\.|')${p.key}\\b`, seen = p.key === 'layoutEpoch' ? at('src/museum/content/content.ts', 'layoutEpoch') : find(`\\w+\\((config|obj|o|c|item|props|p)(\\.props)?, '${p.key}'|[pP]rops(\\([^)]*\\))?\\??\\.${p.key}\\b`, { having: [`'${kind}'`] })
      // nearly all are read as num(config, 'width') or props.width. One that is read in some other way is offered without a line
      if (!seen && !find(word)) { leftOver.push({ what: `objects: props.${p.key}`, why: `The museum's form offers it for “${KIND_LABELS[kind] ?? kind}”, but nothing in the museum reads it.` }); continue }
      fields.push({ ...propField(kind, p), ...(common ? {} : { when: { path: 'kind', in: [kind] } }), ...(seen ? { readBy: [seen] } : {}) })
    }
    const wall = fields.some((f) => f.path === 'placement.surface')
    return {
      id: c, name: human(meta.singular), plural: meta.label, store: { table: 'content_items', collection: c }, many: true, of: 'exhibition', shows: 'at-once', titlePath: 'title',
      ...(c === 'artworks' ? { picturePath: 'image' } : c === 'videos' ? { picturePath: 'poster' } : {}), ...(wall ? { standPath: 'placement.surface' } : { roomPath: 'zone' }),
      fields, blank: { ...without(template(c, 'new', own[c]), 'id'), title: '' }, bundled: own[c].length,
    }
  })
  // what single works of the build carry beyond the form: kept when they are saved, but nothing here can change it
  const kinds = new Map()
  for (const o of own.objects) for (const k of Object.keys(o.props ?? {})) if (!propSchemasOf(o.kind).some((p) => p.key === k)) kinds.set(k, (kinds.get(k) ?? new Set()).add(o.kind))
  for (const [k, of] of [...kinds].sort(([a], [b]) => (a < b ? -1 : 1))) leftOver.push({ what: `objects: props.${k}`, why: `Objects of the build have it (${[...of].sort().join(', ')}), but the museum's form does not offer it. It is kept when they are saved.` })
  const framed = own.artworks.filter((a) => typeof a.frame === 'object')
  if (framed.length) for (const k of [...new Set(framed.flatMap((a) => Object.keys(a.frame)))].sort()) leftOver.push({ what: `artworks: frame.${k}`, why: `${framed.length} works of the build have a frame of their own making, but the museum's form offers only the ready ones. Choosing one of those replaces it.` })
  const words = (path) => ({ readBy: [at('src/museum/materials/wallGraphics.ts', `T.${path}`)] })
  types.push(
    { id: 'introduction', name: 'Introduction', plural: 'Introduction', store: { table: 'exhibitions', column: 'exhibition_text' }, many: false, of: 'exhibition', shows: 'at-once', settingsOnly: true, titlePath: 'title', bundled: 1, fields: [
      text('kicker', 'Line above the title', 'text', 'Words', { ...told('kicker'), ...words('kicker') }), text('title', 'Title on the wall and at the door', 'text', 'Words', { ...told('title'), ...words('title') }),
      text('subtitle', 'Line under the title', 'text', 'Words', { ...told('subtitle'), ...words('subtitle') }), text('intro', 'Introduction', 'longtext', 'Words', { ...told('intro'), ...words('intro') }),
    ] },
    { id: 'welcome', name: 'Welcome', plural: 'Welcome', store: { table: 'exhibitions', column: 'welcome' }, many: false, of: 'exhibition', shows: 'at-once', settingsOnly: true, titlePath: 'title', bundled: 1, fields: [
      text('title', 'Title of the welcome', 'text', 'Words', { ...told('title'), readBy: [at('app/guide/page.tsx', "content.welcome, 'title'")] }), text('body', 'Welcome', 'longtext', 'Words', { ...told('body'), readBy: [at('app/guide/page.tsx', "content.welcome, 'body'")] }),
    ] },
    { id: 'tour', name: 'Guided tour', plural: 'Guided tour', store: { table: 'exhibitions', column: 'tour', wrap: 'stops' }, many: false, of: 'exhibition', shows: 'at-once', blank: { stops: [] }, bundled: 1, fields: [
      text('stops', 'Stops', 'list', 'Words', { help: 'At most 80. Without any the museum gives its own tour.', readBy: [at('src/museum/content/content.ts', 'TOUR_OVERRIDE.stops =')] }),
      text('stops[].id', 'Id', 'text', 'Rules', { required: true }), text('stops[].place', 'Where one is', 'text', 'Label', { required: true, maxLength: 120, ...told('stops[].place') }), text('stops[].title', 'Title', 'text', 'Label', { required: true, maxLength: 200, ...told('stops[].title') }),
      text('stops[].text', 'What is said', 'longtext', 'Words', { maxLength: 4000, ...told('stops[].text') }),
      text('stops[].view.x', 'Stands at, east', 'number', 'Place', { required: true, unit: 'm', min: -200, max: 200, step: 0.1 }), text('stops[].view.z', 'Stands at, south', 'number', 'Place', { required: true, unit: 'm', min: -200, max: 200, step: 0.1 }),
      text('stops[].view.yawDeg', 'Looks towards', 'number', 'Place', { required: true, unit: '°', step: 1, help: '0 is north, 90 east.' }), text('stops[].view.pitchDeg', 'Looks up or down', 'slider', 'Place', { unit: '°', min: -90, max: 90, step: 1 }),
      text('stops[].dwellSec', 'Stays', 'slider', 'Rules', { unit: 's', min: 1, max: 600, step: 1, inherited: { from: 'museum', value: TOUR.dwellSec }, readBy: [at('src/museum/tour/engine.ts', 'stop.dwellSec ?? TOUR.dwellSec')] }),
      text('stops[].item.kind', 'What it is about: kind', 'choice', 'Label', { options: COLLECTIONS.map((c) => option(c.kind, human(c.singular))) }), text('stops[].item.id', 'What it is about', 'text', 'Label', { help: 'The id of a record of that kind.' }),
      ...cues(),
      text('stops[].narrationAudio.en', 'Recorded voice', 'file', 'Media', { accept: 'audio', help: 'Without one the text is read by the browser.', translations: { path: 'stops[].narrationAudio.{lang}', languages: OTHERS }, readBy: [at('src/museum/tour/engine.ts', 'stop.narrationAudio?.[lang]')] }),
    ] },
    makersType(), exhibitionsType(true, [at('src/museum/content/content.ts', 'theme?.accent')]),
  )
  const seen = new Set(types.flatMap((t) => t.fields.map((f) => `${t.id} ${f.path}`)))
  const need = (t, p) => { if (!seen.has(`${t} ${p}`)) throw new Error(`no field ${t}.${p}`); return types.find((x) => x.id === t).fields.find((f) => f.path === p) }
  const setting = (id, heading, type, path, over = {}) => { return { ...without(need(type, path), 'required', 'when'), id, heading, type, ...over } }
  const settings = [
    ...['kicker', 'title', 'subtitle', 'intro'].map((p) => setting(`introduction-${p}`, 'Words at the door', 'introduction', p)),
    ...['title', 'body'].map((p) => setting(`welcome-${p}`, 'Welcome', 'welcome', p)),
    setting('accent', 'Look', 'exhibitions', 'theme.accent'),
  ]
  const zones = ZONES.map((z) => ({ z, ...levelOf(z) }))
  const rooms = zones.map(({ z, level, floor }) => ({
    id: z.id, name: z.name, level, floor, outline: rings(z).map((r) => r.map((p) => p.map(mm))), ...(z.height > 0 && !outdoors(z) ? { height: mm(z.height) } : {}), ...(outdoors(z) ? { outdoors: true } : {}),
    ...((z.level ?? 1) < 2 ? { arrive: { x: mm(z.spawn.x), z: mm(z.spawn.z), yaw: Math.round(z.spawn.yawDeg * 10) / 10 } } : {}),
  }))
  const stands = Object.values(SURFACES).map((s) => {
    const p = (a) => (s.runAxis === 'along' ? [s.a[0] + s.dir[0] * a, s.a[1] + s.dir[1] * a] : s.runAxis === 'z' ? [s.face, a] : [a, s.face]).map(mm)
    const min = Math.min(...s.range), max = Math.max(...s.range), [x, z] = p((min + max) / 2)
    return { id: s.id, name: s.label, room: s.zone, at: [x, 0, z], yaw: compass(...s.normal), kind: 'wall', wall: { axis: s.runAxis, min: mm(min), max: mm(max), from: p(min), to: p(max), height: mm(s.height) }, fits: ['artworks', 'infographics', 'videos', 'exhibits'], reserved: s.reserved || undefined }
  })
  const link = [at('src/museum/share/DeepLinkHandler.tsx', 'parseDeepLink(window.location.hash)')]
  // scripts/optimize-assets.mjs of the museum writes them; these two lines stop everything when the museum names them otherwise
  at('src/museum/exhibits/artworkTexture.ts', "/^(\\/artworks\\/[\\w-]+)\\.(jpe?g|png)$/i"); at('src/museum/exhibits/artworkTexture.ts', '? 1024 : 2048}.webp`')
  const smallPictures = { under: '/artworks/', endings: ['.jpg'], small: '.1024.webp' }
  return {
    site: SITE, own, leftOver, types, settings, rooms, stands, smallPictures,
    doors: doorsBetween({ zones: ZONES.filter((z) => (z.level ?? 1) < 2), zoneAt, walls: WALLS }),
    standKinds: [{ id: 'wall', name: 'Wall' }],
    walks: [{ id: 'tour', name: 'Guided tour', kind: 'walk', type: 'tour', stops: BUNDLED_TOUR_STOPS.map((s) => ({ id: s.id, title: s.title, text: s.text, room: zoneAt(s.view.x, s.view.z)?.id, stays: s.dwellSec, stand: { x: mm(s.view.x), z: mm(s.view.z), yaw: Math.round(s.view.yawDeg * 10) / 10, pitch: s.view.pitchDeg }, ...(s.item ? { shows: { type: COLLECTIONS.find((c) => c.kind === s.item.kind).id, id: s.item.id } } : {}) })), readBy: [at('src/museum/tour/engine.ts', 'TOUR.dwellSec')] }],
    links: [
      { opens: 'gallery', pattern: '/gallery{exhibition}', readBy: [at('app/gallery/[slug]/page.tsx', '<MuseumClient')] }, { opens: 'room', pattern: '/gallery{exhibition}#zone={id}', readBy: link },
      ...COLLECTIONS.map((c) => ({ opens: c.id, pattern: `/gallery{exhibition}#${c.kind}={id}`, readBy: link })), { opens: 'makers', pattern: '/makers/{id}' },
    ],
    languages: [{ id: 'en', name: 'English', native: 'English', dir: 'ltr', shown: true }, ...LANGS.map((l) => ({ id: l.id, name: l.short, native: l.name.split(' · ')[1], dir: 'ltr', shown: true }))],
    exhibitions: [{ id: SITE.defaultExhibitionId, slug: SITE.defaultExhibitionId, title: SITE.defaultExhibitionTitle, subtitle: SITE.defaultExhibitionSubtitle, isDefault: true }],
    publishing: { mode: 'at-once' },
    content: { ...Object.fromEntries(Object.keys(FIELDS).map((c) => [c, own[c]])), introduction: [{ id: 'introduction', ...own.exhibition }], welcome: [{ id: 'welcome', ...own.welcome }], tour: [{ id: 'tour', stops: BUNDLED_TOUR_STOPS }], makers: ARTISANS, exhibitions: [exhibitionRow(SITE)] },
  }
}

export const exhibitionRow = (site) => ({ id: site.defaultExhibitionId, slug: site.defaultExhibitionId, title: site.defaultExhibitionTitle, subtitle: site.defaultExhibitionSubtitle, theme: {}, status: 'published', sort: 0, isDefault: true })
export const makersType = () => ({
  id: 'makers', name: 'Maker', plural: 'Makers', many: true, of: 'museum', shows: 'at-once', titlePath: 'name', picturePath: 'portrait', bundled: ARTISANS.length,
  store: { table: 'artisans', columns: { name: 'name', cluster: 'cluster', craft: 'craft', bio: 'bio', portrait: 'portrait', contact: 'contact', website: 'website', shopUrl: 'shop_url', commissionUrl: 'commission_url', verified: 'verified', placeholder: 'placeholder', sort: 'sort' } },
  blank: { name: '', cluster: '', craft: '', bio: '', portrait: '', contact: '', website: '', shopUrl: '', commissionUrl: '', verified: false, placeholder: true, sort: 0 },
  fields: [
    text('name', 'Name', 'text', 'Label', { required: true, maxLength: 120 }), text('cluster', 'Village or cluster', 'text', 'Label', { maxLength: 200 }), text('craft', 'Craft', 'text', 'Label', { maxLength: 120 }), text('bio', 'Their story', 'longtext', 'Words', { maxLength: 5000 }),
    text('portrait', 'Portrait', 'file', 'Media', { accept: 'image', maxLength: 1000 }), text('contact', 'Contact', 'text', 'Label', { maxLength: 300, help: 'Visitors can see it.' }),
    text('website', 'Website', 'text', 'Label', { maxLength: 1000, help: 'Begins with https://' }), text('shopUrl', 'Where to buy', 'text', 'Label', { maxLength: 1000, help: 'Begins with https://' }), text('commissionUrl', 'Where to order a work', 'text', 'Label', { maxLength: 1000, help: 'Begins with https://' }),
    text('verified', 'Details are confirmed', 'switch', 'Rules'), text('placeholder', 'Stand-in, not shown to visitors', 'switch', 'Rules'), text('sort', 'Order in lists', 'number', 'Rules', { step: 1 }),
  ],
})
export const exhibitionsType = (accent, readBy) => ({
  id: 'exhibitions', name: 'Exhibition', plural: 'Exhibitions', many: true, of: 'museum', shows: 'at-once', titlePath: 'title', bundled: 1, settingsOnly: true,
  store: { table: 'exhibitions', column: '*', columns: { slug: 'slug', title: 'title', subtitle: 'subtitle', theme: 'theme', status: 'status', sort: 'sort', isDefault: 'is_default' } },
  blank: { slug: '', title: '', subtitle: '', theme: {}, status: 'draft', sort: 0, isDefault: false },
  fields: [
    text('title', 'Title', 'text', 'Label', { required: true, maxLength: 120 }), text('subtitle', 'Subtitle', 'text', 'Label', { maxLength: 200 }), text('slug', 'Web address', 'text', 'Rules', { required: true, maxLength: 60, help: '2 to 60 small letters, digits and “-”.' }),
    text('status', 'Who can visit', 'choice', 'Rules', { options: [option('draft', 'Only staff'), option('published', 'Everybody')], help: 'The exhibition people arrive in is always open to everybody.' }), text('sort', 'Order in lists', 'number', 'Rules', { step: 1 }),
    ...(accent ? [text('theme.accent', 'Accent colour', 'colour', 'Light', { inherited: { from: 'museum', says: 'the museum’s own colour' }, readBy })] : []),
  ],
  kept: [{ path: 'isDefault', why: 'Which exhibition people arrive in is changed by its own button.' }],
})
