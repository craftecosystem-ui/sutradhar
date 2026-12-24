import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { contrast } from '../../src/ui/lib/colour'

const css = readFileSync(new URL('../../src/ui/styles/tokens.css', import.meta.url), 'utf8')
/** The colours in the block that begins with these words. */
const block = (head: string, from = 0) => {
  const a = css.indexOf(head, from)
  assert.ok(a >= 0, `no block ${head}`)
  const body = css.slice(a + head.length, css.indexOf('}', a))
  return Object.fromEntries([...body.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]))
}
const light = block(':root {')
const dark = block(":root[data-theme='dark'] {")
const strongLight = { ...light, ...block(":root[data-contrast='strong'] {") }
const strongDark = { ...dark, ...block(":root[data-contrast='strong'][data-theme='dark'] {") }

const reads = (t: Record<string, string>, ink: string, ground: string, least: number, name: string) => {
  const c = contrast(t[ink], t[ground])
  assert.ok(c >= least, `${name}: ${ink} on ${ground}: ${c.toFixed(2)}`)
}
for (const [name, t] of Object.entries({ light, dark, strongLight, strongDark })) {
  test(`${name}: words are easy to read on every ground they stand on, 4.5 to 1`, () => {
    for (const ground of ['paper', 'soft', 'raised', 'tint', 'row', 'over', 'well'])
      for (const ink of ['ink', 'mute', 'accent', 'accent-dark']) reads(t, ink, ground, 4.5, name)
    for (const ground of ['paper', 'soft', 'raised', 'tint', 'row', 'over']) for (const ink of ['red', 'green', 'amber']) reads(t, ink, ground, 4.5, name)
    for (const c of ['red', 'green', 'amber']) for (const ink of [c, 'ink']) reads(t, ink, c + '-soft', 4.5, name)
    for (const ground of ['fill', 'fill-over', 'red-fill']) reads(t, 'on-fill', ground, 4.5, name)
    for (const ink of ['on-note', 'note-act']) reads(t, ink, 'note', 4.5, name)
    reads(t, 'ink', 'lift', 4.5, name)
    // what cannot be pressed now is still read
    reads(t, 'on-off', 'off', 4.5, name)
  })
  test(`${name}: the edges of fields, the ring and what is ticked are seen, 3 to 1`, () => {
    for (const ground of ['paper', 'soft', 'raised', 'row']) for (const c of ['edge', 'focus', 'fill']) reads(t, c, ground, 3, name)
    for (const ground of ['tint', 'over', 'well']) reads(t, 'focus', ground, 3, name)
  })
}
test('"as the computer" is the same dark as the chosen dark', () => {
  assert.deepEqual(block(":root[data-theme='auto'] {"), dark)
  assert.deepEqual(Object.keys(dark).sort(), Object.keys(light).sort(), 'every colour is said in both')
})
test('white words and the white ring on every colour of the band', () => {
  const band = css.match(/--band: ([^;]+);/)?.[1] ?? ''
  const stops = band.match(/#[0-9a-f]{6}/g) ?? []
  assert.equal(stops.length, 4)
  for (const s of stops) assert.ok(contrast('#ffffff', s) >= 4.5, s)
})
