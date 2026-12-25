/** The same cases each museum runs against its copy of reach.ts. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { nearest, nearness, type At } from '../../src/shared/reach'

const cases = JSON.parse(fs.readFileSync('src/shared/reach.cases.json', 'utf8')) as { at: At; nearness: [string, number][]; nearest: { why: string; rows: [string, string, unknown][]; gives: unknown }[] }
test('the nearest value wins, and what cannot be read is passed over', () => {
  for (const [scope, n] of cases.nearness) assert.equal(nearness(scope, cases.at), n, scope)
  for (const c of cases.nearest) for (const rows of [c.rows, [...c.rows].reverse()]) assert.deepEqual(nearest(rows.map(([scope, key, json]) => ({ scope, key, json })), 'k', cases.at)?.json ?? null, c.gives, c.why)
  assert.equal(nearness('room:hall', {}), -1)
})
