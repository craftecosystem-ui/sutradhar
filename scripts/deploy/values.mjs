/** Reads the museums' settings files for the scripts here. Whoever uses it prints names, never a value. */
import fs from 'node:fs'
import path from 'node:path'

const IIT = path.resolve(import.meta.dirname, '../../..')
/** museum → its folder beside this one. */
export const FOLDERS = { stone: 'virtual-walkthrough-stone', clay: 'virtual-walkthrough-clay', 'hand-block': 'virtual-walkthrough' }
export const fileOf = (museum) => path.join(IIT, FOLDERS[museum], '.env.local')
const parse = (text) => Object.fromEntries(text.split(/\r?\n/).filter((l) => /^[A-Z0-9_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2')] }))
const kept = new Map()
/**
 * The live value of a museum's setting and the name it stood under: LIVE_<NAME>, or REMOTE_<NAME> as clay and hand block call
 * it. A plain <NAME> may be of a trial on this computer, so it is taken only when asked for, and said.
 */
export function live(museum, name) {
  const file = fileOf(museum)
  if (!kept.has(file)) kept.set(file, fs.existsSync(file) ? parse(fs.readFileSync(file, 'utf8')) : {})
  const all = kept.get(file)
  for (const as of [`LIVE_${name}`, `REMOTE_${name}`, name]) if (all[as]) return { value: all[as], as }
  return { value: '', as: null }
}
