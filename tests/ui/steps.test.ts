import assert from 'node:assert/strict'
import { test } from 'node:test'
import { keyWay, Steps, type Way } from '../../src/ui/lib/steps'

const set = (value: string): Way => ({ op: 'set', value }), none: Way = { op: 'unset' }
test('undo takes back the last step only, and redo brings it again', () => {
  const s = new Steps()
  s.took('r', 'title', none, set('A'), 0)
  s.took('r', 'title', set('A'), set('B'), 5000)
  assert.deepEqual(s.go('r', 'back'), { path: 'title', way: set('A') })
  assert.deepEqual(s.go('r', 'on'), { path: 'title', way: set('B') })
  assert.deepEqual(s.go('r', 'back'), { path: 'title', way: set('A') })
  assert.deepEqual(s.go('r', 'back'), { path: 'title', way: none })
  assert.equal(s.go('r', 'back'), null)
  assert.deepEqual(s.can('r'), { back: false, on: true })
})
test('what is typed without a pause is one step; another field, another record and a new deed are not', () => {
  const s = new Steps()
  s.took('r', 'title', none, set('A'), 0)
  s.took('r', 'title', set('A'), set('AB'), 300)
  s.took('r', 'year', none, set('1200'), 400)
  s.took('q', 'title', none, set('Z'), 500)
  assert.deepEqual(s.go('r', 'back'), { path: 'year', way: none })
  assert.deepEqual(s.go('r', 'back'), { path: 'title', way: none })
  s.took('r', 'title', none, set('C'), 600)
  assert.deepEqual(s.can('r'), { back: true, on: false })
  s.forget('r')
  assert.deepEqual([s.can('r'), s.can('q').back], [{ back: false, on: false }, true])
})
test('the keys', () => {
  const k = (key: string, more = {}) => keyWay({ key, ctrlKey: true, metaKey: false, shiftKey: false, altKey: false, ...more })
  assert.deepEqual([k('z'), k('Z', { shiftKey: true }), k('y'), k('z', { ctrlKey: false }), k('a')], ['back', 'on', 'on', null, null])
})
