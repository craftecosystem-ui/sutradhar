import assert from 'node:assert/strict'
import { test } from 'node:test'
import { path } from '../../src/ui/lib/api'
import { best, score, step } from '../../src/ui/lib/find'
import { part, tick } from '../../src/ui/lib/rows'
import { cssUrl, safeUrl } from '../../src/ui/lib/safeUrl'
import { applies, at, readNumber, same, say, typedAmong, withAt } from '../../src/ui/lib/value'

const B = 'https://cms.example/m/stone'
test('links are http or https, nothing else', () => {
  assert.equal(safeUrl('https://a.example/x', 'link', B), 'https://a.example/x')
  assert.equal(safeUrl('/pieces/durga', 'link', B), 'https://cms.example/pieces/durga')
  for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'vbscript:x', 'blob:https://a/b', 'file:///c:/x', '', null, 7]) assert.equal(safeUrl(bad, 'link', B), undefined, String(bad))
  assert.equal(safeUrl('data:image/svg+xml,<svg onload=x>', 'image', B), undefined)
  assert.ok(safeUrl('data:image/png;base64,AA', 'image', B))
})
test('an address cannot break out of a CSS background', () => {
  const u = cssUrl('https://a.example/x");color:red;("', B) as string
  assert.equal(u.slice(5, -2).includes('"'), false)
})
test('every part of a path is encoded', () => {
  assert.equal(path(['museums', 'stone', 'records', 'piece', 'a/../b?c'], { q: 'x&y', room: '', cursor: undefined }), '/museums/stone/records/piece/a%2F..%2Fb%3Fc?q=x%26y')
})
test('values at paths', () => {
  const r = { a: { b: 1 }, l: [1, 2] }
  assert.equal(at(r, 'a.b'), 1)
  assert.equal(at(r, 'a.x.y'), undefined)
  assert.equal(at(r, 'constructor'), undefined)
  assert.deepEqual(withAt(r, 'a.c', 2), { a: { b: 1, c: 2 }, l: [1, 2] })
  assert.deepEqual(withAt(r, 'a.b', undefined), { a: {}, l: [1, 2] })
  assert.deepEqual(withAt(r, 'l.1', 5), { a: { b: 1 }, l: [1, 5] })
  assert.deepEqual(r, { a: { b: 1 }, l: [1, 2] }, 'the original is untouched')
  withAt({}, '__proto__.x', 1)
  assert.equal(({} as Record<string, unknown>).x, undefined)
  assert.ok(same({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }))
  assert.ok(!same({ a: 1 }, { a: 1, b: undefined }))
  assert.ok(!same([], {}))
})
test('one number typed leaves the others to the last place, and is kept to the last place itself', () => {
  const was = [23.79729838515303, 0, -18.99713371980081]
  assert.deepEqual(typedAmong(was, ['23.445614172564564', '0', '-18.9971'], 0), [23.445614172564564, 0, -18.99713371980081])
  assert.deepEqual(typedAmong([23.445614172564564, 0, -18.99713371980081], ['23.4456', '0', '-18.71638790128159'], 2), [23.445614172564564, 0, -18.71638790128159], 'the first is shown shorter and not touched')
  assert.deepEqual(typedAmong([23.445614172564564, 0, 1], ['23.4456', '0', '1'], 0), [23.4456, 0, 1], 'typed so, it is meant so')
  assert.equal(typedAmong(was, ['23.7973', '-', '-18.9971'], 1), null)
  assert.deepEqual(typedAmong(null, ['1', '2,5', '3'], 2), [1, 2.5, 3])
})
test('values in words', () => {
  assert.equal(say(1.2000000000000002, { unit: 'm', control: 'number' }), '1.2 m')
  assert.equal(say('a', { control: 'choice', options: [{ value: 'a', label: 'Wall bracket' }] }), 'Wall bracket')
  assert.equal(say(''), 'Empty')
  assert.equal(say(false), 'No')
  assert.equal(say(0), '0')
})
test('a field that depends on another is asked for only then', () => {
  assert.ok(applies({}, {}))
  assert.ok(applies({ when: { path: 'kind', in: ['door'] } }, { kind: 'door' }))
  assert.ok(!applies({ when: { path: 'kind', in: ['door'] } }, {}))
})
test('numbers: a comma counts, limits are said', () => {
  const f = { label: 'x', min: 0, max: 3 }
  assert.deepEqual(readNumber('1,25', f), { value: 1.25 })
  assert.deepEqual(readNumber(' ', f), { value: undefined })
  assert.equal(readNumber('4', f).wrong, 'At most 3.')
  assert.equal(readNumber('x', f).wrong, 'Write a number.')
})
test('finding', () => {
  assert.deepEqual(best(['The Rim', 'Hall of Pillars', 'Pillar'], 'pil', (x) => x), ['Pillar', 'Hall of Pillars'])
  assert.equal(score('abc', 'z'), -1)
  assert.deepEqual([step(-1, 'ArrowDown', 3), step(2, 'ArrowDown', 3), step(0, 'ArrowUp', 3), step(0, 'End', 3), step(0, 'End', 0)], [0, 0, 2, 2, -1])
})
test('5,000 rows: a few dozen are drawn and the heights add up', () => {
  for (const top of [0, 1000, 135_000, 270_000, 1e9]) {
    const p = part(5000, 54, top, 760)
    assert.ok(p.to - p.from < 45, String(p.to - p.from))
    assert.equal(p.above + (p.to - p.from) * 54 + p.below, 5000 * 54)
  }
})
test('choosing with Shift takes all between', () => {
  const ids = ['a', 'b', 'c', 'd']
  assert.deepEqual([...tick(new Set(['a']), ids, 'c', true, 'a', true)], ['a', 'b', 'c'])
  assert.deepEqual([...tick(new Set(ids), ids, 'b', false, 'd', true)], ['a'])
  assert.deepEqual([...tick(new Set(), ids, 'b', true, null, true)], ['b'])
})
test('names with a text each are counted, not shown as they are stored', () => {
  assert.equal(say({ 1: 'One', 2: 'Two' }, { control: 'pairs' }), '2 entries'); assert.equal(say({ 1: 'One' }, { control: 'pairs' }), '1 entry')
})
