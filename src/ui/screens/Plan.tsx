'use client'
import { ValuesHere } from './everything/ValuesHere'
import { BUILT, moves, onStands } from '../lib/stands'
import { troubles } from '../lib/troubles'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import type { ContentType, Manifest, Room, Stand } from '../../shared/manifest'
import type { RecordRow, Records } from '../../shared/types'
import { Icon } from '../controls/icons'
import { Menu } from '../controls/Menu'
import { Pill } from '../controls/Select'
import { SidePanel } from '../controls/SidePanel'
import { Segments, SelectField } from '../controls/Field'
import { Empty, Loaded } from '../controls/State'
import { Sure } from '../controls/Dialog'
import { Thumb } from '../controls/Thumb'
import { useToast } from '../controls/Toast'
import { ItemField } from '../fields/FieldControl'
import { sayClash } from '../lib/clash'
import { api, path, words } from '../lib/api'
import { change, takeBack } from '../lib/edits'
import { needs } from '../lib/fields'
import { may, useDrafts, useMe } from '../lib/me'
import { recordHref, roomName, useManifest, useMuseumId } from '../lib/museum'
import { madeHere, withoutRoom, withoutStand } from '../lib/shape'
import { useShape } from '../lib/useShape'
import { safeUrl } from '../lib/safeUrl'
import { num } from '../lib/value'
import { count } from '../lib/when'
import { useSide } from '../shell/side'
import { Title } from '../shell/Title'
import { PlanDrawing } from './PlanDrawing'
import { LevelForm, PlanFile, RoomForm, StandForm } from './shape-forms'

export function Plan() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the plan">
      {(m) => (m.rooms.length ? <Inside key={museum} museum={museum} m={m} /> : madeHere(m) ? <NoRooms museum={museum} m={m} /> : <><Title>Rooms</Title><Empty title="This museum has no plan yet"><p>Its rooms come from its own program.</p></Empty></>)}
    </Loaded>
  )
}
function NoRooms({ museum, m }: { museum: string; m: Manifest }) {
  const shape = useShape(museum, m)
  const edits = may(useMe(), museum, 'types')
  const [open, setOpen] = useState(false)
  return (
    <>
      <Title>Rooms</Title>
      <Empty title="No rooms yet">
        <p>{edits ? 'Begin with one room: its name and its size in metres.' : 'An owner makes the first one.'}</p>
        {edits ? (
          <button type="button" className="btn main" onClick={() => setOpen(true)}>
            Add a room
          </button>
        ) : null}
      </Empty>
      {open ? <RoomForm shape={shape} m={m} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const shape = useShape(museum, m)
  const own = madeHere(m)
  const edits = may(useMe(), museum, 'types') && own
  const [form, setForm] = useState<'room' | 'stand' | 'level' | 'edit' | 'delete' | 'import' | null>(null)
  const url = useSearchParams()
  const router = useRouter()
  const drafts = useDrafts(museum)
  const into = useSide()
  const types = m.types.filter((t) => t.standPath)
  const [rows, setRows] = useState<RecordRow[] | null>(null)
  const [wrong, setWrong] = useState('')
  const [turn, setTurn] = useState(0)
  const mark = types.map((t) => t.id).join() + turn + '/' + (drafts.data?.total ?? 0)
  useEffect(() => {
    let gone = false
    const read = async () => {
      const out: RecordRow[] = []
      for (const t of mark ? m.types.filter((x) => x.standPath) : []) {
        let cursor: string | null = null
        do {
          const p: Records = await api<Records>(path(['museums', museum, 'records'], { type: t.id, cursor, limit: 500 }))
          out.push(...p.items)
          cursor = p.next
        } while (cursor && !gone)
      }
      return out
    }
    read().then((r) => !gone && (setRows(r), setWrong('')), (e: unknown) => !gone && setWrong(words(e)))
    return () => {
      gone = true
    }
  }, [museum, m, mark])

  const stand = m.stands.find((s) => s.id === url.get('stand'))
  const room = m.rooms.find((r) => r.id === (stand?.room ?? url.get('room')))
  const level = room?.level ?? (m.levels.find((l) => l.id === url.get('level')) ?? m.levels[0])?.id ?? m.rooms[0].level
  const [show, setShow] = useState<'all' | 'stands'>('all')
  const go = (p: Record<string, string>) => router.replace('?' + new URLSearchParams(p).toString(), { scroll: false })
  const bad = rows ? troubles(m, rows) : []
  const on = new Map<string, RecordRow[]>()
  for (const r of rows ?? []) if (r.stand) on.set(r.stand, [...(on.get(r.stand) ?? []), r])
  const rooms = useMemo(() => m.rooms.filter((r) => r.level === level), [m, level])
  return (
    <>
      <Title
        right={edits ? (
          <Menu
            label="Add"
            className="btn new"
            items={[
              { label: 'A room', icon: 'plan', onPick: () => setForm('room') },
              { label: 'A stand', icon: 'plus', onPick: () => setForm('stand') },
              { label: 'A level', icon: 'rows', onPick: () => setForm('level') },
              { label: 'Import a plan', icon: 'take', apart: true, onPick: () => setForm('import') },
            ]}
          >
            <Icon name="plus" size={18} />
            Add
          </Menu>
        ) : null}
      >
        Rooms
      </Title>
      <div className="filters">
        {m.levels.length > 1 ? <Segments label="Level" value={level} options={m.levels.map((l) => ({ value: l.id, label: l.name }))} onPick={(v) => go({ level: v })} /> : null}
        <Pill label="Room" empty="No room chosen" search value={room?.id ?? ''} options={m.rooms.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => go(v ? { room: v } : {})} />
        <Pill label="Stand" empty="No stand chosen" search value={stand?.id ?? ''} options={m.stands.filter((s) => !room || s.room === room.id).map((s) => ({ value: s.id, label: s.name ?? s.id, more: on.get(s.id)?.map((r) => r.title).join(', ') ?? 'Empty' }))} onPick={(v) => go(v ? { stand: v } : room ? { room: room.id } : {})} />
        <Segments label="Show" value={show} options={[{ value: 'all', label: 'Everything' }, { value: 'stands', label: 'Stands only' }]} onPick={setShow} />
        <div role="status" className={'planstate ' + (wrong || bad.length ? 'bad' : 'good')}>
          {wrong || (rows ? (bad.length ? count(bad.length, 'stand') + ' to look at' : 'The plan holds') : 'Reading the works')}
        </div>
      </div>
      <PlanDrawing m={m} rooms={rooms} show={show} stand={stand} room={room} bad={bad} on={on} onStand={(s) => go({ stand: s.id })} onRoom={(r) => go({ room: r.id })} />
      {bad.length ? (
        <ul className="rows plain" aria-label="Stands to look at">
          {bad.map((b) => (
            <li key={b.stand + b.text} className="line lookat">
              <Icon name="warn" size={18} />
              <span className="grow wrap">{b.text}</span>
              <button type="button" className="btn small" aria-label={'Go to the stand: ' + b.text} onClick={() => go({ stand: b.stand })}>Go to it</button>
            </li>
          ))}
        </ul>
      ) : null}
      {stand || room ? (
        <SidePanel
          into={into}
          title={stand ? 'Stand' : 'Room'}
          onClose={() => go(m.levels.length > 1 ? { level } : {})}
          foot={edits ? (
            <>
              <button type="button" className="btn" onClick={() => setForm('edit')}>
                {stand ? 'Move or change' : 'Change the room'}
              </button>
              <button type="button" className="btn quiet danger" onClick={() => setForm('delete')}>
                <Icon name="bin" size={18} />
                Take away
              </button>
            </>
          ) : undefined}
        >
          <div className="side-body">
            {stand ? <OneStand key={stand.id} own={own} museum={museum} m={m} s={stand} here={on.get(stand.id) ?? []} types={types.filter((t) => stand.fits.includes(t.id))} onChanged={() => setTurn((n) => n + 1)} /> : room ? <OneRoom own={own} m={m} r={room} museum={museum} works={rows ? m.stands.filter((s) => s.room === room.id).flatMap((s) => (on.get(s.id) ?? []).map((w) => [s, w] as const)) : null} /> : null}
            {!own && onStands(m) ? <p className="s">{BUILT}</p> : null}
          </div>
        </SidePanel>
      ) : null}
      {form === 'level' ? <LevelForm shape={shape} m={m} onClose={() => setForm(null)} /> : null}
      {form === 'import' ? <PlanFile shape={shape} m={m} onClose={() => setForm(null)} /> : null}
      {form === 'room' ? <RoomForm shape={shape} m={m} onDone={(r) => go({ room: r })} onClose={() => setForm(null)} /> : null}
      {form === 'stand' ? <StandForm shape={shape} m={m} room={room?.id ?? rooms[0]?.id ?? m.rooms[0].id} onDone={(s) => go({ stand: s })} onClose={() => setForm(null)} /> : null}
      {form === 'edit' && stand ? <StandForm shape={shape} m={m} room={stand.room} stand={stand} onClose={() => setForm(null)} /> : form === 'edit' && room ? <RoomForm shape={shape} m={m} room={room} onClose={() => setForm(null)} /> : null}
      {form === 'delete' && (stand || room) ? (
        <Sure
          title={stand ? `Take the stand “${stand.name ?? stand.id}” away?` : `Take ${room?.name ?? 'the room'} away?`}
          yes="Take away"
          danger
          onClose={() => setForm(null)}
          onYes={async () => {
            if (stand) {
              // a record that names a stand which is not there could not be changed any more
              if (!rows) throw new Error('The works are still being read. Try again in a moment.')
              const here = on.get(stand.id) ?? []
              if (here.length) throw new Error(`${here.map((r) => r.title || r.id).join(', ')} ${here.length === 1 ? 'stands' : 'stand'} on it. Move the works first and publish.`)
              await shape.save((x) => withoutStand(x, stand.id), 'The stand is taken away.')
            } else if (room) await shape.save((x) => withoutRoom(x, room.id), `“${room.name}” is taken away.`)
            go({})
          }}
        />
      ) : null}
    </>
  )
}
const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className="rows">
    {rows.map(([k, v]) => (
      <div key={k} className="line" style={{ padding: '8px 0' }}>
        <dt className="mute" style={{ minWidth: 120 }}>
          {k}
        </dt>
        <dd className="grow wrap">{v}</dd>
      </div>
    ))}
  </dl>
)
function OneRoom({ own, m, r, museum, works }: { own: boolean; m: Manifest; r: Room; museum: string; works: (readonly [Stand, RecordRow])[] | null }) {
  const pic = r.picture?.startsWith('/sutradhar/') ? r.picture : safeUrl(r.picture, 'image', m.address)
  const next = [...new Set(m.doors.filter((d) => d.between.includes(r.id)).map((d) => d.between.find((x) => x !== r.id) as string))]
  return (
    <>
      <h3 className="big">{r.name}</h3>
      {pic ? <img src={pic} alt={`${r.name}, as visitors see it`} className="roompic" width={960} height={540} /> : null}
      {r.line ? <p>{r.line}</p> : null}
      <Facts rows={[['Level', m.levels.find((l) => l.id === r.level)?.name ?? r.level], ['Floor at', num(r.floor) + ' m'], ['Height', r.height ? num(r.height) + ' m' : r.outdoors ? 'Under the sky' : 'Not one number'], ['Doors to', next.map((x) => roomName(m, x)).join(', ') || 'None'], ['Stands', String(m.stands.filter((s) => s.room === r.id).length)], ['Works on them', works ? String(works.length) : 'Being read']]} />
      {own ? null : <p className="mute small">The rooms are built in the museum’s own program and cannot be moved here.</p>}
      {own ? null : <ValuesHere museum={museum} scope={`room:${r.id}`} reach="room" title="Values of this room" />}
      {works?.length ? (
        <>
          <h4>Works in this room</h4>
          <ul className="plain rows inroom" tabIndex={0} aria-label="Works in this room">
            {works.map(([s, w]) => (
              <li key={w.type + w.id}>
                <Link className="named rowlink" prefetch={false} href={recordHref(museum, w.type, w.id, w.exhibition)}>
                  {w.picture ? <Thumb src={w.picture} m={m} /> : null}
                  <span className="grow"><span className="t">{w.title || w.id}</span><span className="mute small">{s.name ?? s.id}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  )
}
function OneStand({ own, museum, m, s, here, types, onChanged }: { own: boolean; museum: string; m: Manifest; s: Stand; here: RecordRow[]; types: ContentType[]; onChanged: () => void }) {
  const me = useMe()
  const toast = useToast()
  const [type, setType] = useState(types[0]?.id ?? '')
  const [busy, setBusy] = useState(false)
  const t = types.find((x) => x.id === type)
  const put = async (id: string) => {
    if (!t?.standPath) return
    setBusy(true)
    try {
      const got = await api<Records>(path(['museums', museum, 'records'], { type: t.id, q: id, limit: 100 }))
      const r = got.items.find((x) => x.id === id)
      if (!r) throw new Error('This record is not here any more.')
      const list = moves(m, r, s, here)
      if (typeof list === 'string') throw new Error(list)
      const o = await change(museum, list, { whole: true })
      if (!o.kept.length) throw new Error(o.refused[0]?.message ?? (o.conflicts.length ? sayClash(o.conflicts) + '. Try again.' : 'It is there already.'))
      toast({ text: list.length > 1 ? `“${r.title}” and “${here[0].title || here[0].id}” change places when you publish.` : `“${r.title}” goes to ${s.name ?? s.id} when you publish.`, undo: () => void takeBack(museum, o.kept).then(onChanged, (e: unknown) => toast({ text: words(e), bad: true })) })
      onChanged()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <>
      <h3 className="big">{s.name ?? s.id}</h3>
      {here.length ? (
        <ul className="plain rows inroom" aria-label="What stands here">
          {here.map((r) => (
            <li key={r.type + r.id}>
              <Link className="named rowlink" prefetch={false} href={recordHref(museum, r.type, r.id, r.exhibition)}>
                {r.picture ? <Thumb src={r.picture} m={m} /> : null}
                <span className="grow t">{r.title || r.id}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>{s.reserved ? `Kept for ${s.reserved}.` : 'Nothing stands here.'}</p>
      )}
      {!s.reserved && types.length && t && may(me, museum, needs(m, t, t.standPath)) ? (
        <>
          {types.length > 1 ? <SelectField label="What to put here" value={type} options={types.map((x) => ({ value: x.id, label: x.name }))} onPick={setType} /> : null}
          <ItemField key={type} label={`Put here: ${t.name.toLowerCase()}`} museum={museum} type={type} value="" disabled={busy} onPick={(id) => id && void put(id)} note={s.holds ? `This stand has room for ${s.holds} works. Each must also fit beside the others: the museum checks it when you publish.` : here.length && !s.wall ? 'The two works change places. Both moves are published together.' : undefined} />
        </>
      ) : null}
      <Facts rows={[['Room', roomName(m, s.room)], ['Across', num(s.at[0]) + ' m'], ['Along', num(s.at[2]) + ' m'], ['Height', num(s.at[1]) + ' m'], ['Turned', num(s.yaw ?? 0) + '°'], ['Kind of stand', m.standKinds.find((k) => k.id === s.kind)?.name ?? s.kind], ...(s.tallest ? ([['Tallest work', num(s.tallest) + ' m']] as [string, string][]) : [])]} />
      {own || onStands(m) ? null : <p className="mute small">Where a stand is, its kind and its lamp are built in the museum’s own program and cannot be changed here.</p>}
    </>
  )
}
