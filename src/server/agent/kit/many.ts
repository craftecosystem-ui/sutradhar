/** Many settings at once: the same in several museums, and values kept under a name. Always proposals; a preset changes nothing by itself. */
import 'server-only'
import { AREAS } from '@/shared/control'
import type { FillAllAnswer, FillAnswer, Json, Preset } from '@/shared/types'
import { DRY, IDS, PLACE, WHY, JOB } from './controls'
import { briefChange, decideAt, DECIDE_AT } from './look'
import { at, B, CHANGE, e, FREE, TAKEN, list, MUSEUM, N, obj, oneOf, only, refuse, S, SN, text, yes, type Tool } from './tool'

const LEFT = { ...list(obj({ id: S, at: S, why: S })), description: 'What was left out, and why.' }
const TO = { type: 'array', minItems: 1, maxItems: 100, items: PLACE, description: 'The places that are to change; left out, the whole museum.' }
export const MANY: Tool[] = [
  { name: 'propose_everywhere', title: 'Propose settings in several museums', description: 'Proposes the same values in several museums at once, or in every museum this person may work in. Each museum gets proposals of its own, taken and published there; what one museum does not have is named and left out. For one museum: propose_controls. `dryRun` shows before and after and keeps nothing.',
    input: { values: { type: 'array', minItems: 1, maxItems: 100, description: 'What is to change.', items: { type: 'object', properties: { id: text('The id of the control, the same in every museum.'), value: { description: 'The new value.' }, inherit: yes('True, in place of `value`: back to the wider value.') }, required: ['id'] } }, museums: { type: 'array', minItems: 1, maxItems: 100, items: { type: 'string' }, description: 'Ids from list_museums; left out, all this person may work in.' }, to: TO, why: WHY, dryRun: DRY },
    required: ['values', 'why'], scope: 'propose', outside: true, routes: ['POST /controls/fill'], does: { changes: true, again: false },
    output: obj({ items: list(obj({ museum: S, problem: { ...SN, description: 'Why nothing could be proposed there.' }, changes: list(CHANGE), left: LEFT, 'held?': TAKEN, 'decideAt?': DECIDE_AT })), 'dryRun?': B }),
    run: async (ask, a) => {
      const values: Record<string, Json> = {}
      for (const [i, x] of (a.values as { id: string; value?: Json; inherit?: boolean }[]).entries()) { if ((x.value ?? undefined) === undefined ? !x.inherit : x.inherit) refuse('Give either `value` or `inherit`: true.', `values[${i}]`); values[x.id] = x.inherit ? null : x.value! }
      const r = await ask<FillAllAnswer & object>('POST', '/controls/fill', { values, proposal: true, ...only(a, ['museums', 'to', 'why', 'dryRun']) })
      return { items: r.items.map((m) => ({ museum: m.museum, problem: m.problem, changes: m.changes.map((c) => briefChange(c)), left: m.skipped, ...(m.held ? { held: m.held } : {}), ...decideAt(ask, m.museum, m.changes) })), ...(a.dryRun ? { dryRun: true } : {}) }
    } },
  { name: 'list_presets', title: 'Kept settings', description: 'Groups of values that somebody has kept under a name, such as a calm evening. use_preset proposes one for a place.', input: { museum: MUSEUM }, required: ['museum'], scope: 'read', routes: ['GET /museums/:m/presets'],
    output: obj({ items: list(obj({ id: S, name: S, values: FREE, at: S, by: SN, agent: { ...SN, description: 'The agent that made it; null: a person.' } })) }), run: (ask, a) => ask('GET', at(a, '/presets')) },
  { name: 'use_preset', card: true, title: 'Propose kept settings', description: 'Proposes the values of a preset for one or more places of a museum; also a preset of another museum. Only what differs there is proposed. `dryRun` shows before and after and keeps nothing.',
    input: { museum: MUSEUM, preset: text('Its id, from list_presets.'), fromMuseum: text('The museum that keeps the preset; left out, the same one.'), to: TO, ids: IDS, area: oneOf('Only this part of it.', [...AREAS]), why: WHY, dryRun: DRY, job: JOB }, required: ['museum', 'preset', 'why'], scope: 'propose', routes: ['POST /museums/:m/controls/fill'], does: { changes: true, again: false },
    output: obj({ changes: list(CHANGE), bases: FREE, left: LEFT, 'dryRun?': B, 'held?': TAKEN, 'decideAt?': DECIDE_AT }),
    run: async (ask, a) => {
      const { skipped, ...r } = await ask<FillAnswer & object>('POST', at(a, '/controls/fill'), { preset: { id: a.preset, ...(a.fromMuseum ? { museum: a.fromMuseum } : {}) }, to: a.to ?? ['museum'], proposal: true, ...only(a, ['ids', 'area', 'why', 'dryRun', 'job']) })
      return { ...r, changes: r.changes.map((c) => briefChange(c)), left: skipped, ...decideAt(ask, a.museum, r.changes) }
    } },
  { name: 'save_preset', title: 'Keep settings under a name', description: 'Keeps the values that are set at one place under a name, to be proposed elsewhere later. Nothing in the museum changes. A preset this connection made itself is replaced; one a person or another agent keeps is not, and the answer names a free id.',
    input: { museum: MUSEUM, id: text('Small letters, digits and “-”, for example “calm-evening”.', { maxLength: 60 }), name: text('What people read.', { maxLength: 120 }), from: PLACE, ids: IDS, area: oneOf('Only this part.', [...AREAS]) }, required: ['museum', 'id', 'name'], scope: 'draft', routes: ['PUT /museums/:m/presets/:id'], does: { changes: true, again: true },
    output: obj({ id: S, name: S, values: FREE, count: N }), run: async (ask, a) => { const p = await ask<Preset & object>('PUT', at(a, `/presets/${e(a.id)}`), { name: a.name, from: a.from ?? 'museum', ...only(a, ['ids', 'area']) }); return { id: p.id, name: p.name, values: p.values, count: Object.keys(p.values).length } } },
]
