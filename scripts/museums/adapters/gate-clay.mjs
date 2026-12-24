import { bundledWins, hasLayoutEpoch, LAYOUT_EPOCH, RETIRED_IDS } from '../src/museum/content/content'
import { galleryGate } from './gate-gallery.mjs'

/** What the pavilion does with stored content when it opens (applyContent): it may set it aside, all of it or one thing. */
export default galleryGate((content, own) => {
  if (!content.objects) return []
  const out = [], as = new Map(own.objects.map((o) => [o.id, JSON.stringify(sorted(o))]))
  if (!hasLayoutEpoch(content.objects)) out.push({ level: 'block', on: 'spectacle', type: 'objects', field: 'props.layoutEpoch', message: `The object of kind “spectacle” must say layout ${LAYOUT_EPOCH}. Without it the museum takes the objects and the tour for ones of an older building and shows its own instead.` })
  for (const o of content.objects) {
    if (RETIRED_IDS.has(o.id)) out.push({ level: 'warn', on: o.id, type: 'objects', field: 'id', message: 'The museum no longer shows this object.' })
    else if (bundledWins(o.id) && as.has(o.id) && as.get(o.id) !== JSON.stringify(sorted(o))) out.push({ level: 'warn', on: o.id, type: 'objects', message: 'The museum always shows its own version of this fitting, so these changes are not seen.' })
  }
  return out
})
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)
