import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bars, clock, linkOf, secretIn, step, type Event, type Step } from '../../src/ui/lib/story'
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
test('every language of the page has every word; one without falls back to English', () => {
  const keys = Object.keys(wordsFor('en').w)
  for (const l of TELL_LANGUAGES) assert.deepEqual(Object.keys(wordsFor(l).w).sort(), [...keys].sort())
  assert.equal(wordsFor('ta').lang, 'en')
})
