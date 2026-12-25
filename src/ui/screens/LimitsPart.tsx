'use client'
/** Less than all: only some museums, kinds of record or languages. Where nothing is ticked, there is no limit. */
import type { ConnectChoices, ConnectionLimits } from '../../shared/types'

export const ALL: ConnectionLimits = { museums: null, types: null, langs: null }
type One = { id: string; name: string }
function Ticks({ name, note, all, chosen, busy, onChoose }: { name: string; note: string; all: One[]; chosen: string[] | null; busy: boolean; onChoose: (v: string[] | null) => void }) {
  const flip = (id: string, on: boolean) => { const next = on ? [...(chosen ?? []), id] : (chosen ?? []).filter((x) => x !== id); onChoose(next.length ? next : null) }
  return (
    <fieldset className="stack tight">
      <legend className="name">{name}</legend>
      <p className="mute small">{chosen ? note : 'Nothing ticked: all of them.'}</p>
      {all.map((x) => (
        <label key={x.id} className="tick">
          <input type="checkbox" checked={chosen?.includes(x.id) ?? false} disabled={busy} onChange={(e) => flip(x.id, e.target.checked)} />
          <span>{x.name}</span>
        </label>
      ))}
    </fieldset>
  )
}
export function LimitsPart({ choices, value, busy, onChange }: { choices: ConnectChoices; value: ConnectionLimits; busy: boolean; onChange: (v: ConnectionLimits) => void }) {
  const chosen = choices.museums.filter((m) => !value.museums || value.museums.includes(m.id))
  return (
    <>
      {choices.museums.length > 1 ? <Ticks name="Only in these museums" note="It is not told that there are others." all={choices.museums} chosen={value.museums} busy={busy} onChoose={(museums) => onChange({ ...value, museums, types: null })} /> : null}
      {chosen.length === 1 ? <Ticks name="Only these kinds of record" note="It reads the rest, but changes nothing else and adds no files." all={chosen[0].types} chosen={value.types} busy={busy} onChoose={(types) => onChange({ ...value, types })} /> : null}
      {choices.langs.length ? <Ticks name="Only words in these languages" note="It changes nothing but these translations." all={choices.langs} chosen={value.langs} busy={busy} onChoose={(langs) => onChange({ ...value, langs })} /> : null}
    </>
  )
}
/** In a few words, beside a connection. */
export const keptTo = (l: ConnectionLimits, name: (museum: string) => string) => [l.museums && `only in ${l.museums.map(name).join(', ')}`, l.types && `only ${l.types.join(', ')}`, l.langs && `only words in ${l.langs.join(', ')}`].filter(Boolean).join('; ')
