/**
 * docs/CONTROL.md from museums/<id>/control.json: counts first, then the gaps, then every line. Where a line is changed (screen,
 * route, tool, test) follows from what keeps it, so it is said here once and cannot differ from line to line.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { AREAS, isOpen, offered, settable } from '../../../src/shared/control.ts'

const at = (p) => new URL(`../../../${p}`, import.meta.url)
export const museums = () => readdirSync(at('museums')).filter((d) => existsSync(at(`museums/${d}/control.json`)))
export const controlOf = (id) => JSON.parse(readFileSync(at(`museums/${id}/control.json`), 'utf8'))
/** Screen, route, tool and test of a line that can be changed today; null of any other. */
export const wayOf = (l) => (!offered(l) ? null : 'record' in l.by ? {
  screen: ['exhibitions', 'introduction', 'welcome'].includes(l.by.record.type) ? 'Settings' : l.by.record.type === 'tour' || l.by.record.type === 'film' ? 'Walks and films' : 'Content',
  route: 'POST /museums/:m/changes', tool: l.people ? null : 'propose_changes', test: 'tests/museums/gates.test.ts',
} : { screen: 'Everything', route: 'POST /museums/:m/changes', tool: l.people ? null : 'propose_controls', test: 'tests/server/controls.test.ts' })
const NAMES = { works: 'Works', rooms: 'Rooms', sky: 'Sky and weather', walking: 'Walking and camera', quality: 'Quality', sound: 'Sound', walks: 'Walks and films', games: 'Games, stations, workshop', map: 'Map and menu', home: 'Home page and door', bazaar: 'Bazaar', visitors: 'Visitors', languages: 'Languages', search: 'Search engines and sharing', look: 'Look' }
/** Lines that a museum has for its texts one by one. */
const TEXT = /^(words|front)\./
const cell = (s) => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ')
const row = (...c) => `| ${c.map(cell).join(' | ')} |`
const value = (v) => (v === undefined ? '' : v?.says ?? (typeof v === 'object' ? JSON.stringify(v) : String(v)).slice(0, 60))
const state = (l) => ('open' in l.by ? 'OPEN' : 'none' in l.by ? l.by.none : l.since ? 'yes' : 'after its release')

export function table() {
  const all = museums().map(controlOf), n = (c, f) => c.items.filter(f).length, out = []
  out.push('# Everything that can be changed, in every museum', '', 'Made by `npx tsx scripts/museums/ledger.mjs --table` from `museums/<id>/control.json`. Do not edit: change scripts/museums/control or the museum, then make it again.', '')
  out.push(row('Museum', 'Read at', 'Lines', 'Can be changed today', 'After its release', 'Not, with the reason', 'Open: no control and no reason', 'Of those that can: some reach still wanted'), row(...Array(8).fill('---')))
  for (const c of all) out.push(row(c.museum, c.commit.slice(0, 7), c.items.length, n(c, offered), n(c, (l) => settable(l) && !offered(l)), n(c, (l) => 'none' in l.by), n(c, isOpen), n(c, (l) => settable(l) && l.wants?.length)))
  out.push('', 'A line is a kind of thing: “Title (artwork)” is one line and is changed in every artwork by itself.', '', '## Open lines by area', '', row('Area', ...all.map((c) => c.museum)), row('---', ...all.map(() => '---')))
  for (const a of AREAS) out.push(row(NAMES[a], ...all.map((c) => { const of = c.items.filter((l) => l.area === a); return `${of.filter(isOpen).length} of ${of.length}` })))
  out.push('', '## How a line is changed', '', 'A field of a record: on Content, on Settings or on Walks and films; `POST /museums/:m/changes`; the tool `propose_changes`; tests/museums/gates.test.ts. A value: on Everything; the same route; the tool `propose_controls`; tests/server/controls.test.ts. It is offered once the museum that reads it is released.')
  for (const c of all) {
    out.push('', `## ${c.museum}`)
    for (const a of AREAS) {
      const of = c.items.filter((l) => l.area === a)
      if (!of.length) continue
      out.push('', `### ${NAMES[a]}`, '', row('Line', 'What', 'Now', 'Reaches', 'Still wanted', 'In Sutradhar', 'Code'), row(...Array(7).fill('---')))
      // a museum with a line for each of its texts: one row for all of one kind
      const texts = new Map()
      for (const l of of) if (TEXT.test(l.id) && !isOpen(l)) { const k = l.id.split('.').slice(0, 2).join('.'); texts.set(k, [...(texts.get(k) ?? []), l]) }
      for (const l of of) if (!texts.has(l.id.split('.').slice(0, 2).join('.')) || isOpen(l)) out.push(row(`\`${l.id}\``, l.name, value(l.now), l.reach.join(', '), (l.wants ?? []).join(', '), state(l), `${l.code[0].file}:${l.code[0].line}`))
      for (const [k, [l, ...more]] of texts) out.push(row(`\`${k}${more.length || l.id !== k ? '.…' : ''}\``, more.length ? `${more.length + 1} texts: “${l.name}” and so on` : l.name, 'as in the museum', l.reach.join(', '), (l.wants ?? []).join(', '), state(l), `${l.code[0].file}:${l.code[0].line}`))
    }
  }
  return `${out.join('\n')}\n`
}
