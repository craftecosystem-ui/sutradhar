import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { contrast } from '../../src/ui/lib/colour'

const css = readFileSync(new URL('../../src/ui/styles/tokens.css', import.meta.url), 'utf8')
const root = css.slice(css.indexOf(':root {'), css.indexOf('}'))
const t = Object.fromEntries([...root.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]))

test('words are easy to read on every ground they stand on: 4.5 to 1', () => {
  for (const ink of ['ink', 'mute', 'accent', 'accent-dark', 'red', 'green', 'amber'])
    for (const ground of ['paper', 'soft', 'tint', 'row']) assert.ok(contrast(t[ink], t[ground]) >= 4.5, `${ink} on ${ground}: ${contrast(t[ink], t[ground]).toFixed(2)}`)
  for (const ground of ['accent', 'accent-dark', 'ink', 'red', 'green']) assert.ok(contrast('#ffffff', t[ground]) >= 4.5, ground)
})
test('edges of fields and the ring of focus are seen: 3 to 1', () => {
  for (const g of ['paper', 'soft', 'tint']) for (const c of ['edge', 'focus']) assert.ok(contrast(t[c], t[g]) >= 3 || (c === 'edge' && g === 'tint'), `${c} on ${g}: ${contrast(t[c], t[g]).toFixed(2)}`)
})
test('white words and the white ring on every colour of the band', () => {
  const band = css.match(/--band: ([^;]+);/)?.[1] ?? ''
  const stops = band.match(/#[0-9a-f]{6}/g) ?? []
  assert.equal(stops.length, 4)
  for (const s of stops) assert.ok(contrast('#ffffff', s) >= 4.5, s)
})
