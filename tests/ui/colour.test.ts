import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toHex, toHsl } from '../../src/ui/lib/colour'

test('a colour goes through hue, strength and lightness and comes back nearly the same', () => {
  for (const c of ['#000000', '#ffffff', '#808080', '#ff0000', '#c86432', '#2050d8', '#0c7a54']) {
    const back = toHex(toHsl(c))
    for (const i of [1, 3, 5]) assert.ok(Math.abs(parseInt(c.slice(i, i + 2), 16) - parseInt(back.slice(i, i + 2), 16)) <= 4, `${c} became ${back}`)
  }
  assert.deepEqual(toHsl('#00ff00'), [120, 100, 50])
})
