import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readColour, sayColour, tint, toHex, toHsv } from '../../src/ui/controls/colour'

test('a colour is read as people write it', () => {
  const want: Record<string, string | null> = { '#1D3A8A': '#1d3a8a', c33: '#cc3333', 'rgb(29, 58, 138)': '#1d3a8a', '29 58 138': '#1d3a8a', '300 0 0': null, '#12345': null, red: null, '': null }
  for (const [t, c] of Object.entries(want)) assert.equal(readColour(t), c, t)
})
test('there and back gives the same colour', () => {
  for (const c of ['#000000', '#ffffff', '#1d3a8a', '#a3312b', '#d99a1c', '#00ff00', '#ff00ff', '#7f7f80', '#010203']) assert.equal(toHex(toHsv(c)), c)
})
test('a hue given to a grey, a white or a black is seen at once, and a colour keeps its strength', () => {
  for (const c of ['#808080', '#ffffff', '#000000']) assert.equal(sayColour(toHex(tint(toHsv(c), 120))).includes('green'), true, c)
  assert.deepEqual(tint({ h: 10, s: 0.3, v: 0.4 }, 200), { h: 200, s: 0.3, v: 0.4 })
})
test('a colour has words', () => {
  assert.deepEqual(['#000000', '#ffffff', '#808080', '#ff0000', '#00194d', '#ffc0c0'].map(sayColour), ['black', 'white', 'grey', 'red', 'dark blue', 'light red'])
})
