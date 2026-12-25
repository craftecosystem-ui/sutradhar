/** The headings of the screen "Everything", tried on the ledgers of all museums. */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { test } from 'node:test'
import type { ControlLine } from '../../src/shared/types'
import { headingOf, placeOf } from '../../src/ui/lib/headings'
import { AREA, named } from '../../src/ui/lib/lines'

type L = Pick<ControlLine, 'id' | 'name' | 'area'>
const museums = readdirSync('museums').filter((m) => existsSync(`museums/${m}/control.json`)).map((m) => ({ m, lines: (JSON.parse(readFileSync(`museums/${m}/control.json`, 'utf8')) as { items: L[] }).items }))
const under = (lines: readonly L[], area: L['area']) => { const g = new Map<string, L[]>(); for (const l of lines) if (l.area === area) g.set(headingOf(l), [...(g.get(headingOf(l)) ?? []), l]); return g }

test('a sentence of the home page stands under the section it is read in', () => {
  const at = (id: string, name = 'x') => headingOf({ id, name, area: 'home' })
  assert.equal(at('front.visit.best'), 'How to visit')
  assert.equal(at('front.step.1.text'), 'How to visit')
  assert.equal(at('front.step.inside'), 'The last picture')
  assert.equal(at('front.space.atrium.picture'), 'Rooms')
  assert.equal(at('front.access.draft', 'Empty as made (access.draft)'), 'For everyone')
  assert.equal(at('front.newthing.title'), 'Newthing')
  assert.equal(at('home.news'), 'The page as a whole')
  assert.equal(at('introduction.title', 'Title (introduction)'), 'Introduction')
  assert.deepEqual(named({ id: 'front.nav.map', area: 'home', name: 'Map (M)' }), ['Map (M)', ''])
  assert.ok(placeOf('home', 'Rooms') < placeOf('home', 'How to visit') && placeOf('home', 'How to visit') < placeOf('home', 'Newthing'))
})

for (const { m, lines } of museums) test(`${m}: every line has a sensible heading, and no heading is a heap`, () => {
  // a new kind of word is given its heading in src/ui/lib/headings.ts
  for (const l of lines) if (/^(front|words)\./.test(l.id)) assert.ok(placeOf(l.area, headingOf(l)) < placeOf(l.area, ''), `${l.id} has no heading of its own`)
  for (const l of lines) assert.ok(headingOf(l).trim() && headingOf(l) !== 'In general', l.id)
  for (const area of Object.keys(AREA) as L['area'][]) for (const [h, g] of under(lines, area)) assert.ok(g.length <= 130, `${g.length} lines under ${h}`)
  if (process.env.SHOW) for (const a of ['home', 'languages', 'works', 'walks', 'bazaar', 'visitors'] as const) console.log(m, a, [...under(lines, a)].sort((x, y) => placeOf(a, x[0]) - placeOf(a, y[0])).map(([h, g]) => `${h} ${g.length}`).join(', '))
})
