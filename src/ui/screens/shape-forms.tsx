'use client'
/** The dialogs that change what a museum made here is made of. */
import { useState, type ReactNode } from 'react'
import { GROUPS, type ContentType, type Control, type Field, type Manifest, type Room, type Stand } from '../../shared/manifest'
import { Dialog } from '../controls/Dialog'
import { LongField, SelectField, TextField, Tick } from '../controls/Field'
import { NumberField } from '../controls/NumberField'
import { words } from '../lib/api'
import { download } from '../lib/csv'
import * as S from '../lib/shape'
import type { Shape } from '../lib/useShape'

export const KIND: Record<Control, string> = { text: 'Short text', longtext: 'Long text', number: 'Number', slider: 'Number, with a slider', switch: 'Yes or no', choice: 'Choice from a list', date: 'Date', colour: 'Colour', file: 'Picture, sound or model', item: 'Link to another item', room: 'Room', stand: 'Place in the museum', point: 'Point in space', lines: 'Lines of text', pairs: 'Names and values', list: 'Group of fields', json: 'For programmers' }

function Form({ title, yes, save, onClose, children }: { title: string; yes: string; save: () => Promise<void>; onClose: () => void; children: ReactNode }) {
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const go = async () => {
    setBusy(true)
    setWrong('')
    try {
      await save()
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={title} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void go()}>{busy ? 'One moment' : yes}</button>}>
      {children}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
export function TypeForm({ shape, type, onDone, onClose }: { shape: Shape; type?: ContentType; onDone: (m: Manifest) => void; onClose: () => void }) {
  const [name, setName] = useState(type?.name ?? '')
  const [plural, setPlural] = useState(type?.plural ?? '')
  const [many, setMany] = useState(type?.many ?? true)
  const save = () => shape.save((m) => { const n = type ? S.named(m, type.id, name, plural) : S.withType(m, { name, plural, many }); if (!type) onDone(n); return n }, type ? 'Renamed.' : `“${name.trim()}” is made, with a title, a description and a picture.`)
  return (
    <Form title={type ? 'Rename ' + type.name : 'New type'} yes={type ? 'Save' : 'Make it'} save={save} onClose={onClose}>
      <TextField label="Name of one" data-first must value={name} maxLength={60} placeholder="For example: Sari" onText={setName} />
      <TextField label="Name of many" value={plural} maxLength={60} placeholder="For example: Saris" onText={setPlural} />
      {type ? null : <Tick label="There are many of it" note="Without it there is just one, such as a welcome." checked={many} onFlip={setMany} />}
    </Form>
  )
}
export function FieldForm({ shape, m, type, field, onClose }: { shape: Shape; m: Manifest; type: ContentType; field?: Field; onClose: () => void }) {
  const [o, setO] = useState(() => S.formOf(field))
  const put = (x: Partial<S.FieldForm>) => setO((v) => ({ ...v, ...x }))
  const lists = type.fields.filter((f) => f.control === 'list')
  const number = o.control === 'number' || o.control === 'slider'
  return (
    <Form title={field ? field.label : 'Add a field'} yes={field ? 'Save' : 'Add'} save={() => shape.save((x) => S.withField(x, type.id, o, field?.path), field ? 'Saved.' : `“${o.label.trim()}” is added.`)} onClose={onClose}>
      <TextField label="Name" data-first must value={o.label} maxLength={80} onText={(label) => put({ label })} />
      <SelectField label="Kind" value={o.control} disabled={!!field} note={field ? 'The kind stays: records are written with it. For another kind add a new field.' : undefined} options={(Object.keys(KIND) as Control[]).filter((c) => c === o.control || (c !== 'json' && !(o.inside && c === 'list'))).map((c) => ({ value: c, label: KIND[c] }))} onPick={(control) => put({ control })} />
      {o.control === 'choice' ? <LongField label="What can be chosen" must value={o.options} note="One on each line. A line you change becomes a new choice; records keep the old one until they are changed." onText={(options) => put({ options })} /> : null}
      {o.control === 'file' ? <SelectField label="Which files" value={o.accept} options={[{ value: 'image', label: 'Pictures' }, { value: 'model', label: 'Models' }, { value: 'video', label: 'Films' }, { value: 'audio', label: 'Sound' }]} onPick={(accept) => put({ accept })} /> : null}
      {o.control === 'item' ? <SelectField label="Leads to" must value={o.to} options={m.types.map((t) => ({ value: t.id, label: t.name }))} onPick={(to) => put({ to })} /> : null}
      {number ? (
        <div className="pair">
          <NumberField label="Least" value={o.min} onValue={(min) => put({ min })} />
          <NumberField label="Most" value={o.max} onValue={(max) => put({ max })} />
          <TextField label="Unit" value={o.unit} maxLength={12} placeholder="cm" onText={(unit) => put({ unit })} />
        </div>
      ) : null}
      {!field && lists.length ? <SelectField label="Where" value={o.inside} empty={'In ' + type.name} options={lists.map((f) => ({ value: f.path, label: 'In each entry of ' + f.label }))} onPick={(inside) => put({ inside, ...(inside && o.control === 'list' ? { control: 'text' as const } : {}) })} /> : null}
      <SelectField label="Part of the form" value={o.group} options={GROUPS.map((g) => ({ value: g, label: g }))} onPick={(group) => put({ group })} />
      <TextField label="Help under the field" value={o.help} maxLength={200} onText={(help) => put({ help })} />
      <Tick label="Must be filled" checked={o.required} disabled={field?.path === type.titlePath && !!field} onFlip={(required) => put({ required })} />
      {S.canTranslate(o.control, o.inside ? o.inside + '[]' : (field?.path ?? '')) && m.languages.length > 1 ? <Tick label="Written in other languages too" checked={o.translate} onFlip={(translate) => put({ translate })} /> : null}
      <Tick label="Only for the people who work here" note="Visitors never see it." checked={o.staffOnly} onFlip={(staffOnly) => put({ staffOnly })} />
    </Form>
  )
}
export function RoomForm({ shape, m, room, onDone, onClose }: { shape: Shape; m: Manifest; room?: Room; onDone?: (id: string) => void; onClose: () => void }) {
  const [o, setO] = useState(() => S.roomForm(m, room))
  const put = (x: Partial<S.RoomForm>) => setO((v) => ({ ...v, ...x }))
  const n = (label: string, k: 'x' | 'z' | 'width' | 'depth') => <NumberField label={label} unit="m" step={0.1} value={o[k]} onValue={(v) => put({ [k]: v ?? 0 })} />
  return (
    <Form title={room ? room.name : 'Add a room'} yes={room ? 'Save' : 'Add'} onClose={onClose} save={() => shape.save((x) => { const next = S.withRoom(x, o, room?.id); if (!room) onDone?.(next.rooms.at(-1)?.id ?? ''); return next }, room ? 'Saved.' : `“${o.name.trim()}” is added.`)}>
      <TextField label="Name" data-first must value={o.name} maxLength={80} onText={(name) => put({ name })} />
      <TextField label="One line about it" value={o.line} maxLength={200} onText={(line) => put({ line })} />
      {m.levels.length > 1 ? <SelectField label="Level" value={o.level} options={m.levels.map((l) => ({ value: l.id, label: l.name }))} onPick={(level) => put({ level })} /> : null}
      <div className="pair">
        {n('Begins, across', 'x')}
        {n('Begins, along', 'z')}
        {n('Width', 'width')}
        {n('Depth', 'depth')}
      </div>
      {room && !S.isBox(room) ? <p className="mute small">This room is not a rectangle. Its shape stays; it is moved and stretched as a whole.</p> : null}
      <Tick label="Under the open sky" checked={o.outdoors} onFlip={(outdoors) => put({ outdoors })} />
      {o.outdoors ? null : <NumberField label="Height" unit="m" step={0.1} min={1} max={60} value={o.height} onValue={(height) => put({ height })} />}
    </Form>
  )
}
export function StandForm({ shape, m, room, stand, onDone, onClose }: { shape: Shape; m: Manifest; room: string; stand?: Stand; onDone?: (id: string) => void; onClose: () => void }) {
  const [o, setO] = useState(() => S.standForm(m, room, stand))
  const put = (x: Partial<S.StandForm>) => setO((v) => ({ ...v, ...x }))
  const kinds = [...m.standKinds, ...S.KINDS.filter((k) => !m.standKinds.some((x) => x.id === k.id))]
  const pick = (id: string) => { const f = S.standForm(m, id); put({ room: id, x: f.x, z: f.z }) }
  return (
    <Form title={stand ? 'Stand ' + (stand.name ?? stand.id) : 'Add a stand'} yes={stand ? 'Save' : 'Add'} onClose={onClose} save={() => shape.save((x) => { const next = S.withStand(x, o, stand?.id); if (!stand) onDone?.(next.stands.at(-1)?.id ?? ''); return next }, stand ? 'Saved.' : 'The stand is added.')}>
      <TextField label="Name" data-first value={o.name} maxLength={80} placeholder="By the door" onText={(name) => put({ name })} />
      <div className="pair">
        <SelectField label="Room" value={o.room} options={m.rooms.map((r) => ({ value: r.id, label: r.name }))} onPick={pick} />
        <SelectField label="Kind" value={o.kind} options={kinds.map((k) => ({ value: k.id, label: k.name }))} onPick={(kind) => put({ kind })} />
        <NumberField label="Across" unit="m" step={0.1} value={o.x} onValue={(v) => put({ x: v ?? 0 })} />
        <NumberField label="Along" unit="m" step={0.1} value={o.z} onValue={(v) => put({ z: v ?? 0 })} />
        <NumberField label="Above the floor" unit="m" step={0.1} value={o.up} onValue={(v) => put({ up: v ?? 0 })} />
        <NumberField label="Turned" unit="°" step={5} min={0} max={360} value={o.yaw} onValue={(v) => put({ yaw: v ?? 0 })} />
      </div>
      <p className="mute small">Turned 0 looks north, up on the plan; 90 looks east.</p>
    </Form>
  )
}
export function LevelForm({ shape, m, onClose }: { shape: Shape; m: Manifest; onClose: () => void }) {
  const [name, setName] = useState('')
  const [y, setY] = useState<number | undefined>(m.levels.length ? Math.max(...m.levels.map((l) => l.y)) + 4 : 0)
  return (
    <Form title="Add a level" yes="Add" onClose={onClose} save={() => shape.save((x) => S.withLevel(x, name, y ?? 0), `“${name.trim()}” is added.`)}>
      <TextField label="Name" data-first must value={name} maxLength={60} placeholder="First floor" onText={setName} />
      <NumberField label="Height of its floor" unit="m" step={0.1} value={y} onValue={setY} />
    </Form>
  )
}
export function LanguageForm({ shape, m, onClose }: { shape: Shape; m: Manifest; onClose: () => void }) {
  const left = S.TONGUES.filter((l) => !m.languages.some((x) => x.id === l.id))
  const [id, setId] = useState(left[0]?.id ?? '')
  const l = left.find((x) => x.id === id)
  return (
    <Form title="Add a language" yes="Add" onClose={onClose} save={async () => { if (l) await shape.save((x) => S.withLanguage(x, l), `${l.name} is added.`) }}>
      {left.length ? <SelectField label="Language" data-first value={id} options={left.map((x) => ({ value: x.id, label: `${x.name}, ${x.native}` }))} onPick={setId} /> : <p>All of them are there already.</p>}
    </Form>
  )
}
export function PlanFile({ shape, m, onClose }: { shape: Shape; m: Manifest; onClose: () => void }) {
  const [file, setFile] = useState<{ name: string; text: string } | null>(null)
  return (
    <Form title="Import a plan" yes="Take this plan" onClose={onClose} save={async () => { const f = file ?? (() => { throw new Error('Choose a file first.') })(); await shape.save((x) => S.withPlan(x, f.text), 'The plan is taken from the file.') }}>
      <p>A JSON file with levels, rooms, doors and stands. It takes the place of the plan that is here, at once. Drawings and 3D files cannot be read.</p>
      <div className="line">
        <label className="btn">
          {file ? 'Another file' : 'Choose a file'}
          <input type="file" accept=".json,application/json" className="hide" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void f.text().then((text) => setFile({ name: f.name, text })) }} />
        </label>
        <button type="button" className="btn" onClick={() => download(`${m.id}-plan.json`, JSON.stringify(S.planIn(m), null, 1), 'application/json')}>
          Take out the plan as it is
        </button>
      </div>
      {file ? <p role="status" className="wrap">{file.name}</p> : null}
    </Form>
  )
}
