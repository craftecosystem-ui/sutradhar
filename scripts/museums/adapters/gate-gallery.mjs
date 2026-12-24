/** The gate of the two museums built on walls and panels, hand block printing and clay: the same studio and the same server. */
import { FIELDS, propSchemasOf } from '../src/admin/fields'
import { itemIssues } from '../src/admin/pages/content/completeness'
import { refWarnings, validate } from '../src/admin/pages/content/ItemEditor'
import { validateStops } from '../src/admin/pages/tour/validate'
import { bundledContent, placeable } from '../src/museum/content/content'
import { ARTISANS } from '../src/museum/content/artisans'
import { gate, refuse, shared } from './gate.mjs'

const COLLECTIONS = Object.keys(FIELDS)
/** The server's word, then the studio's: its form does not send a record with one of these errors. A version put back is not asked twice. */
const item = (c) => (v, _previous, writer) => {
  const out = shared.item(c)(v)
  if (!writer.restoring) for (const [field, message] of Object.entries(validate(FIELDS[c], out))) refuse(field, message)
  return out
}
const tour = (v, _previous, writer) => {
  const out = shared.tour(v)
  if (!writer.restoring) for (const [field, message] of Object.entries(validateStops(out.stops))) refuse(field, message)
  return out
}

export function galleryGate(more = () => []) {
  const types = { ...Object.fromEntries(COLLECTIONS.map((c) => [c, item(c)])), introduction: shared.introduction, welcome: shared.welcome, tour, makers: shared.makers, exhibitions: shared.exhibitions }
  return gate(types, (content) => {
    const own = bundledContent(), of = (t) => content[t] ?? own[t] ?? [], ids = (l) => new Set(l.map((x) => x.id))
    const refs = { artisans: ids(content.makers ?? ARTISANS), artworks: ids(of('artworks')), exhibits: ids(of('exhibits')) }, sets = { artisan: refs.artisans, artworks: refs.artworks, exhibits: refs.exhibits }
    const out = [], add = (level, type, on, field, message) => out.push({ level, on, type, ...(field ? { field } : {}), message })
    for (const c of COLLECTIONS) for (const x of of(c)) {
      if (!placeable(x)) add('block', c, x.id, 'placement.surface', 'It hangs on a wall this building does not have, so the museum leaves it out.')
      const said = new Set()
      for (const i of itemIssues(c, x, refs)) { said.add(i.field); add('warn', c, x.id, i.field, i.label) }
      for (const [field, message] of Object.entries(refWarnings(FIELDS[c], x, { exists: (t, id) => sets[t]?.has(id) ?? null }))) if (!said.has(field)) add('warn', c, x.id, field, message)
      // the notice the studio shows beside a setting of a built-in model
      if (c === 'objects') for (const p of propSchemasOf(x.kind)) { const v = x.props?.[p.key]; if (p.type === 'number' && typeof v === 'number' && (v < (p.min ?? -Infinity) || v > (p.max ?? Infinity))) add('warn', c, x.id, `props.${p.key}`, `Outside ${p.min ?? 'any'} to ${p.max ?? 'any'}.`) }
    }
    const stops = content.tour?.[0]?.stops ?? []
    for (const [field, message] of Object.entries(validateStops(stops))) add('block', 'tour', 'tour', field, message)
    stops.forEach((s, i) => { if (s.item && !ids(of(`${s.item.kind}s`)).has(s.item.id)) add('warn', 'tour', 'tour', `stops[${i}].item.id`, `There is no ${s.item.kind} “${s.item.id}”.`) })
    return [...out, ...more(content, own)]
  })
}
