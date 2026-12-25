import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bars, clock, linkOf, secretIn, step, type Event, type Step } from '../../src/ui/lib/story'
import type { ContentType, Manifest } from '../../src/shared/manifest'
import { CONSENT_USES, consentParts, consentText, TELL, wholeText } from '../../src/shared/tell-words'
import { placesFor } from '../../src/ui/lib/story-places'
import { TELL_LANGUAGES, wordsFor } from '../../src/ui/lib/tell-words'

const walk = (from: Step, ...e: Event[]) => e.reduce(step, from)
test('speak, stop, send, thank you; a failed sending leads back to the recording', () => {
  assert.equal(walk('ready', 'speak', 'stop', 'send', 'arrived'), 'thanks')
  assert.equal(walk('ready', 'speak', 'stop', 'send', 'failed'), 'check')
  assert.equal(walk('check', 'again', 'stop'), 'check')
  assert.equal(walk('thanks', 'again'), 'ready')
})
test('a recording found late does not interrupt one that runs', () => {
  assert.equal(step('ready', 'found'), 'check')
  assert.equal(step('hears', 'found'), 'hears')
  assert.equal(step('sends', 'found'), 'sends')
})
test('always as many bars, never above one, silence stays flat', () => {
  assert.deepEqual([bars([]).length, bars([1]).length, bars(Array(999).fill(0.3)).length], [24, 24, 24])
  assert.ok(bars([0.01, 9, 0.4]).every((b) => b >= 0 && b <= 1))
  assert.ok(Math.max(...bars([0.001, 0.002])) < 0.1)
  assert.equal(clock(125.7), '2:05')
})
test('the secret stands behind the # and comes back whole; anything else is no secret', () => {
  const s = 'aB3_-'.repeat(8)
  assert.equal(secretIn(new URL(linkOf('https://x.example', s)).hash), s)
  for (const h of ['', '#', '#short', '#' + 'a'.repeat(30) + '/..']) assert.equal(secretIn(h), null)
})
test('every language of the page has every word, and nothing is filled in that the others do not have', () => {
  const keys = Object.keys(TELL.en) as (keyof typeof TELL.en)[], holes = (x: string) => [...x.matchAll(/\{\w+\}/g)].map(String).sort()
  for (const l of TELL_LANGUAGES) {
    assert.deepEqual(Object.keys(TELL[l]).sort(), [...keys].sort())
    for (const k of keys) assert.deepEqual(holes(TELL[l][k]), holes(TELL.en[k]), `${l}: ${k}`)
  }
  // English only where nobody agrees to anything
  assert.equal(wordsFor('ta').lang, 'en')
})
test('what is kept as agreed to is every sentence that stood on the page, with what was ticked and what was not', () => {
  const x = { museum: 'A museum', title: 'a cloth', ask: 'Asha' }
  for (const l of TELL_LANGUAGES) {
    const w = TELL[l], p = consentParts(w, x), said = consentText(w, x, ['voice'])
    for (const s of [p.head, ...p.above, ...p.below]) assert.ok(said.includes(s), s)
    for (const u of CONSENT_USES) assert.ok(said.includes(`${u === 'voice' ? '☑' : '☐'} ${w[u]}`), u)
    assert.ok(!/\{\w+\}/.test(said) && said.includes('Asha') && said.length < 4000)
    // an owner reads all of it
    for (const v of Object.values(w)) assert.ok(wholeText(w).includes(v))
  }
})
test('agreed words go where the language of the story is shown, the long fields first', () => {
  const f = (path: string, control: string, translations?: object) => ({ path, label: path, control, group: 'Words', translations })
  const t = { id: 'works', titlePath: 'title', fields: [f('title', 'text'), f('year', 'text'), f('about', 'longtext', { path: 'i18n.{lang}.about', languages: ['hi'] }), f('photos[].about', 'longtext')] } as unknown as ContentType, m = { languages: [{ id: 'en', name: 'English' }, { id: 'hi', name: 'Hindi' }, { id: 'ta', name: 'Tamil' }] } as unknown as Manifest
  assert.deepEqual(placesFor(m, t, 'en').map((x) => x.value), ['about', 'year'])
  assert.deepEqual(placesFor(m, t, 'hi'), [{ value: 'i18n.hi.about', label: 'about, Hindi' }])
  assert.deepEqual(placesFor(m, t, 'ta'), [])
})
