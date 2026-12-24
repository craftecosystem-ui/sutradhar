'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { ContentType, Manifest, Room, Stand } from '../../shared/manifest'
import type { RecordRow, Records } from '../../shared/types'
import { Combobox } from '../controls/Combobox'
import { Segments, SelectField } from '../controls/Field'
import { Empty, Loaded, NotYet } from '../controls/State'
import { useToast } from '../controls/Toast'
import { ItemField } from '../fields/FieldControl'
import { api, path, words } from '../lib/api'
import { change, takeBack } from '../lib/edits'
import { needs } from '../lib/fields'
import { may, useDrafts, useMe } from '../lib/me'
import { recordHref, roomName, useManifest, useMuseumId } from '../lib/museum'
import { num } from '../lib/value'
import { count } from '../lib/when'
import { SaveState, Title } from '../shell/Title'
import { boxOf, outlineOf } from './RoomPlan'

export interface Trouble { stand: string; text: string }
/** Works on stands that are not there, and two on a stand that has room for one. Along a wall hang many. */
export function troubles(m: Pick<Manifest, 'stands'>, rows: readonly Pick<RecordRow, 'stand' | 'title' | 'id' | 'state' | 'type'>[]): Trouble[] {
  const out: Trouble[] = []
  const by = new Map<string, string[]>()
  for (const r of rows) if (r.stand && r.state !== 'leaving') by.set(r.stand, [...(by.get(r.stand) ?? []), r.title || r.id])
  for (const [id, titles] of by) {
    const s = m.stands.find((x) => x.id === id)
    if (!s) out.push({ stand: id, text: `${titles.join(', ')}: there is no stand “${id}”.` })
    else if (!s.wall && titles.length > 1) out.push({ stand: id, text: `${titles.join(' and ')} stand on the same stand, ${s.name ?? s.id}.` })
  }
  return out
}
export function Plan() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the plan">
      {(m) => (m.rooms.length ? <Inside key={museum} museum={museum} m={m} /> : <><Title>Rooms and plan</Title><Empty title="This museum has no plan yet"><p>Its rooms come from its own program.</p></Empty></>)}
    </Loaded>
  )
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const url = useSearchParams()
  const router = useRouter()
  const drafts = useDrafts(museum)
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
  const rooms = m.rooms.filter((r) => r.level === level)
  return (
    <>
      <Title right={<><SaveState museum={museum} /><NotYet why="A plan cannot be read from a file yet: the rooms come from the museum’s own program.">Import a plan</NotYet><NotYet why="Stands are built in the museum’s own program and cannot be added here yet.">Add a stand</NotYet></>}>Rooms and plan</Title>
      <div className="line">
        {m.levels.length > 1 ? <Segments label="Level" value={level} options={m.levels.map((l) => ({ value: l.id, label: l.name }))} onPick={(v) => go({ level: v })} /> : null}
        <Segments label="Show" value={show} options={[{ value: 'all', label: 'Everything' }, { value: 'stands', label: 'Stands only' }]} onPick={setShow} />
        <div role="status" className={bad.length ? 'bad bold' : 'good bold'}>
          {wrong || (rows ? (bad.length ? count(bad.length, 'stand') + ' to look at' : 'The plan holds') : 'Reading the works')}
        </div>
      </div>
      <div className="cols">
        <div className="main stack">
          <Drawing m={m} rooms={rooms} show={show} stand={stand} room={room} bad={bad} on={on} onStand={(s) => go({ stand: s.id })} onRoom={(r) => go({ room: r.id })} />
          {bad.length ? (
            <ul className="bad">
              {bad.map((b) => (
                <li key={b.stand + b.text}>{b.text}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <section aria-label="The chosen place" className="side stack">
          <SelectField label="Room" value={room?.id ?? ''} empty="Choose a room" options={rooms.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => v && go({ room: v })} />
          {room ? <Combobox label="Stand" value={stand?.id ?? ''} none="No stand" options={m.stands.filter((s) => s.room === room.id).map((s) => ({ value: s.id, label: s.name ?? s.id, more: on.get(s.id)?.map((r) => r.title).join(', ') ?? 'Empty' }))} onPick={(v) => go(v ? { stand: v } : { room: room.id })} /> : null}
          {stand ? <OneStand key={stand.id} museum={museum} m={m} s={stand} here={on.get(stand.id) ?? []} types={types.filter((t) => stand.fits.includes(t.id))} onChanged={() => setTurn((n) => n + 1)} /> : room ? <OneRoom m={m} r={room} works={(rows ?? []).filter((r) => r.room === room.id).length} /> : <p>Choose a room or a stand, here or on the plan.</p>}
        </section>
      </div>
    </>
  )
}
function Drawing({ m, rooms, show, stand, room, bad, on, onStand, onRoom }: { m: Manifest; rooms: Room[]; show: 'all' | 'stands'; stand: Stand | undefined; room: Room | undefined; bad: Trouble[]; on: Map<string, RecordRow[]>; onStand: (s: Stand) => void; onRoom: (r: Room) => void }) {
  if (!rooms.length) return <p>No room is on this level.</p>
  const [x0, z0, x1, z1] = boxOf(rooms)
  const s = Math.max(x1 - x0, z1 - z0) / 100
  const ids = new Set(rooms.map((r) => r.id))
  return (
    // the same can be done with the two lists beside it, so the drawing itself needs no stops for the keyboard
    <svg viewBox={`${x0} ${z0} ${x1 - x0} ${z1 - z0}`} role="img" aria-label="The plan of this level. Rooms and stands can be chosen in the lists beside it." style={{ width: '100%', maxHeight: '74dvh', background: 'var(--soft)', borderRadius: 8 }}>
      {rooms.map((r) => (
        <path key={r.id} d={outlineOf(r)} fill={r === room ? '#e9edfb' : '#fff'} stroke={r === room ? '#2340b8' : '#565c68'} strokeWidth={s * 0.25} style={{ cursor: 'pointer' }} onClick={() => onRoom(r)}>
          <title>{r.name}</title>
        </path>
      ))}
      {show === 'all'
        ? m.doors.filter((d) => ids.has(d.between[0]) || ids.has(d.between[1])).map((d, i) => <circle key={i} cx={d.at[0]} cy={d.at[1]} r={s * 0.7} fill="#fff" stroke="#565c68" strokeWidth={s * 0.2} />)
        : null}
      {m.stands.filter((t) => ids.has(t.room)).map((t) => {
        const c = t === stand ? '#2340b8' : bad.some((b) => b.stand === t.id) ? '#b42318' : on.get(t.id)?.length ? '#8a6a3c' : '#fff'
        return t.wall ? (
          <g key={t.id} style={{ cursor: 'pointer' }} onClick={() => onStand(t)}>
            <title>{`${t.name ?? t.id}: ${on.get(t.id)?.map((r) => r.title).join(', ') || 'empty'}`}</title>
            <line x1={t.wall.from[0]} y1={t.wall.from[1]} x2={t.wall.to[0]} y2={t.wall.to[1]} stroke="transparent" strokeWidth={s * 3} />
            <line x1={t.wall.from[0]} y1={t.wall.from[1]} x2={t.wall.to[0]} y2={t.wall.to[1]} stroke={c === '#fff' ? '#858b98' : c} strokeWidth={s * 0.8} />
          </g>
        ) : (
          <circle key={t.id} cx={t.at[0]} cy={t.at[2]} r={s * 1.1} fill={c} stroke="#15171c" strokeWidth={s * 0.18} style={{ cursor: 'pointer' }} onClick={() => onStand(t)}>
            <title>{`${t.name ?? t.id}: ${on.get(t.id)?.map((r) => r.title).join(', ') || 'empty'}`}</title>
          </circle>
        )
      })}
      {show === 'all'
        ? rooms.map((r) => {
            const [a, b, c, d] = boxOf([r], 0)
            return (
              <text key={r.id} x={(a + c) / 2} y={(b + d) / 2} fontSize={s * 1.9} textAnchor="middle" fill="#15171c" stroke="#fff" strokeWidth={s * 0.5} paintOrder="stroke" pointerEvents="none">
                {r.name}
              </text>
            )
          })
        : null}
    </svg>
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
function OneRoom({ m, r, works }: { m: Manifest; r: Room; works: number }) {
  const next = [...new Set(m.doors.filter((d) => d.between.includes(r.id)).map((d) => d.between.find((x) => x !== r.id) as string))]
  return (
    <>
      <h2>{r.name}</h2>
      {r.line ? <p>{r.line}</p> : null}
      <Facts rows={[['Level', m.levels.find((l) => l.id === r.level)?.name ?? r.level], ['Floor at', num(r.floor) + ' m'], ['Height', r.height ? num(r.height) + ' m' : r.outdoors ? 'Under the sky' : 'Not one number'], ['Doors to', next.map((x) => roomName(m, x)).join(', ') || 'None'], ['Stands', String(m.stands.filter((s) => s.room === r.id).length)], ['Works on them', String(works)]]} />
      <p className="mute small">The rooms are built in the museum’s own program and cannot be moved here.</p>
    </>
  )
}
function OneStand({ museum, m, s, here, types, onChanged }: { museum: string; m: Manifest; s: Stand; here: RecordRow[]; types: ContentType[]; onChanged: () => void }) {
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
      const o = await change(museum, [{ type: t.id, id, path: t.standPath, value: s.id, base: r.base, ...(r.exhibition ? { exhibition: r.exhibition } : {}) }])
      if (!o.kept.length) throw new Error(o.refused[0]?.message ?? (o.conflicts.length ? 'Somebody else changed this meanwhile. Try again.' : 'It is there already.'))
      toast({ text: `“${r.title}” goes to ${s.name ?? s.id} when you publish.`, undo: () => void takeBack(museum, o.kept).then(onChanged, (e: unknown) => toast({ text: words(e), bad: true })) })
      onChanged()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <>
      <h2>Stand {s.name ?? s.id}</h2>
      {here.length ? (
        <ul>
          {here.map((r) => (
            <li key={r.type + r.id}>
              <Link href={recordHref(museum, r.type, r.id, r.exhibition)}>{r.title || r.id}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>{s.reserved ? `Kept for ${s.reserved}.` : 'Nothing stands here.'}</p>
      )}
      {!s.reserved && types.length && t && may(me, museum, needs(m, t, t.standPath)) ? (
        <>
          {types.length > 1 ? <SelectField label="What to put here" value={type} options={types.map((x) => ({ value: x.id, label: x.name }))} onPick={setType} /> : null}
          <ItemField key={type} label={`Put here: ${t.name.toLowerCase()}`} museum={museum} type={type} value="" disabled={busy} onPick={(id) => id && void put(id)} note={here.length && !s.wall ? 'What stands here now stays on this stand until you move it.' : undefined} />
        </>
      ) : null}
      <Facts rows={[['Room', roomName(m, s.room)], ['Across', num(s.at[0]) + ' m'], ['Along', num(s.at[2]) + ' m'], ['Height', num(s.at[1]) + ' m'], ['Turned', num(s.yaw ?? 0) + '°'], ['Kind of stand', m.standKinds.find((k) => k.id === s.kind)?.name ?? s.kind], ...(s.tallest ? ([['Tallest work', num(s.tallest) + ' m']] as [string, string][]) : [])]} />
      <p className="mute small">Where a stand is, its kind and its lamp are built in the museum’s own program and cannot be changed here yet.</p>
    </>
  )
}
