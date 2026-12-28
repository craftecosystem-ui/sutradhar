/** Reads the museums' settings files for the scripts here. Whoever uses it prints names, never a value. */
import fs from 'node:fs'
import path from 'node:path'

const IIT = path.resolve(import.meta.dirname, '../../..')
/** museum → its folder beside this one; the first that has settings. */
export const FOLDERS = { stone: ['virtual-walkthrough-stone'], clay: ['virtual-walkthrough-clay'], 'hand-block': ['virtual-walkthrough'], metal: ['virtual-walkthrough-metal/museum', 'metal-site/museum'] }
export const fileOf = (museum) => { const all = FOLDERS[museum].map((d) => path.join(IIT, d, '.env.local')); return all.find((f) => fs.existsSync(f)) ?? all[0] }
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
