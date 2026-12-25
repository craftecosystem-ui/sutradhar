import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isDay, monday, months, page, plus, readDay, readTime, sayDay, sayTime, today, weekday } from '../../src/ui/controls/days'

const now = '2026-12-25'
test('a day is read as people in India write it', () => {
  const want: Record<string, string | null> = { '31/12/2026': '2026-12-31', '31.12.26': '2026-12-31', '3-1': '2026-01-03', '31 dec': '2026-12-31', '31st December 2027': '2027-12-31', 'Dec 31, 2026': '2026-12-31', '2027-02-28': '2027-02-28', today: now, Tomorrow: '2026-12-26', '+7': '2027-01-01', '5sept': '2026-09-05', '31/2/2026': null, '29/2/2028': '2028-02-29', '12/31/2026': null, soon: null, '': null, '31': null }
  for (const [t, d] of Object.entries(want)) assert.equal(readDay(t, now), d, t)
})
test('hours', () => {
  const want: Record<string, string | null> = { '9 pm': '21:00', '9.30pm': '21:30', '21': '21:00', '2130': '21:30', '12 am': '00:00', '12:15 p.m.': '12:15', '9': '09:00', '25': null, '13 pm': null, '9:75': null, x: null }
  for (const [t, d] of Object.entries(want)) assert.equal(readTime(t), d, t)
  assert.deepEqual([sayTime('00:05'), sayTime('12:00'), sayTime('21:30')], ['12:05 am', '12:00 pm', '9:30 pm'])
})
test('days are counted without hours, over the ends of months and years', () => {
  assert.deepEqual([plus('2026-12-31', 1), plus('2028-03-01', -1), months('2027-01-31', 1), months('2026-12-15', -12)], ['2027-01-01', '2028-02-29', '2027-02-28', '2025-12-15'])
  assert.deepEqual([weekday('2026-12-25'), monday('2026-12-25'), sayDay('2026-12-05')], [4, '2026-12-21', '5 Dec 2026'])
  assert.deepEqual([isDay('2026-02-30'), isDay('2026-12-25'), isDay('')], [false, true, false])
  assert.equal(today(new Date(2026, 11, 25, 0, 5)), now)
})
test('a leaf has six weeks from a Monday on', () => {
  const p = page('2026-12-25')
  assert.deepEqual([p.length, p[0], p[41]], [42, '2026-11-30', '2027-01-10'])
  assert.equal(page('2027-02-10')[0], '2027-02-01')
})
