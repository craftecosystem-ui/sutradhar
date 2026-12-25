// For the runner only: gives hand-block's ledger a line of the kind "which of a few, in what order". Never run where files are kept.
import fs from 'node:fs'
import { Control } from '../../../src/shared/control.ts'

if (!process.env.CI) throw new Error('Only for the runner: it changes museums/hand-block/control.json.')
const f = 'museums/hand-block/control.json', d = JSON.parse(fs.readFileSync(f, 'utf8')), id = 'sky.hours'
const options = [['morning', 'Morning'], ['midday', 'Midday'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']].map(([value, label]) => ({ value, label }))
d.items = [...d.items.filter((l) => l.id !== id), { id, area: 'sky', name: 'Hours a visitor can choose', code: d.items.find((l) => l.id === id).code, form: { control: 'list', options, whole: true }, now: { says: 'all five' }, reach: ['museum', 'exhibition'], by: { value: true }, since: 'abcdef1' }]
const read = Control.safeParse(d)
if (!read.success) throw new Error('The changed ledger does not hold: ' + JSON.stringify(read.error.issues).slice(0, 500))
fs.writeFileSync(f, JSON.stringify(d))
