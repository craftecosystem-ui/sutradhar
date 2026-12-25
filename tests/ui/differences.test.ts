import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Field } from '../../src/shared/manifest'
import { differences } from '../../src/ui/lib/fields'

const fields = [{ path: 'title', label: 'Title' }, { path: 'links[].label', label: 'Words of the link' }, { path: 'stops[].views[].x', label: 'East' }] as Field[]
const say = (a: unknown, b: unknown) => differences(fields, a, b).map((d) => `${d.path}: ${d.label}`)

test('two versions differ inside a list too, and the line is named', () => {
  const one = { title: 'A', links: [{ label: 'x' }, { label: 'y' }], stops: [{ views: [{ x: 1 }, { x: 2 }] }] }
  assert.deepEqual(say(one, structuredClone(one)), [])
  assert.deepEqual(say(one, { ...one, title: 'B' }), ['title: Title'])
  assert.deepEqual(say(one, { ...one, links: [{ label: 'x' }, { label: 'z' }] }), ['links.1.label: Words of the link, 2'])
  assert.deepEqual(say(one, { ...one, stops: [{ views: [{ x: 1 }, { x: 3 }] }] }), ['stops.0.views.1.x: East, 1, 2'])
})
test('a line that only one of them has is a difference, and so is a list that is missing', () => {
  assert.deepEqual(say({ links: [{ label: 'x' }] }, { links: [{ label: 'x' }, { label: 'y' }] }), ['links.1.label: Words of the link, 2'])
  assert.deepEqual(say({}, { links: [{ label: 'x' }] }), ['links.0.label: Words of the link, 1'])
  assert.deepEqual(say(undefined, { title: 'A' }), ['title: Title'])
})
