/** The screens' own rules against the real museums' manifests and content: what no made-up museum would show. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { CONTROLS, type Manifest } from '../../src/shared/manifest'
import type { Json } from '../../src/shared/types'
import { entryName, inEntry } from '../../src/ui/lib/entries'
import { fieldAt, needs } from '../../src/ui/lib/fields'
import { gaps } from '../../src/ui/lib/gaps'
import { headings, holder } from '../../src/ui/lib/settings'
import { troubles } from '../../src/ui/lib/troubles'
import { at } from '../../src/ui/lib/value'

const read = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8')) as unknown
const museums = fs.readdirSync('museums').filter((d) => fs.existsSync(`museums/${d}/manifest.json`))
const control = fs.readFileSync('src/ui/fields/FieldControl.tsx', 'utf8')

test('there is a control for every kind of field', () => {
  for (const c of CONTROLS) assert.ok(c === 'text' || control.includes(`case '${c}'`), c)
})
for (const id of museums) {
  const m = read(`museums/${id}/manifest.json`) as Manifest
  const file = `museums/${id}/content.json`
  const content = (fs.existsSync(file) ? read(file) : {}) as Record<string, Record<string, unknown>[] | Record<string, unknown>>
  const rows = (type: string) => { const c = content[type]; return Array.isArray(c) ? c : [] }

  test(`${id}: every setting has a heading, a type and a record that holds it`, () => {
    assert.equal(headings(m).flatMap((h) => h.settings).length, m.settings.length)
    for (const s of m.settings) {
      const t = m.types.find((x) => x.id === s.type)
      assert.ok(t, s.id)
      assert.ok(holder(m, s, t), `${s.id}: which record?`)
      assert.ok(fieldAt(t, s.path, {}) ?? s.control, s.id)
      assert.ok(needs(m, t, s.path))
    }
  })
  test(`${id}: every list of groups opens into fields, and its entries have names`, () => {
    for (const t of m.types)
      for (const f of t.fields.filter((x) => x.control === 'list')) {
        const deep = inEntry(m, f)
        assert.ok(deep.length, `${t.id} ${f.path} has no fields inside`)
        const nameless = rows(t.id).flatMap((r) => (Array.isArray(at(r, f.path)) ? (at(r, f.path) as Json[]) : [])).filter((e) => !entryName(e, deep))
        if (nameless.length) console.log(`${id} ${t.id} ${f.path}: ${nameless.length} without a name, numbered instead`)
      }
  })
  test(`${id}: the plan finds nothing wrong with what is published`, () => {
    const all = m.types.filter((t) => t.standPath).flatMap((t) => rows(t.id).map((r) => ({ type: t.id, id: String(r.id), title: String((t.titlePath && at(r, t.titlePath)) ?? r.id), stand: (at(r, t.standPath!) as string | undefined) ?? null, state: 'live' as const })))
    assert.deepEqual(troubles(m, all as never), [])
  })
  test(`${id}: what is looked for as missing are fields it has`, () => {
    for (const g of gaps(m)) assert.ok(m.types.find((t) => t.id === g.type)?.fields.some((f) => f.path === g.path || (g.lang && f.translations?.path.replaceAll('{lang}', g.lang) === g.path)), g.path)
  })
  test(`${id}: every record’s title can be read`, () => {
    for (const t of m.types) for (const r of t.titlePath ? rows(t.id) : []) assert.ok(at(r, t.titlePath!), `${t.id} ${String(r.id)}`)
  })
}
