import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ContentType, Field } from '../../src/shared/manifest'
import type { RecordRow } from '../../src/shared/types'
import { pathOf, writable } from '../../src/ui/screens/content/cells'

const f = (x: object) => ({ path: 'v', label: 'Light', ...x }) as unknown as Field
const cell = (x: object, v: unknown, state = 'published') => { const g = f(x), w = writable({ fields: [g] } as unknown as ContentType, g), r = { item: { v }, state } as unknown as RecordRow; return { says: w.text!(r), choices: w.choices, wrong: (t: string) => w.wrong!(r, t) } }

test('a cell says its value in the words it takes back', () => {
  assert.equal(cell({ control: 'switch' }, true).says, 'Yes')
  assert.equal(cell({ control: 'switch' }, true).wrong('No'), null)
  const c = cell({ control: 'choice', options: [{ value: 'a', label: 'Warm' }] }, 'a')
  assert.equal(c.says, 'Warm')
  assert.deepEqual(c.choices, ['', 'Warm'])
  assert.equal(c.wrong('Warm'), null)
  assert.match(c.wrong('Cold') ?? '', /not one of the choices/)
})
test('what must be there cannot be emptied, and what has its own form or is leaving cannot be typed', () => {
  assert.equal(cell({ control: 'text', required: true }, 'x').wrong(''), 'Light cannot be empty.')
  assert.equal(cell({ control: 'text' }, 'x').wrong(''), null)
  assert.equal(cell({ control: 'place' }, 'x').says, null)
  assert.equal(cell({ control: 'text' }, 'x', 'leaving').says, null)
})
test('a column names its field', () => {
  assert.equal(pathOf({ titlePath: 'name' }, 'title'), 'name')
  assert.equal(pathOf({ titlePath: 'name' }, 'f:label.region'), 'label.region')
  assert.equal(pathOf({ titlePath: 'name' }, 'state'), null)
})
