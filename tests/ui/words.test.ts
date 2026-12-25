import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clock, difference } from '../../src/ui/controls/words'

const say = (a: string, b: string) => difference(a, b).map((x) => ({ same: '', gone: '-', new: '+' })[x.kind] + x.text.trim())
test('only the words that became other are marked', () => {
  assert.deepEqual(say('a red cloth', 'a blue cloth'), ['a', '-red', '+blue', 'cloth'])
  assert.deepEqual(say('dyed with indigo.', 'dyed with indigo and madder.'), ['dyed with', '-indigo.', '+indigo and madder.'])
  assert.deepEqual([say('', 'new'), say('old', ''), say('same', 'same'), say('', '')], [['+new'], ['-old'], ['same'], []])
})
test('the text after is whole again from its parts, whatever the script', () => {
  for (const [a, b] of [['नीला कपड़ा हाथ से', 'लाल कपड़ा हाथ से छपा'], ['one  two\nthree', 'one two\n\nfour three'], ['அ ஆ இ', 'இ ஆ அ']]) {
    assert.equal(difference(a, b).filter((x) => x.kind !== 'gone').map((x) => x.text).join(''), b)
  }
})
test('very long texts do not stop the page', () => {
  const a = Array.from({ length: 9000 }, (_, i) => 'w' + i).join(' '), t = Date.now()
  assert.ok(difference(a, a.split(' ').reverse().join(' ')).length <= 3 && Date.now() - t < 2000)
})
test('the time of a sound', () => assert.deepEqual([clock(0), clock(75.9), clock(3700), clock(NaN)], ['0:00', '1:15', '1:01:40', '0:00']))
