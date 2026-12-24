import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { refusalOf, type Item, type Writer } from '../../src/shared/manifest'
import { contentOf, gateOf, manifestOf, MUSEUMS, urlOf, type MuseumId } from './read'

/** What the pavilion's own server drops from its own tour when it is saved (told in the manifest's `leftOver`). */
const DROPPED = ['chapter', 'cue', 'perch']
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

for (const id of MUSEUMS) {
  test(`${id}: everything the build brings passes its own gate unchanged`, async () => {
    const gate = await gateOf(id), content = contentOf(id)
    let n = 0
    for (const [type, items] of Object.entries(content)) for (const item of items) {
      const want = copy(item)
      if (id === 'clay' && type === 'tour') for (const s of want.stops as Item[]) for (const k of DROPPED) delete s[k]
      // an exhibition that is there already; the others also as new records
      for (const previous of type === 'exhibitions' ? [item] : [null, item]) assert.deepEqual(gate.normalise(type, item, previous), want, `${type} ${item.id}`)
      n++
    }
    assert.ok(n > 80, `${n} items`)
  })

  test(`${id}: nothing in what the build brings stops it from being published`, async () => {
    assert.deepEqual((await gateOf(id)).check(contentOf(id), { quick: true }).filter((p) => p.level === 'block'), [])
  })

  test(`${id}: the gate needs nothing round it, and gives the same twice`, async () => {
    const text = readFileSync(urlOf(`${id}/gate.mjs`), 'utf8')
    assert.doesNotMatch(text, /^\s*import\b|\bimport\s*\(|\brequire\s*\(/m)
    const tail = /export \{\s*([\w$]+) as default\s*\};?\s*$/.exec(text)
    assert.ok(tail)
    // a bare JavaScript machine: no process, no fetch, no document, no URL (`structuredClone` is in every one we use)
    const run = (type: string, item: Item) => vm.runInNewContext(`${text.slice(0, tail.index)}\nJSON.stringify([${tail[1]}.normalise(__type, JSON.parse(__item)), ${tail[1]}.check({}, { quick: true })])`, { __type: type, __item: JSON.stringify(item), structuredClone }) as string
    const makers = contentOf(id).makers[0]
    assert.equal(run('makers', makers), run('makers', makers))
  })

  test(`${id}: the manifest and the gate know the same types`, async () => {
    assert.deepEqual([...(await gateOf(id)).types].sort(), manifestOf(id).types.map((t) => t.id).sort())
  })
}

type Wrong = [type: string, field: string, change: (v: Item) => unknown, writer?: Writer]
const set = (path: string, value: unknown) => (v: Item) => {
  const keys = path.split('.'), last = keys.pop() as string
  let at = v as Record<string, unknown>
  for (const k of keys) at = (at[k] ??= {}) as Record<string, unknown>
  at[last] = value
}
const GALLERY: Wrong[] = [
  ['artworks', 'title', set('title', '')],
  ['artworks', 'placement.at', set('placement.at', 999)],
  ['artworks', 'id', set('id', 'no spaces please')],
  ['artworks', 'placement.surface', set('placement.surface', '')],
  ['tour', 'stops[0].title', set('stops.0.title', '')],
  ['tour', 'stops[1].view', set('stops.1.view.x', 900)],
  ['tour', 'stops[0].dwellSec', set('stops.0.dwellSec', 0)],
  ['makers', 'name', set('name', '')],
  ['makers', 'website', set('website', 'javascript:alert(1)')],
  ['exhibitions', 'theme.accent', set('theme.accent', 'red')],
  ['exhibitions', 'slug', set('slug', 'No Slug')],
  ['exhibitions', 'status', set('status', 'draft')],
  ['introduction', 'title', set('title', 7)],
]
const WRONG: Record<MuseumId, Wrong[]> = {
  'hand-block': GALLERY,
  clay: GALLERY,
  stone: [
    ['sculptures', 'title', set('title', ' ')],
    ['sculptures', 'height', set('height', 80)],
    ['sculptures', 'slot', set('slot', 'the-moon')],
    ['sculptures', 'license', set('license', 'mine')],
    ['sculptures', 'tint', set('tint', 'grey')],
    ['sculptures', 'source', set('source', 'http://example.org')],
    ['sculptures', 'model', set('model', '/pieces/../secret')],
    ['sculptures', 'warmth', set('warmth', 100)],
    ['film', 'stops[2].t', set('stops.2.t', 0)],
    ['film', 'stops[1].hour', set('stops.1.hour', 'noon')],
    ['opening', 'hour', set('hour', 'noon')],
    ['makers', 'name', set('name', '')],
    ['exhibitions', 'title', set('title', '')],
  ],
}
for (const id of MUSEUMS) test(`${id}: ${WRONG[id].length} wrong records are refused, each with its field`, async () => {
  const gate = await gateOf(id), content = contentOf(id)
  for (const [type, field, change, writer] of WRONG[id]) {
    const item = copy(content[type][0])
    const previous = copy(item)
    change(item)
    let said: unknown = 'taken'
    try { gate.normalise(type, item, previous, writer) } catch (e) { said = refusalOf(e) ?? e }
    assert.equal((said as { field?: string }).field, field, `${type} ${field}: ${said instanceof Error ? said.stack : JSON.stringify(said)}`)
    assert.ok((said as { message: string }).message.length > 5)
  }
})

test('stone: only an admin lifts a hold, and only with its reason', async () => {
  const gate = await gateOf('stone'), held: Item = { ...contentOf('stone').sculptures[0], held: true }
  const lifted: Item = { ...held, held: false, material: 'Sandstone', confirmed: true, releaseNote: 'Seen by the lending museum.' }
  const refusal = (item: Item, writer: Writer) => { try { gate.normalise('sculptures', item, held, writer); return null } catch (e) { return refusalOf(e) } }
  assert.deepEqual(refusal(lifted, {}), { field: 'held', message: 'Only an admin can lift a hold.', adminOnly: true })
  assert.equal(refusal({ ...lifted, releaseNote: '' }, { admin: true })?.field, 'releaseNote')
  assert.equal(refusal(lifted, { admin: true }), null)
  assert.equal(gate.normalise('sculptures', lifted, held, { admin: true, restoring: true }).held, true)
})

test('stone: the whole is refused when two works share a stand or one has no licence', async () => {
  const gate = await gateOf('stone'), content = contentOf('stone'), [a, b] = content.sculptures
  b.slot = a.slot
  delete a.license
  const said = gate.check(content, { quick: true }).filter((p) => p.level === 'block').map((p) => `${p.on} ${p.field}`)
  assert.ok(said.includes(`${a.id} license`) && said.includes(`${b.id} slot`), said.join(', '))
})

test('clay: objects without the mark of this building are reported', async () => {
  const gate = await gateOf('clay'), content = contentOf('clay')
  content.objects = content.objects.filter((o) => o.kind !== 'spectacle')
  assert.deepEqual(gate.check(content).filter((p) => p.level === 'block').map((p) => p.field), ['props.layoutEpoch'])
})
