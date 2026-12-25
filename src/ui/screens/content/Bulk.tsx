'use client'
/** One value for everything chosen. The fields are those of the manifest that make sense for many at once. */
import { spoken } from '../guide/GuidePart'
import { Make, MakeButton, type Kind } from '../guide/Make'
import { useState } from 'react'
import type { ContentType, Field, Manifest } from '../../../shared/manifest'
import type { Change, Edit, Json, RecordRow } from '../../../shared/types'
import { Sure } from '../../controls/Dialog'
import { SelectField, TextField } from '../../controls/Field'
import { NumberField } from '../../controls/NumberField'
import { useToast } from '../../controls/Toast'
import { FieldControl } from '../../fields/FieldControl'
import { words } from '../../lib/api'
import { needs } from '../../lib/fields'
import { may, useMe } from '../../lib/me'
import { change, takeBack, type Outcome } from '../../lib/edits'
import { editOf } from '../../lib/record'
import { inCell, reckon, waysOf, type How } from '../../lib/sheet'
import { applies, at as valueAt, say as say2 } from '../../lib/value'
import { altFields } from '../../lib/describe'
import { worded } from '../../lib/translate'
import { count } from '../../lib/when'

export function told(o: Outcome): string {
  const parts = [o.kept.length ? `${count(o.kept.length, 'change')} kept as a draft.` : 'Nothing was changed.']
  if (o.conflicts.length) parts.push(`${count(o.conflicts.length, 'record')} changed by somebody else meanwhile: look again and repeat.`)
  if (o.refused.length) parts.push(`Not taken for ${o.refused.slice(0, 3).map((r) => r.edit).join(', ')}${o.refused.length > 3 ? ' and others' : ''}: ${o.refused[0].message}`)
  return parts.join(' ')
}
export function Bulk({ begin, museum, manifest, type, rows, onClear, onChanged }: { /** The field that is chosen first. */ begin?: string; museum: string; manifest: Manifest; type: ContentType; rows: RecordRow[]; onClear: () => void; onChanged: () => void }) {
  const say = useToast()
  const me = useMe()
  const fields = type.fields.map((f, i) => ({ ...f, key: String(i) })).filter((f) => inCell(f) && f.path !== type.titlePath && f.path !== type.standPath && f.path !== 'id' && may(me, museum, needs(manifest, type, f.path)) && rows.some((r) => applies(f, r.item)))
  const twice = (f: Field) => fields.filter((x) => x.label === f.label).length > 1 && f.when ? `, ${f.when.in.join(' or ')}` : ''
  const [at, setAt] = useState(() => (fields.find((f) => f.path === begin) ?? fields.find((f) => f.control === 'slider' || f.control === 'number') ?? fields[0])?.key ?? '')
  const [value, setValue] = useState<Json | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [how, setHow] = useState<How>('set')
  const [find, setFind] = useState('')
  const [last, setLast] = useState<Change[]>([])
  const [make, setMake] = useState<Kind | null>(null)
  const [goes, setGoes] = useState(false)
  const field = fields.find((f) => f.key === at)
  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    try {
      await f()
    } catch (e) {
      say({ text: words(e), bad: true })
    }
    setBusy(false)
    onChanged()
  }
  const back = (list: Change[]) =>
    run(async () => {
      await takeBack(museum, list)
      setLast([])
      say('Taken back.')
    })
  const send = (edits: Edit[]) =>
    run(async () => {
      const o = await change(museum, edits)
      setLast(o.kept)
      say({ text: told(o), bad: !o.kept.length, undo: o.kept.length ? () => void back(o.kept) : undefined })
    })
  const edit = (r: RecordRow) => ({ type: r.type, id: r.id, base: r.base, ...(r.exhibition ? { exhibition: r.exhibition } : {}) })
  const fits = field ? rows.filter((r) => applies(field, r.item)) : []
  const ways = field ? waysOf(field) : []
  const way = ways.some((w) => w.value === how) ? how : 'set'
  // each record from what it has now; what stays the same is no change
  const next = field && way !== 'set' ? fits.flatMap((r) => { const was = valueAt(r.item, field.path) as Json | undefined, v = reckon(way, was, find, value, field); return v === undefined || v === was ? [] : [{ r, was, v }] }) : []
  return (
    <div className="bulk" role="region" aria-label="Change all chosen">
      <div role="status" className="bold" style={{ minHeight: 44, display: 'flex', alignItems: 'center', marginInlineEnd: 8 }}>
        {rows.length} chosen
      </div>
      {field ? (
        <>
          <div style={{ flex: '0 1 220px' }}>
            <SelectField
              label="Change"
              value={at}
              options={fields.map((f) => ({ value: f.key, label: f.label + twice(f) + (f.unit ? ` (${f.unit})` : '') }))}
              onPick={(v) => {
                setAt(v)
                setFind('')
                setValue(undefined)
              }}
            />
          </div>
          {ways.length > 1 ? <div style={{ flex: '0 1 170px' }}><SelectField label="How" value={way} options={ways} onPick={(v) => { setHow(v || 'set'); setValue(undefined) }} /></div> : null}
          {way === 'find' ? <div style={{ flex: '0 1 200px' }}><TextField label="Find" value={find} onText={setFind} /></div> : null}
          <div style={{ flex: '0 1 240px', minWidth: 120 }}>
            {way === 'find' ? <TextField label="Put instead" value={typeof value === 'string' ? value : ''} onText={(v) => setValue(v)} /> : way !== 'set' ? <NumberField key={way} label={way === 'add' ? 'Add (or -, to take away)' : 'Times'} value={typeof value === 'number' ? value : undefined} unit={way === 'add' ? field.unit : undefined} onValue={(v) => setValue(typeof v === 'number' ? v : undefined)} /> :
            <FieldControl key={at} museum={museum} manifest={manifest} record={{}} value={value} onValue={setValue} field={{ ...field, label: 'To', help: undefined, required: false, control: field.control === 'slider' ? 'number' : field.control, inherited: undefined }} />}
          </div>
          <button type="button" className="btn main" disabled={busy || (way === 'set' ? !fits.length : !next.length)} onClick={() => void send(way === 'set' ? fits.map((r) => ({ ...edit(r), path: field.path, ...editOf(value) })) : next.map((x) => ({ ...edit(x.r), path: field.path, ...editOf(x.v) })))}>
            {busy ? 'One moment' : way !== 'set' ? `Change ${next.length}` : fits.length === rows.length ? 'Change all chosen' : `Change ${fits.length} that have this`}
          </button>
        </>
      ) : null}
      <button type="button" className="btn" disabled={busy || !last.length} onClick={() => void back(last)}>
        Undo
      </button>
      <button type="button" className="btn" onClick={onClear}>
        Choose none
      </button>
      {spoken(type) ? <MakeButton quiet small={false} museum={museum} kind="guide" onClick={() => setMake('guide')}>Have them spoken</MakeButton> : null}
      {worded(type).length ? <MakeButton quiet small={false} museum={museum} kind="translate" onClick={() => setMake('translate')}>Have them translated</MakeButton> : null}
      {altFields(type).length ? <MakeButton quiet small={false} museum={museum} kind="describe" onClick={() => setMake('describe')}>Have pictures described</MakeButton> : null}
      {make ? <Make museum={museum} m={manifest} kind={make} records={rows.map((r) => ({ type: r.type, id: r.id, exhibition: r.exhibition }))} onClose={() => setMake(null)} /> : null}
      <button type="button" className="btn danger" disabled={busy} onClick={() => setGoes(true)}>
        Take away
      </button>
      {way !== 'set' && next.length ? <p className="s" role="status" style={{ flexBasis: '100%' }}>For example {next[0].r.title || next[0].r.id}: “{say2(next[0].was, field)}” becomes “{say2(next[0].v, field)}”</p> : null}
      {goes ? (
        <Sure title={`Take away ${count(rows.length, 'record')}?`} yes="Take away" danger onClose={() => setGoes(false)} onYes={() => send(rows.map((r) => ({ ...edit(r), op: 'delete', path: '' })))}>
          <p>Visitors keep seeing {rows.length === 1 ? 'it' : 'them'} until you publish. Afterwards {rows.length === 1 ? 'it lies' : 'they lie'} under “Taken away” and can be put back.</p>
        </Sure>
      ) : null}
    </div>
  )
}
