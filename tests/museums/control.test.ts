/** The ledger (scripts/museums/ledger.mjs): every museum has one, each line is whole, and what is open can only become less. */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { toolOf } from '@/server/agent/controls'
import { TOOLS } from '@/server/agent/tools'
import { Control, isOpen, offered, settable, type Line } from '@/shared/control'
import { Manifest } from '@/shared/manifest'

const { museums, table, wayOf } = (await import('../../scripts/museums/control/table.mjs' as string)) as { museums: () => string[]; table: () => string; wayOf: (l: Line) => { route: string; tool: string | null; test: string } | null }
const { FIXED, THINGS } = (await import('../../scripts/museums/control/things.mjs' as string)) as { FIXED: Record<string, string>; THINGS: { id: string }[] }
const at = (p: string) => new URL(`../../${p}`, import.meta.url)
const json = (p: string) => JSON.parse(readFileSync(at(p), 'utf8')) as unknown
/** How many lines have neither a control nor a reason. Lower a number when gaps are closed; never raise one. */
const OPEN: Record<string, number> = { clay: 0, 'hand-block': 0, metal: 0, stone: 0 }

test('every museum has its ledger, and docs/CONTROL.md is what they say', () => {
  assert.deepEqual(museums(), readdirSync(at('museums')).filter((d) => existsSync(at(`museums/${d}/manifest.json`))))
  assert.ok(readFileSync(at('docs/CONTROL.md'), 'utf8').replaceAll('\r\n', '\n') === table(), 'make it again: npx tsx scripts/museums/ledger.mjs --table')
  assert.equal(new Set(THINGS.map((t) => t.id)).size, THINGS.length)
})
const routes = readFileSync(at('src/server/museum/routes.ts'), 'utf8')
for (const id of museums()) test(`${id}: every line has a control or a reason, or is counted as open`, () => {
  const c = Control.parse(json(`museums/${id}/control.json`)), m = Manifest.parse(json(`museums/${id}/manifest.json`))
  assert.equal(c.museum, id)
  assert.ok(m.state !== 'live' || /^https:\/\/[a-z0-9.-]+$/.test(m.address ?? ''), 'without its address nothing here can show its rooms or pictures')
  for (const t of m.types) for (const f of t.fields) assert.ok(FIXED[`${t.id}.${f.path.replaceAll('[]', '')}`] || c.items.some((l) => 'record' in l.by && l.by.record.type === t.id && l.by.record.path === f.path), `${t.id}.${f.path} has no line`)
  for (const l of c.items.filter(settable)) if ('record' in l.by) {
    const { type, path } = l.by.record
    assert.ok(m.types.find((t) => t.id === type)?.fields.some((f) => f.path === path), `${l.id}: the museum has no such field`)
  }
  for (const l of c.items.filter(offered)) {
    const way = wayOf(l)
    assert.ok(way, `${l.id} can be changed, and nobody says where`)
    assert.ok(routes.includes(`path: '${way.route.split(' ')[1]}'`) && existsSync(at(way.test)), l.id)
    assert.equal(way.tool, toolOf(l), l.id)
    assert.ok(l.people || TOOLS.some((t) => t.name === way.tool), `${l.id} has no tool`)
  }
  for (const l of c.items) assert.ok(!l.instead || settable(l), `${l.id}: only a line that can be set says what does it where it does not reach`)
  assert.equal(c.items.filter(isOpen).length, OPEN[id], 'the number of open lines: fewer, then lower it here; more, then give the new ones a control or a reason')
})

/** What a tool writes where a person does the same another way: where. Anything else a tool writes to must be written to from a screen too. */
const BY_HAND: Record<string, string> = {
  'POST /museums/:m/files/small': 'museums/:/files', // Files: a person sends the file itself, of any size
  'POST /museums/:m/drops': 'museums/:/files', // a page for one file, for a person whom a program asks; without a program: Files
  'POST /museums/:m/exports': 'museums/:/records', // a one-time address for a program that cannot take the bytes itself; a person has the record or the file before them
}
test('no tool can do what nobody can do by hand', () => {
  const ui = readdirSync(at('src/ui'), { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(at(`src/ui/${f.replaceAll('\\', '/')}`), 'utf8')).join('\n')
  const asked = new Set([...ui.matchAll(/\bpath\(\s*\[([^\]]*)\]/g)].map((m) => m[1].split(',').map((x) => /^\s*'([^']+)'\s*$/.exec(x)?.[1] ?? ':').join('/')))
  const used = new Set<string>()
  for (const t of TOOLS) if (t.does) for (const r of t.routes) if (!r.startsWith('GET ')) {
    if (BY_HAND[r]) used.add(r)
    assert.ok(asked.has(BY_HAND[r] ?? r.split(' ')[1].slice(1).replace(/:\w+/g, ':')), `${t.name}: no screen uses ${r}`)
  }
  assert.deepEqual([...used].sort(), Object.keys(BY_HAND).sort(), 'what is named here and no longer needed goes')
})
