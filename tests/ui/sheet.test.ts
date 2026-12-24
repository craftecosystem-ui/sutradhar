import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ContentType } from '../../src/shared/manifest'
import type { RecordRow } from '../../src/shared/types'
import { fromCsv, toCsv } from '../../src/ui/lib/csv'
import { compare, sheetOf } from '../../src/ui/lib/sheet'

test('what goes out comes back the same', () => {
  const rows = [['id', 'title'], ['a', 'He said "no", twice;\nand left'], ['b', '=HYPERLINK("x")'], ['c', '-1.5'], ['d', "'tis"], ['e', 'தமிழ்'], ['f', '']]
  assert.deepEqual(fromCsv(toCsv(rows)), rows)
  assert.ok(toCsv([['=1+1']]).includes("'=1+1"), 'a spreadsheet does not run it')
})
test('Excel’s semicolons are read', () => assert.deepEqual(fromCsv('id;title\r\na;x,y\r\n'), [['id', 'title'], ['a', 'x,y']]))

const type = { id: 'piece', fields: [{ path: 'title', label: 'Title', control: 'text', group: 'Label' }, { path: 'height', label: 'Height', control: 'number', group: 'Place', min: 0, max: 6 }, { path: 'visible', label: 'On show', control: 'switch', group: 'Rules' }, { path: 'data', label: 'Data', control: 'json', group: 'Rules' }] } as unknown as ContentType
const row = (id: string, item: object) => ({ id, type: 'piece', exhibition: 'e', title: id, item: { id, ...item }, base: 's' }) as unknown as RecordRow
const rows = [row('a', { title: 'A', height: 1.5, visible: true }), row('b', { title: 'B' })]

test('an untouched file changes nothing', () => assert.deepEqual(compare(type, fromCsv(toCsv(sheetOf(type, rows))), rows), { found: [], wrong: [] }))
test('only the cells that differ, and each mistake with its line', () => {
  const s = sheetOf(type, rows)
  s[2][s[0].indexOf('height')] = '1,75'
  s[3][s[0].indexOf('height')] = '9'
  s[3][s[0].indexOf('visible')] = 'maybe'
  s.push(['ghost', 'e', 'x', '', ''])
  const { found, wrong } = compare(type, s, rows)
  assert.deepEqual(found.map((d) => [d.row.id, d.field.path, d.before, d.after]), [['a', 'height', 1.5, 1.75]])
  assert.equal(wrong.length, 3)
  assert.match(wrong[0], /Line 4, Height: At most 6/)
})
test('a file without ids is refused as a whole', () => assert.equal(compare(type, [['title'], ['x']], rows).wrong.length, 1))
test('a path that means different things for different kinds is read as this record has it', () => {
  const t = { id: 'object', fields: [{ path: 'width', label: 'Width', control: 'number', group: 'Model', max: 1, when: { path: 'kind', in: ['rack'] } }, { path: 'width', label: 'Width', control: 'number', group: 'Model', max: 9, when: { path: 'kind', in: ['wall'] } }] } as unknown as ContentType
  const r = [row('w', { kind: 'wall', width: 2 }), row('r', { kind: 'rack', width: 0.5 })]
  const s = sheetOf(t, r)
  assert.equal(s[0].filter((h) => h === 'width').length, 1)
  s[2][2] = '5'
  s[3][2] = '5'
  const { found, wrong } = compare(t, s, r)
  assert.deepEqual(found.map((d) => d.row.id), ['w'])
  assert.equal(wrong.length, 1)
})
