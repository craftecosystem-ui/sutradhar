/** What a museum's own reader would pass over is refused here, with the reason: a least value beside 0 or none, and three decimals. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Q } from '../../src/server/db'
import type { MuseumInfo } from '../../src/server/museum/registry'
import { wrongValue } from '../../src/server/museum/controls'
import { Form, type Line } from '../../src/shared/control'

const said = (form: unknown, v: unknown) => wrongValue(null as unknown as Q, { manifest: {} } as MuseumInfo, { name: 'It', form: Form.parse(form) } as Line, v)

test('0, or at least so much; none, or at least so many', async () => {
  const stay = { control: 'slider', min: 0, max: 120, step: 1, unit: 's', least: 5 }
  for (const v of [0, 5, 120]) assert.equal(await said(stay, v), null, String(v))
  for (const v of [1, 4]) assert.match((await said(stay, v))!, /0, or at least 5 s/)
  assert.match((await said(stay, 121))!, /at most 120/)
  const stops = { control: 'list', options: ['a', 'b', 'c'].map((value) => ({ value, label: value })), least: 2 }
  for (const v of [[], ['b', 'a'], ['a', 'b', 'c']]) assert.equal(await said(stops, v), null, JSON.stringify(v))
  assert.match((await said(stops, ['a']))!, /none, or at least 2/)
})
test('a place in a picture has three decimals at most', async () => {
  for (const v of [[0, 1], [0.123, 0.29], [0.007, 0.999]]) assert.equal(await said({ control: 'spot' }, v), null, JSON.stringify(v))
  for (const v of [[0.1234, 0.5], [0.5], [1.1, 0], ['0', 0]]) assert.match((await said({ control: 'spot' }, v))!, /three decimals/)
})
