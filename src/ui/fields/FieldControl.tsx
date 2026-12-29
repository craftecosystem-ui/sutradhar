'use client'
/**
 * The control for a field of the manifest. Every form in the CMS is made of these, so a museum that comes later needs no
 * code here: what it can do is written in its manifest.
 */
import { ColourField } from '../controls/ColourField'
import { entryName, inEntry } from '../lib/entries'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Field as F, Manifest } from '../../shared/manifest'
import type { Json, RecordAnswer, Records } from '../../shared/types'
import { IconButton } from '../controls/Button'
import { Combobox, type Entry } from '../controls/Combobox'
import { DateField } from '../controls/DateField'
import { SpotSliders, spotOf } from '../controls/Spot'
import { LongField, SelectField, TextField, Tick } from '../controls/Field'
import { From, type Source } from '../controls/From'
import { NumberField } from '../controls/NumberField'
import { api, path } from '../lib/api'
import { roomName, useManifest } from '../lib/museum'
import { safeUrl } from '../lib/safeUrl'
import { isStandIn } from '../lib/said'
import { onStands } from '../lib/stands'
import { useGet } from '../lib/useGet'
import { applies, asText, at, num, readNumber, withAt } from '../lib/value'
import { wallFor } from '../lib/wall'
import { FileField } from './FileField'
import { OnPlanPoint } from './OnPlanPoint'
import { OnWall } from './OnWall'
import { pointOf } from '../lib/planpoint'

export interface FieldProps {
  field: F
  museum: string
  manifest: Manifest
  /** The whole record (or the entry of a list): some fields depend on others. */
  record: unknown
  value: Json | undefined
  onValue: (v: Json | undefined) => void
  source?: Source
  wrong?: string
  readOnly?: boolean
  /** The record comes from the museum's build: what is not chosen is as the museum was made. */
  built?: boolean
  exhibition?: string | null
  /** What is written here is in this language. */
  lang?: { id: string; dir: 'ltr' | 'rtl' }
  /** Of a whole record, not of an entry in a list: which one it is. */
  id?: { type: string; id: string }
}

export function FieldControl(p: FieldProps) {
  const { field: f, value, onValue, museum, manifest } = p
  const readOnly = p.readOnly || f.readOnly
  const from = p.source ? <From {...p.source} label={f.label} /> : null
  const note = (
    <>
      {f.staffOnly ? 'Never shown to visitors. ' : ''}
      {f.readOnly ? 'Set by the museum itself. ' : ''}
      {f.help}
      {from}
    </>
  )
  const text = { label: f.label, note: f.staffOnly || f.readOnly || f.help || p.source?.from ? note : undefined, wrong: p.wrong, must: f.required && !asText(value) }

  const script = p.lang ? { lang: p.lang.id, dir: p.lang.dir } : {}
  switch (f.control) {
    case 'number':
    case 'slider': {
      const on = wallFor(manifest, f, p.record)
      const box = <NumberField label={f.label} must={f.required && value === undefined} wrong={p.wrong} note={f.help} source={p.source} min={f.min} max={f.max} step={f.step} unit={f.unit} readOnly={readOnly} value={typeof value === 'number' && (p.source?.own ?? true) ? value : undefined} usual={typeof value === 'number' ? value : undefined} onValue={onValue} />
      return on ? <div className="stack tight">{box}<OnWall museum={museum} m={manifest} t={on.t} wall={on.wall} record={p.record} exhibition={p.exhibition} readOnly={readOnly} onValue={onValue} /></div> : box
    }
    case 'longtext':
      return <LongField {...text} {...script} value={asText(value)} maxLength={f.maxLength} readOnly={readOnly} onText={onValue} />
    case 'switch':
      return (
        <div>
          <Tick swing label={f.label} checked={value === true} disabled={readOnly} onFlip={onValue} note={text.note} />
          <div role="alert" className={p.wrong ? 'bad bold small' : 'hide'}>
            {p.wrong}
          </div>
        </div>
      )
    case 'choice': {
      // values may be numbers or yes and no; the browser's list holds only text
      const key = (v: unknown) => JSON.stringify(v)
      return <SelectField {...text} disabled={readOnly} empty={f.required ? undefined : p.built ? 'As the museum was made' : 'Not chosen'} value={value === undefined || value === null ? '' : key(value)} options={(f.options ?? []).map((o) => ({ value: key(o.value), label: o.label }))} onPick={(v) => onValue(v ? (JSON.parse(v) as Json) : undefined)} />
    }
    case 'date':
      return <DateField {...text} value={asText(value).slice(0, 10)} readOnly={readOnly} onText={(v) => onValue(v || undefined)} />
    case 'colour':
      return <ColourField {...text} value={asText(value)} readOnly={readOnly} onColour={(v) => onValue(v || undefined)} />
    case 'file':
      return <FileField {...text} museum={museum} kind={f.accept} address={manifest.address} value={asText(value)} readOnly={readOnly} onPick={onValue} />
    case 'item':
      return <ItemField {...text} museum={museum} type={f.to} value={asText(value)} disabled={readOnly} exhibition={p.exhibition} onPick={onValue} none={f.required ? undefined : 'None'} />
    case 'room':
      return <Combobox {...text} disabled={readOnly} value={asText(value)} none={f.required ? undefined : 'No room'} options={manifest.rooms.map((r) => ({ value: r.id, label: r.name, more: manifest.levels.find((l) => l.id === r.level)?.name }))} onPick={(v) => onValue(v || undefined)} />
    case 'stand': {
      const kind = (k: string) => manifest.standKinds.find((s) => s.id === k)?.name ?? k
      return <Combobox {...text} note={onStands(manifest) ? <>{text.note} To change places with the work on another stand, use Rooms and plan.</> : text.note} disabled={readOnly} value={asText(value)} none={f.required ? undefined : 'No stand'} options={manifest.stands.filter((s) => !s.reserved || s.id === value).map((s) => ({ value: s.id, label: s.name ?? s.id, more: `${roomName(manifest, s.room)}, ${kind(s.kind)}` }))} onPick={(v) => onValue(v || undefined)} />
    }
    case 'point': {
      const box = <PointField label={f.label} note={text.note} wrong={p.wrong} value={value} readOnly={readOnly} onValue={onValue} />, on = pointOf(value), roomPath = p.id && manifest.types.find((t) => t.id === p.id!.type)?.roomPath
      return p.id && on && roomPath ? <div className="stack tight">{box}<OnPlanPoint museum={museum} m={manifest} type={p.id.type} id={p.id.id} field={f.path} room={asText(at(p.record, roomPath)) || null} value={on} label={f.label} readOnly={readOnly} onValue={onValue} /></div> : box
    }
    case 'spot':
      return <SpotSliders label={f.label} value={spotOf(value)} disabled={readOnly} onSpot={onValue} />
    case 'lines':
      return <LongField {...text} note={<>One on each line. {text.note}</>} value={Array.isArray(value) ? value.map(asText).join('\n') : ''} readOnly={readOnly} onText={(v) => onValue(v ? v.split('\n') : undefined)} />
    case 'pairs':
      return <PairsField label={f.label} note={text.note} wrong={p.wrong} value={value} readOnly={readOnly} onValue={onValue} />
    case 'list':
      return f.options ? <SomeField {...p} readOnly={readOnly} note={text.note} /> : <ListField {...p} readOnly={readOnly} note={text.note} />
    case 'json':
      return <JsonField label={f.label} note={text.note} wrong={p.wrong} value={value} readOnly={readOnly} onValue={onValue} />
    default: {
      // nobody looks for us whether a link still leads somewhere: a person opens it and sees
      const link = /^https?:\/\/\S+$/.test(asText(value).trim()) ? safeUrl(value, 'link') : undefined
      return (
        <div>
          {f.group === 'Words' && (f.maxLength ?? 0) >= 400 ? (
            // several sentences, which its museum sets as one line: seen whole, and a new line becomes a space
            <LongField {...text} {...script} value={asText(value)} maxLength={f.maxLength} readOnly={readOnly} onText={(v) => onValue(v.replace(/\s*\n\s*/g, ' '))} />
          ) : (
            <TextField grows {...text} {...script} value={asText(value)} maxLength={f.maxLength} readOnly={readOnly} onText={onValue} />
          )}
          {link ? <a className="openlink" href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open in a new tab: ${f.label}`}>Open in a new tab</a> : null}
        </div>
      )
    }
  }
}

export function ItemField({ museum, type, exhibition, onPick, value, ...rest }: { label: ReactNode; note?: ReactNode; wrong?: ReactNode; must?: boolean; museum: string; type?: string; exhibition?: string | null; value: string; none?: string; disabled?: boolean; onPick: (id: string | undefined) => void }) {
  // the same function while the museum and type stay: the box asks again only for new words
  const [load] = useState(() => async (q: string, signal: AbortSignal): Promise<Entry[]> => {
    const r = await api<Records>(path(['museums', museum, 'records'], { type, q, exhibition, limit: 50 }), { signal })
    return r.items.map((i) => ({ value: i.id, label: i.title || i.id, more: isStandIn(i.item) ? 'Still to be filled' : i.twin ? `${i.twin.at} of ${i.twin.of}, ${i.id}` : i.id }))
  })
  const of = useGet<RecordAnswer>(value && type ? path(['museums', museum, 'records', type, value], { exhibition }) : null).data
  const kind = useManifest(museum).data?.types.find((t) => t.id === type)?.name.toLowerCase()
  // a record that only keeps the place of one that is still to come
  const said = of && isStandIn(of.draft ?? of.published) ? `No ${kind ?? 'record'} yet` : of?.title
  return <Combobox {...rest} value={value} said={said || undefined} load={load} onPick={(v) => onPick(v || undefined)} />
}

type Part = { label: string; note?: ReactNode; wrong?: string; value: Json | undefined; readOnly?: boolean; onValue: (v: Json | undefined) => void }
function PointField({ label, note, wrong, value, readOnly, onValue }: Part) {
  const now = Array.isArray(value) && value.length === 3 ? value.map(Number) : null
  const [part, setPart] = useState<string[] | null>(null)
  const text = part ?? (now ? now.map(num) : ['', '', ''])
  return (
    <fieldset>
      <legend className="name">{label}</legend>
      <div className="point">
        {['Across', 'Up', 'Along'].map((n, i) => (
          <TextField
            key={n}
            label={n + ' (m)'}
            inputMode="decimal"
            value={text[i]}
            readOnly={readOnly}
            onBlur={() => part && part.every((x) => !readNumber(x, { label: '' }).wrong && x) && setPart(null)}
            onText={(v) => {
              const next = text.map((x, k) => (k === i ? v : x))
              setPart(next)
              const all = next.map((x) => readNumber(x, { label: '' }).value)
              if (all.every((x) => x !== undefined)) onValue(all as number[])
              else if (next.every((x) => !x.trim())) onValue(undefined)
            }}
          />
        ))}
      </div>
      {part && part.some((x) => readNumber(x, { label: '' }).value === undefined) && part.some((x) => x.trim()) ? <div className="bad small">All three numbers are needed.</div> : null}
      {note ? <div className="mute small">{note}</div> : null}
      <div role="alert" className={wrong ? 'bad bold small' : 'hide'}>
        {wrong}
      </div>
    </fieldset>
  )
}
function PairsField({ label, note, wrong, value, readOnly, onValue }: Part) {
  const now = value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : []
  const [rows, setRows] = useState<[string, string][] | null>(null)
  const all = rows ?? now.map(([k, v]): [string, string] => [k, asText(v)])
  const names = all.map(([k]) => k.trim()).filter(Boolean)
  const twice = names.find((k, i) => names.indexOf(k) !== i)
  const put = (next: [string, string][]) => {
    setRows(next)
    const keys = next.map(([k]) => k.trim()).filter(Boolean)
    if (new Set(keys).size !== keys.length) return
    const out = Object.fromEntries(next.filter(([k]) => k.trim()).map(([k, v]) => [k.trim(), v]))
    onValue(Object.keys(out).length ? out : undefined)
  }
  return (
    <fieldset className="stack">
      <legend className="name">{label}</legend>
      {all.map(([k, v], i) => (
        <div key={i} className="line end">
          <TextField className="grow" label={'Name ' + (i + 1)} value={k} readOnly={readOnly} onText={(x) => put(all.map((r, n) => (n === i ? [x, r[1]] : r)))} />
          <TextField className="grow" label={'Value ' + (i + 1)} value={v} readOnly={readOnly} onText={(x) => put(all.map((r, n) => (n === i ? [r[0], x] : r)))} />
          {readOnly ? null : (
            <button type="button" className="btn small" aria-label={'Remove ' + (k || 'line ' + (i + 1))} onClick={() => put(all.filter((_, n) => n !== i))}>
              Remove
            </button>
          )}
        </div>
      ))}
      {readOnly ? null : (
        <div>
          <button type="button" className="btn small" onClick={() => setRows([...all, ['', '']])}>
            Add a line
          </button>
        </div>
      )}
      {note ? <div className="mute small">{note}</div> : null}
      <div role="alert" className={twice || wrong ? 'bad bold small' : 'hide'}>
        {twice ? `“${twice}” is there twice.` : wrong}
      </div>
    </fieldset>
  )
}
function JsonField({ label, note, wrong, value, readOnly, onValue }: Part) {
  const [typed, setTyped] = useState<string | null>(null)
  let bad: string | undefined
  if (typed?.trim())
    try {
      JSON.parse(typed)
    } catch {
      bad = 'This is not complete yet: check the brackets, commas and quotation marks.'
    }
  return (
    <LongField
      code
      label={label}
      note={note}
      wrong={bad ?? wrong}
      readOnly={readOnly}
      value={typed ?? (value === undefined ? '' : JSON.stringify(value, null, 2))}
      onBlur={() => !bad && setTyped(null)}
      onText={(t) => {
        setTyped(t)
        if (!t.trim()) return onValue(undefined)
        try {
          onValue(JSON.parse(t) as Json)
        } catch {
          /* said under the field */
        }
      }}
    />
  )
}
/** Which of the field's options, and in what order: those taken above, in their order, the others below. */
function SomeField({ field: f, value, onValue, readOnly, note, wrong }: FieldProps & { note?: ReactNode }) {
  const all = f.options ?? [], taken = (Array.isArray(value) ? value : []).filter((v) => all.some((o) => o.value === v)), left = all.filter((o) => !taken.includes(o.value))
  const name = (v: Json) => all.find((o) => o.value === v)?.label ?? String(v)
  // the line that was moved keeps the focus, also when it can go no further
  const box = useRef<HTMLFieldSetElement>(null), moved = useRef<{ v: string; up: boolean } | null>(null)
  useEffect(() => {
    const m = moved.current
    if (!m) return
    moved.current = null
    const two = [...(box.current?.querySelector(`[data-some="${CSS.escape(m.v)}"]`)?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    ;[m.up ? two[0] : two[1], m.up ? two[1] : two[0]].find((b) => b && !b.disabled)?.focus()
  })
  const [said, setSaid] = useState('')
  const swap = (i: number, k: number) => {
    moved.current = { v: String(taken[i]), up: k < i }
    setSaid(`${name(taken[i])}: ${k + 1} of ${taken.length}`)
    onValue(taken.map((x, n) => (n === i ? taken[k] : n === k ? taken[i] : x)))
  }
  const tick = (v: Json, on: boolean) => <Tick label={name(v)} checked={on} disabled={readOnly} onFlip={(yes) => onValue(yes ? [...taken, v] : taken.filter((x) => x !== v))} />
  return (
    <fieldset ref={box} className="stack tight some">
      <legend className="name">
        {f.label} <span className="mute num">{taken.length} of {all.length}</span>
      </legend>
      {note ? <div className="mute small">{note}</div> : null}
      {taken.length ? (
        <ol className="plain rows" aria-label="Taken, in this order">
          {taken.map((v, i) => (
            <li key={String(v)} data-some={String(v)} className="line">
              <span className="num mute">{i + 1}</span>
              <span className="grow">{tick(v, true)}</span>
              {readOnly || taken.length < 2 ? null : (
                <>
                  <IconButton small icon="up" label={`Move ${name(v)} up`} disabled={i === 0} onClick={() => swap(i, i - 1)} />
                  <IconButton small icon="down" label={`Move ${name(v)} down`} disabled={i === taken.length - 1} onClick={() => swap(i, i + 1)} />
                </>
              )}
            </li>
          ))}
        </ol>
      ) : null}
      {left.length ? (
        <ul className="plain rows left" aria-label="Not taken">
          {left.map((o) => <li key={String(o.value)}>{tick(o.value, false)}</li>)}
        </ul>
      ) : null}
      <div role="status" className="hide">{said}</div>
      <div role="alert" className={wrong ? 'bad bold small' : 'hide'}>
        {wrong}
      </div>
    </fieldset>
  )
}
/** A list of groups (the stops of a walk): each folds open; the fields are those of the manifest that begin with "path[].". */
function ListField(p: FieldProps & { note?: ReactNode }) {
  const { field: f, manifest, value, onValue, readOnly } = p
  const deep = inEntry(manifest, f)
  const list = Array.isArray(value) ? value : []
  const put = (next: Json[]) => onValue(next)
  const called = (e: Json, i: number) => entryName(e, deep) || `${i + 1}`
  const swap = (i: number, k: number) => put(list.map((x, n) => (n === i ? list[k] : n === k ? list[i] : x)))
  return (
    <fieldset className="stack">
      <legend className="name">
        {f.label} <span className="mute num">{list.length}</span>
      </legend>
      {p.note ? <div className="mute small">{p.note}</div> : null}
      {list.map((e, i) => (
        <details key={i} className="entry">
          <summary>
            {i + 1}. {called(e, i)}
          </summary>
          <div className="stack">
            {deep
              .filter((x) => applies(x, x.when && at(e, x.when.path) === undefined ? p.record : e))
              .map((x) => (
                <FieldControl key={x.path} {...p} field={x} record={e} wrong={undefined} source={undefined} value={at(e, x.path) as Json | undefined} onValue={(v) => put(list.map((y, n) => (n === i ? withAt(y, x.path, v === '' ? undefined : v) : y)))} />
              ))}
            {readOnly ? null : (
              <div className="line">
                <button type="button" className="btn small" disabled={i === 0} aria-label={`Move ${called(e, i)} up`} onClick={() => swap(i, i - 1)}>
                  Up
                </button>
                <button type="button" className="btn small" disabled={i === list.length - 1} aria-label={`Move ${called(e, i)} down`} onClick={() => swap(i, i + 1)}>
                  Down
                </button>
                <button type="button" className="btn small danger" aria-label={`Remove ${called(e, i)}`} onClick={() => put(list.filter((_, n) => n !== i))}>
                  Remove
                </button>
              </div>
            )}
          </div>
        </details>
      ))}
      {!list.length ? <div className="mute">None yet.</div> : null}
      {readOnly ? null : (
        <div>
          <button type="button" className="btn small" onClick={() => put([...list, deep.some((x) => x.path === 'id') ? { id: fresh(list) } : {}])}>
            Add one
          </button>
        </div>
      )}
      <div role="alert" className={p.wrong ? 'bad bold small' : 'hide'}>
        {p.wrong}
      </div>
    </fieldset>
  )
}
/** Never one that was there before, also not in an entry that was taken away: what belongs to that one must not come to this one. */
export function fresh(list: Json[]): string {
  const used = new Set(list.map((e) => at(e, 'id')))
  let n = Date.now()
  while (used.has('new-' + n.toString(36))) n++
  return 'new-' + n.toString(36)
}
