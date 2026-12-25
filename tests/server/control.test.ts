/** The shape of a museum's ledger, src/shared/control.ts: a line cannot say more than it can do. */
import assert from 'node:assert/strict'
import test from 'node:test'
import { Control, isOpen, offered, settable, type Line } from '@/shared/control'

const line = (o: object = {}) => ({ id: 'walking.speed', area: 'walking', name: 'Speed of walking', code: [{ file: 'src/a.ts', line: 1 }], form: { control: 'slider', min: 0.6, max: 2.5, step: 0.05, unit: 'm/s' }, now: 1.6, reach: ['museum'], by: { value: true }, since: null, ...o })
const ledger = (...items: object[]) => ({ schema: 1, museum: 'clay', commit: 'a'.repeat(40), hours: ['day'], qualities: ['low'], items })
const says = (...items: object[]) => { const r = Control.safeParse(ledger(...items)); return r.success ? '' : r.error.issues.map((i) => i.message).join('; ') }

test('a line is taken whole, and only so', () => {
  assert.equal(says(line(), line({ id: 'walking.run', form: { control: 'slider', notBelow: 'walking.speed' } })), '')
  assert.match(says(line(), line()), /there twice/)
  assert.match(says(line({ form: null })), /needs a form/)
  assert.match(says(line({ reach: [] })), /needs a reach/)
  assert.match(says(line({ by: { open: true } })), /reaches nothing/)
  assert.match(says(line({ wants: ['museum'] })), /not still wanted/)
  assert.match(says(line({ form: { control: 'slider', notBelow: 'walking.crawl' } })), /no line walking.crawl/)
  for (const wrong of [{ id: 'speed' }, { id: 'a b.c' }, { code: [] }, { more: 1 }, { by: { none: '' } }]) assert.notEqual(says(line(wrong)), '', JSON.stringify(wrong))
})
test('only what a released museum reads is offered', () => {
  const l = line() as Line
  assert.deepEqual([settable(l), offered(l), isOpen(l)], [true, false, false])
  assert.ok(offered({ ...l, since: 'a'.repeat(40) }))
  assert.ok(!settable({ ...l, by: { none: 'It needs a new drawing.' } }) && isOpen({ ...l, by: { open: true } }))
})
