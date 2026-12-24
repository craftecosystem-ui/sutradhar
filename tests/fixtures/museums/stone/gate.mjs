// Made by ../make.mjs: a small stand-in for the museum's own checks.
const no = (field, message, adminOnly) => { throw Object.assign(new Error(message), { refusal: { field, message, ...(adminOnly ? { adminOnly } : {}) } }) }
export const about = { museum: "stone", commit: '0'.repeat(40) }
export const types = ["sculpture","film","opening","introduction","maker","exhibition","listing"]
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
