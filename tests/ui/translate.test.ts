import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import type { RecordRow } from '../../src/shared/types'
import { fromCsv, toCsv } from '../../src/ui/lib/csv'
import { firstLang, HEAD, wordsIn, wordsOut } from '../../src/ui/lib/translate'

const type = { id: 'piece', fields: [
  { path: 'title', label: 'Title', control: 'text', group: 'Label', maxLength: 20, translations: { path: 'i18n.{lang}.title', languages: ['ta', 'ur'] } },
  { path: 'note', label: 'Note', control: 'text', group: 'Label' },
] }
const m = { types: [type] } as unknown as Manifest
const row = (id: string, item: object) => ({ id, type: 'piece', exhibition: 'e', title: id, item: { id, ...item }, base: 's' }) as unknown as RecordRow
const rows = [row('a', { title: 'Lamp', i18n: { ta: { title: 'விளக்கு' } } }), row('b', { title: 'Horse' }), row('c', {})]

test('a translator gets what is missing, or everything; never what is empty in English', () => {
  assert.deepEqual(wordsOut(type as never, rows, 'ta', true).map((l) => l[2]), ['b'])
  assert.deepEqual(wordsOut(type as never, rows, 'ta', false).map((l) => l[2]), ['a', 'b'])
  assert.deepEqual(wordsOut(type as never, rows, 'de', false), [])
})
test('what comes back is compared; empty lines take nothing away', () => {
  const sheet = [HEAD, ...wordsOut(type as never, rows, 'ta', false)]
  assert.deepEqual(wordsIn(m, fromCsv(toCsv(sheet)), rows, 'ta'), { found: [], wrong: [] })
  sheet[1] = [...sheet[1].slice(0, 6), '']
  sheet[2] = [...sheet[2].slice(0, 6), 'குதிரை']
  const r = wordsIn(m, fromCsv(toCsv(sheet)), rows, 'ta')
  assert.deepEqual(r.found.map((w) => [w.row.id, w.path, w.before, w.after]), [['b', 'i18n.ta.title', '', 'குதிரை']])
})
test('mistakes are named with their line', () => {
  const l = (id: string, en: string, t: string) => ['piece', 'e', id, 'title', 'Title', en, t]
  const r = wordsIn(m, [HEAD, l('ghost', 'x', 'y'), l('b', 'Horse', 'x'.repeat(21)), l('a', 'Old lamp', 'new')], rows, 'ta')
  assert.equal(r.found.length, 1)
  assert.equal(r.wrong.length, 3)
  assert.equal(wordsIn(m, [['id']], rows, 'ta').wrong.length, 1)
})
test('where nobody has chosen, Hindi is the first language, else the first of the list', () => {
  assert.equal(firstLang([{ id: 'as' }, { id: 'hi' }])?.id, 'hi'); assert.equal(firstLang([{ id: 'ur' }, { id: 'ta' }])?.id, 'ur'); assert.equal(firstLang<{ id: string }>([]), undefined)
})
