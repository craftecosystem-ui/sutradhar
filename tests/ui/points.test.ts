import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bodyOf, keepPins, readPins, type Pin } from '../../src/ui/lib/points'
import { columnOf } from '../../src/ui/screens/Tasks'

const pin: Pin = { key: 'k', room: 'nave', at: [1.5, -2], verdict: 'Wrong', kind: 'Light', words: ' too dark ', mends: 'agent', picture: 'data:image/jpeg;base64,AAAA' }
const box = (most = Infinity) => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { if (v.length > most) throw new Error('full'); m.set(k, v) } } }

test('points not handed over come back after a reload, only to the same person and museum', () => {
  const s = box()
  assert.equal(keepPins(s, 'p', 'stone', [pin]), true)
  assert.deepEqual(readPins(s, 'p', 'stone'), [pin])
  assert.deepEqual(readPins(s, 'q', 'stone'), [])
  assert.deepEqual(readPins(s, 'p', 'clay'), [])
})
test('when the browser is full the words stay, and it is said', () => {
  const s = box(160)
  assert.equal(keepPins(s, 'p', 'stone', [{ ...pin, picture: 'x'.repeat(500) }]), false)
  assert.equal(readPins(s, 'p', 'stone')[0].words, ' too dark ')
})
test('what is stored and cannot be read is left out', () => {
  assert.deepEqual(readPins({ getItem: () => '{' }, 'p', 'm'), [])
  assert.deepEqual(readPins({ getItem: () => '[null,{"key":1}]' }, 'p', 'm'), [])
})
test('the place that is sent stands on the floor of the room', () => {
  const b = bodyOf(pin, 0.4)
  assert.deepEqual([b.place, b.words, b.verdict], [[1.5, 0.4, -2], 'too dark', 'wrong'])
})
test('a task in an unknown column is not lost', () => assert.deepEqual([columnOf({ column: 'done' }), columnOf({ column: 'later' })], [3, 0]))
