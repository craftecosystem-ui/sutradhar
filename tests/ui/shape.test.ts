import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Manifest } from '../../src/shared/manifest'
import * as S from '../../src/ui/lib/shape'

const empty = () => Manifest.parse({ schema: 1, id: 'try', name: 'Try', craft: '', state: 'draft' })
const ok = (m: Manifest) => { const r = Manifest.safeParse(m); assert.ok(r.success, r.success ? '' : JSON.stringify(r.error.issues[0])); return m }
const field = (o: Partial<S.FieldForm>) => ({ ...S.formOf(), ...o })
const full = () => ok(S.withStand(S.withRoom(S.withType(S.withLanguage(empty(), S.TONGUES[5]), { name: 'Sari', plural: 'Saris', many: true }), { ...S.roomForm(empty()), name: 'Hall' }), { ...S.standForm(S.withRoom(empty(), { ...S.roomForm(empty()), name: 'Hall' }), 'hall'), name: 'By the door' }))

test('from nothing to a kind of work, a language, a room and a stand, each a description the server’s own schema takes', () => {
  const m = full()
  assert.deepEqual([m.types[0].id, m.rooms[0].id, m.stands[0].id, m.levels[0].id, m.languages.map((l) => l.id).join()], ['sari', 'hall', 'by-the-door', 'ground', 'en,hi'])
  assert.deepEqual(m.stands[0].fits, ['sari'])
  assert.deepEqual(m.types[0].fields[0].translations, { path: 'i18n.{lang}.title', languages: ['hi'] })
  assert.deepEqual(empty().types, [], 'the old one is as it was')
})
test('names for the data: never id, never a number first, never twice, also from a label in another script', () => {
  assert.equal(S.nameFor('Year made', []), 'yearMade')
  assert.equal(S.nameFor('Year made', ['yearMade']), 'yearMade2')
  for (const l of ['id', 'constructor', '3 colours', 'रंग', '***']) assert.match(S.nameFor(l, []), /^(?!id$|constructor$)[A-Za-z_][\w-]*$/, l)
  assert.equal(S.idFor('Ajrakh Print', []), 'ajrakh-print')
})
test('a field keeps its name in the data and its kind, a choice the values of words that stay', () => {
  let m = ok(S.withField(full(), 'sari', field({ label: 'Dye', control: 'choice', options: 'Indigo\nMadder' })))
  const was = m.types[0].fields.at(-1)!
  m = ok(S.withField(m, 'sari', { ...S.formOf(was), label: 'Colour', control: 'number', options: 'Madder\nLac' }, 'dye'))
  const f = m.types[0].fields.at(-1)!
  assert.deepEqual([f.path, f.control, f.label], ['dye', 'choice', 'Colour'])
  assert.deepEqual(f.options, [{ value: 'madder', label: 'Madder' }, { value: 'lac', label: 'Lac' }])
})
test('what is missing is said, and nothing half made comes out', () => {
  const m = full()
  assert.throws(() => S.withField(m, 'sari', field({ label: 'A', control: 'choice' })), /one on each line/)
  assert.throws(() => S.withField(m, 'sari', field({ label: 'A', control: 'slider' })), /least and the most/)
  assert.throws(() => S.withField(m, 'sari', field({ label: 'A', control: 'item' })), /leads to/)
  assert.throws(() => S.withoutField(m, 'sari', 'title'), /has to stay/)
  assert.throws(() => S.withoutRoom(m, 'hall'), /stands in it/)
  assert.throws(() => S.withStand(m, { ...S.standForm(m, 'hall'), x: 99 }), /not in Hall/)
  const two = S.withField(S.withType(m, { name: 'Loom', plural: '', many: true }), 'loom', field({ label: 'For', control: 'item', to: 'sari' }))
  assert.throws(() => S.withoutType(ok(two), 'sari'), /Loom/)
})
test('fields inside a list go with it; the stand field goes from the type too', () => {
  let m = S.withField(full(), 'sari', field({ label: 'Steps', control: 'list' }))
  m = ok(S.withField(m, 'sari', field({ label: 'Title', inside: 'steps' })))
  assert.equal(m.types[0].fields.at(-1)?.path, 'steps[].title')
  assert.ok(!S.withoutField(m, 'sari', 'steps').types[0].fields.some((f) => f.path.startsWith('steps')))
  assert.equal(ok(S.withoutField(m, 'sari', 'stand')).types[0].standPath, undefined)
})
test('a room that moves takes its stands along; a form left alone changes nothing', () => {
  const m = full()
  const f = S.roomForm(m, m.rooms[0])
  assert.deepEqual(S.withRoom(m, f, 'hall').rooms, m.rooms)
  const far = ok(S.withRoom(m, { ...f, x: f.x + 10 }, 'hall'))
  assert.equal(far.stands[0].at[0], m.stands[0].at[0] + 10)
  assert.deepEqual(S.withStand(m, S.standForm(m, 'hall', m.stands[0]), 'by-the-door').stands, m.stands)
})
test('a language added reaches every field that is translated, and none that was kept to English', () => {
  let m = S.withField(full(), 'sari', field({ label: 'Mark', translate: false }))
  m = ok(S.withLanguage(m, S.TONGUES.find((l) => l.id === 'ur')!))
  assert.deepEqual(m.types[0].fields.find((x) => x.path === 'title')?.translations?.languages, ['hi', 'ur'])
  assert.equal(m.types[0].fields.find((x) => x.path === 'mark')?.translations, undefined)
  assert.equal(new Set(S.TONGUES.map((l) => l.id)).size, 22)
})
test('a plan is taken out, changed and brought back; a wrong file is refused in words', () => {
  const m = { museum: 'x', levels: [{ id: 'g', name: 'Ground', y: 0 }], rooms: [{ id: 'a' }], doors: [], standKinds: [{ id: 'p', name: 'P' }], stands: [], types: [{ id: 't' }] } as unknown as Manifest
  const file = JSON.stringify({ ...S.planIn(m), rooms: [{ id: 'a' }, { id: 'b' }] })
  const next = S.withPlan(m, '\uFEFF' + file)
  assert.equal(next.rooms.length, 2)
  assert.equal(next.types, m.types)
  for (const bad of ['', 'x', '[]', 'null', '{"rooms":[]}', '{"rooms":{},"levels":[]}']) assert.throws(() => S.withPlan(m, bad), Error)
})
