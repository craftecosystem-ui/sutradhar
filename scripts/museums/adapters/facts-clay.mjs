import { PODIUM, PODIUM_HOODS, PODIUM_SLOTS, podiumStandY, zoneAt } from '../src/museum/config/layout'
import { MUSEUM } from '../src/museum/config/museum'
import { SKY_RIM, SPHERE_WELL } from '../src/museum/config/satellites'
import { KIND_SCHEMAS } from '../src/museum/models/propSchemas'
import { PERCH_DOORS, PERCH_PATHS } from '../src/museum/navigation/perch'
import { compass, galleryFacts, propField } from './facts-gallery.mjs'

const LEVELS = { 'sky-rim': ['roof', SKY_RIM.y], duplex: ['balcony', MUSEUM.pavilion.mezzanineBand], 'sphere-well': ['well', SPHERE_WELL.floorY] }
/** Settings the pavilion reads from objects that only carry settings: [heading, kind, setting, file, the words that read it]. */
const SETTINGS = [
  ['Arrival', 'spectacle', 'arrival', 'src/museum/navigation/ArrivalFlight.tsx', "kindProps('spectacle').arrival"],
  ['Arrival', 'spectacle', 'turnReveal', 'src/museum/lighting/atmosphere/turn.ts', "kindProps('spectacle').turnReveal"],
  ['Sound', 'spectacle', 'music', 'src/museum/spectacle/music.ts', 'props.music'],
  ['Sound', 'spectacle', 'ambience', 'src/museum/media/soundscape.ts', "kindProps('spectacle').ambience"],
  ['Light and hours', 'atmosphere', 'defaultTime', 'src/museum/ui/timeOfDay.ts', "kindProps('atmosphere').defaultTime"],
  ['Light and hours', 'atmosphere', 'allowScrub', 'src/museum/ui/timeOfDay.ts', "kindProps('atmosphere').allowScrub"],
  ['Light and hours', 'atmosphere', 'gradeStrength', 'src/museum/effects/PostFX.tsx', "kindProps('atmosphere').gradeStrength"],
  ['Light and hours', 'oculus-light', 'shaft', 'src/museum/lighting/atmosphere/SunShaft.tsx', 'props.shaft !== false'],
  ['Light and hours', 'oculus-light', 'shaftStrength', 'src/museum/lighting/atmosphere/SunShaft.tsx', 'props.shaftStrength'],
  ['Light and hours', 'oculus-light', 'motes', 'src/museum/spectacle/mounts/atmosphere.tsx', "kindProps('oculus-light').motes"],
  ['Weather', 'atmosphere', 'weather', 'src/museum/ui/AtmosphereMenu.tsx', "kindProps('atmosphere').weather"],
  ['Weather', 'atmosphere', 'monsoonSec', 'src/museum/lighting/weather/Monsoon.tsx', 'props.monsoonSec'],
  ['Weather', 'atmosphere', 'monsoonChance', 'src/museum/lighting/weather/Monsoon.tsx', 'props.monsoonChance'],
  ['Weather', 'atmosphere', 'petrichorCaption', 'src/museum/spectacle/overlays/atmosphere.tsx', "kindProps('atmosphere').petrichorCaption"],
  ['Festival of lamps', 'atmosphere', 'festival', 'src/museum/lighting/diyas/diyaState.ts', 'p.festival'],
  ['Festival of lamps', 'atmosphere', 'festivalFrom', 'src/museum/lighting/diyas/diyaState.ts', 'p.festivalFrom'],
  ['Festival of lamps', 'atmosphere', 'festivalTo', 'src/museum/lighting/diyas/diyaState.ts', 'p.festivalTo'],
  ['Festival of lamps', 'diya-field', 'sets', 'src/museum/lighting/diyas/DiyaField.tsx', "kindProps('diya-field').sets"],
  ['Festival of lamps', 'diya-field', 'flicker', 'src/museum/lighting/diyas/DiyaField.tsx', 'props.flicker'],
  ['Festival of lamps', 'diya-field', 'ignite', 'src/museum/lighting/diyas/DiyaField.tsx', 'props.ignite'],
  ['Festival of lamps', 'diya-field', 'beacon', 'src/museum/lighting/atmosphere/Beacon.tsx', "kindProps('diya-field').beacon"],
  ['Festival of lamps', 'diya-field', 'akashDeep', 'src/museum/lighting/atmosphere/Beacon.tsx', "kindProps('diya-field').akashDeep"],
]
/** On the museum's form, but its line of reading is of something else with the same name. */
const UNREAD = [['atmosphere', 'reveal']]

export default function facts(look) {
  const { site, own, leftOver, ...f } = galleryFacts(look, { levelOf: (z) => ({ level: LEVELS[z.id]?.[0] ?? 'ground', floor: LEVELS[z.id]?.[1] ?? 0 }) })
  const objects = f.types.find((t) => t.id === 'objects')
  for (const [kind, key] of UNREAD) {
    objects.fields = objects.fields.filter((x) => !(x.path === `props.${key}` && x.when?.in[0] === kind))
    leftOver.push({ what: `objects: props.${key}`, why: `The museum's form offers it for “${KIND_SCHEMAS[kind].label}”, but nothing in the museum reads it.` })
  }
  const epoch = objects.fields.findIndex((x) => x.path === 'props.layoutEpoch')
  objects.fields[epoch] = { ...objects.fields[epoch], label: 'Building it was placed in', readOnly: true, help: 'Without the right number the museum sets all stored objects and the stored tour aside.' }
  const settings = SETTINGS.map(([heading, kind, key, file, words]) => {
    const p = KIND_SCHEMAS[kind].props.find((x) => x.key === key), item = own.objects.find((o) => o.kind === kind)
    if (!p || !item) throw new Error(`The pavilion no longer has ${kind}.${key}: mend SETTINGS in facts-clay.mjs.`)
    return { ...propField(kind, p), id: `${kind}-${key}`, heading, type: 'objects', item: item.id, readBy: [look.at(file, words)] }
  })
  let keeps = false
  try { keeps = !!look.at('src/server/handlers/content.ts', 'cleanCue(s.cue)') } catch { /* an older version drops them */ }
  const lost = keeps ? [] : ['chapter', 'cue', 'perch'].filter((k) => f.content.tour[0].stops.some((s) => s[k] !== undefined)), WHAT = { chapter: 'the part of the story a stop belongs to', cue: 'music, light and moments at a stop', perch: 'stops on the balcony and in the well' }
  if (keeps) {
    const tour = f.types.find((t) => t.id === 'tour').fields, engine = 'src/museum/tour/engine.ts', read = (words) => ({ readBy: [look.at(engine, words)] })
    const option = (value, label) => ({ value, label })
    tour.splice(tour.findIndex((x) => x.path === 'stops[].narrationAudio.en'), 0,
      { path: 'stops[].chapter', label: 'Part of the story', control: 'choice', group: 'Label', options: [option('earth', 'Earth'), option('water', 'Water'), option('hand', 'Hand'), option('air', 'Air'), option('fire', 'Fire'), option('return', 'Return')], ...read('stop.chapter && stop.chapter') },
      { path: 'stops[].cue.fx', label: 'What happens on arriving', control: 'lines', group: 'Rules', help: 'Such as strata:sweep, court:drip, podium:spot, parikrama:alpana, theatre:firing, weather:monsoon, bells:ring or night:diyas.', ...read('c.fx ?? []') },
      { path: 'stops[].cue.until', label: 'Stays until', control: 'choice', group: 'Rules', options: [option('theatre:chapterEnd', 'The chapter of the film is over')], help: 'Never longer than the time it stays. Without one that time alone counts.', ...read('if (c.until)') },
      { path: 'stops[].perch.id', label: 'Seen from', control: 'choice', group: 'Place', options: [option('duplex', 'The balcony'), option('sky-rim', 'The rim of the roof'), option('sphere-well', 'The well')], help: 'The walk rides there. The place on it is needed too.', ...read('if (!stop.perch) return stop.view') },
      { path: 'stops[].perch.t', label: 'How far along it', control: 'slider', group: 'Place', min: 0, max: 1, step: 0.01, help: '0 is its door, 1 its end.', ...read('const perch = stop.perch') },
    )
    leftOver.push({ what: 'tour: stops[].cue.light', why: 'The museum keeps it and calls it out, but no lamp listens for it. The light that turns on in the middle is among what happens on arriving.' })
  }
  const known = new Set(['id', 'place', 'title', 'text', 'view', 'item', 'dwellSec', 'i18n', 'narrationAudio', ...Object.keys(WHAT)])
  for (const k of new Set(f.content.tour[0].stops.flatMap(Object.keys))) if (!known.has(k)) throw new Error(`Stops of the pavilion's tour have something new: ${k}.`)
  return {
    name: site.defaultExhibitionTitle, names: { short: site.shortName, full: site.name }, craft: 'Clay', state: 'live', address: 'https://clay-traditions.vercel.app',
    levels: [{ id: 'well', name: 'The well', y: SPHERE_WELL.floorY }, { id: 'ground', name: 'Ground floor', y: 0 }, { id: 'balcony', name: 'Balcony', y: MUSEUM.pavilion.mezzanineBand }, { id: 'roof', name: 'Roof', y: SKY_RIM.y }],
    ...f,
    doors: [...f.doors, ...Object.values(PERCH_DOORS).flatMap((d) => d.perches.map((p) => ({ between: [zoneAt(...d.stand).id, PERCH_PATHS[p].zone], at: d.face, kind: 'stair' })))],
    standKinds: [...f.standKinds, { id: 'podium', name: 'Podium' }],
    stands: [...f.stands, ...PODIUM_SLOTS.map((p) => ({ id: p.id, name: `Podium ${p.id.slice(4).replace('-', '').toUpperCase()}`, room: p.zone, at: [p.x, podiumStandY(p.id), p.z], yaw: compass(Math.sin(p.rotationY), Math.cos(p.rotationY)), kind: 'podium', radius: PODIUM.size / 2, ...(PODIUM_HOODS.ids.includes(p.id) ? { tallest: PODIUM_HOODS.height } : {}), fits: ['objects'] }))],
    settings: [...f.settings, ...settings],
    leftOver: [
      ...leftOver, ...lost.map((k) => ({ what: `tour: stops[].${k}`, why: `The museum's own tour has it (${WHAT[k]}), but its server drops it when a tour is saved.` })),
      { what: 'Podiums as a choice', why: 'An object says where it is in metres, not on which podium. The podiums are listed so that a screen can offer their places.' },
      { what: 'How long visits are counted', why: 'It is kept in the shared table “meta”, with the museum’s own studio, and does not change what visitors see.' },
    ],
  }
}
