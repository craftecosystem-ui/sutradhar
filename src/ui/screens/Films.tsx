'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { typeOf, type ContentType, type Field, type Manifest, type Walk, type WalkStop } from '../../shared/manifest'
import type { Json } from '../../shared/types'
import { SelectField } from '../controls/Field'
import { Empty, Loaded, Refused, Wait } from '../controls/State'
import { FieldControl, fresh } from '../fields/FieldControl'
import { entryName, inEntry } from '../lib/entries'
import { useRecord } from '../fields/useRecord'
import { roomName, useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { applies, at, withAt } from '../lib/value'
import { SaveState, Title } from '../shell/Title'
import { boxOf, outlineOf } from './RoomPlan'

export function Films() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the walks">
      {(m) =>
        m.walks.length ? (
          <Inside key={museum} museum={museum} m={m} />
        ) : (
          <>
            <Title>Walks and films</Title>
            <Empty title="This museum has no walk and no film yet" />
          </>
        )
      }
    </Loaded>
  )
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const url = useSearchParams()
  const router = useRouter()
  const walk = m.walks.find((w) => w.id === url.get('walk')) ?? m.walks[0]
  const t = walk.type ? typeOf(m, walk.type) : undefined
  const list = t?.fields.find((f) => f.control === 'list')
  return (
    <>
      <Title right={<><SaveState museum={museum} />{t ? <Link className="btn main" href={href(museum, 'publishing')}>Review and publish</Link> : null}</>}>Walks and films</Title>
      <div style={{ maxWidth: 340 }}>
        <SelectField label="Which" value={walk.id} options={m.walks.map((w) => ({ value: w.id, label: `${w.name} (${w.kind === 'film' ? 'film' : 'walk'})` }))} onPick={(v) => router.replace('?walk=' + encodeURIComponent(v), { scroll: false })} />
      </div>
      {t && list && !t.many ? (
        <Edited key={walk.id} museum={museum} m={m} t={t} list={list} walk={walk} />
      ) : (
        <>
          <p className="panel">This {walk.kind === 'film' ? 'film' : 'walk'} is written in the museum’s own program. It can be looked at here, not changed.</p>
          <Fixed key={walk.id} m={m} walk={walk} />
        </>
      )}
    </>
  )
}
interface Shot {
  name: string
  text: string
  at: [number, number] | null
  t: number | undefined
}
const flat = (p: unknown): [number, number] | null => (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number') ? [p[0] as number, p[2] as number] : null)
/** The place of an entry, whatever the museum calls it: three numbers, or x and z. */
function placeOf(e: Json, deep: readonly Field[]): [number, number] | null {
  const point = deep.find((f) => f.control === 'point')
  if (point) return flat(at(e, point.path))
  const x = deep.find((f) => /(^|\.)x$/.test(f.path))
  const z = deep.find((f) => /(^|\.)z$/.test(f.path))
  const a = x && at(e, x.path)
  const b = z && at(e, z.path)
  return typeof a === 'number' && typeof b === 'number' ? [a, b] : null
}
function Edited({ museum, m, t, list, walk }: { museum: string; m: Manifest; t: ContentType; list: Field; walk: Walk }) {
  const { got, item, of } = useRecord(museum, m, t, t.id)
  const [i, setI] = useState(0)
  const p = of(list)
  if (!p) return got.error ? <Refused error={got.error} again={got.again} /> : <Wait what="Reading the walk" />
  const stops = Array.isArray(p.value) ? p.value : []
  const deep = inEntry(m, list)
  const text = deep.find((f) => f.control === 'longtext') ?? deep.find((f) => f.path === 'say') ?? deep.find((f) => f.control === 'text')
  const shots = stops.map((e): Shot => ({ name: entryName(e, deep), text: text ? String(at(e, text.path) ?? '') : '', at: placeOf(e, deep), t: typeof at(e, 't') === 'number' ? (at(e, 't') as number) : undefined }))
  const k = Math.min(i, Math.max(0, stops.length - 1))
  const now = stops[k]
  const put = (next: Json[]) => p.onValue(next)
  const swap = (to: number) => {
    put(stops.map((x, n) => (n === k ? stops[to] : n === to ? stops[k] : x)))
    setI(to)
  }
  return (
    <Stage
      m={m}
      shots={shots}
      film={walk.kind === 'film'}
      i={k}
      setI={setI}
      side={
        <>
          {now !== undefined ? (
            <>
              <h2 className="wrap">
                {k + 1}. {shots[k].name || 'No name yet'}
              </h2>
              {deep.filter((x) => applies(x, x.when && at(now, x.when.path) === undefined ? item : now)).map((x) => (
                <FieldControl key={k + x.path} {...p} field={x} record={now} source={undefined} wrong={undefined} value={at(now, x.path) as Json | undefined} onValue={(v) => put(stops.map((y, n) => (n === k ? withAt(y, x.path, v === '' ? undefined : v) : y)))} />
              ))}
              {p.wrong ? <div role="alert" className="bad bold">{p.wrong}</div> : null}
            </>
          ) : (
            <p>There is no stop yet.</p>
          )}
          {p.readOnly ? null : (
            <div className="line">
              <button type="button" className="btn" onClick={() => { const e: Json = deep.some((x) => x.path === 'id') ? { ...(now as object), id: fresh(stops) } : now === undefined ? {} : { ...(now as object) }; put([...stops.slice(0, k + 1), e, ...stops.slice(k + 1)]); setI(stops.length ? k + 1 : 0) }}>
                {now === undefined ? 'Add one' : 'Add one after it'}
              </button>
              <button type="button" className="btn" disabled={k === 0} onClick={() => swap(k - 1)}>
                Earlier
              </button>
              <button type="button" className="btn" disabled={k >= stops.length - 1} onClick={() => swap(k + 1)}>
                Later
              </button>
              <button type="button" className="btn danger" disabled={now === undefined} onClick={() => { put(stops.filter((_, n) => n !== k)); setI(Math.max(0, k - 1)) }}>
                Remove
              </button>
            </div>
          )}
        </>
      }
    />
  )
}
function Fixed({ m, walk }: { m: Manifest; walk: Walk }) {
  const [i, setI] = useState(0)
  const place = (s: WalkStop) => (s.eye ? flat(s.eye) : s.stand ? ([s.stand.x, s.stand.z] as [number, number]) : null)
  const s = walk.stops[i]
  return (
    <Stage
      m={m}
      film={walk.kind === 'film'}
      i={i}
      setI={setI}
      shots={walk.stops.map((x) => ({ name: x.title, text: x.text ?? '', at: place(x), t: x.t }))}
      side={
        s ? (
          <>
            <h2 className="wrap">
              {i + 1}. {s.title}
            </h2>
            <p className="wrap">{s.text}</p>
            <p className="mute">
              {roomName(m, s.room)}
              {s.stays ? `, about ${Math.round(s.stays)} seconds` : ''}
            </p>
          </>
        ) : null
      }
    />
  )
}
/** The way on the plan, the list of stops, and Play: it goes from stop to stop and shows the words of each. */
function Stage({ m, shots, film, i, setI, side }: { m: Manifest; shots: Shot[]; film: boolean; i: number; setI: (i: number) => void; side: React.ReactNode }) {
  const [runs, setRuns] = useState(false)
  const next = shots[i + 1]
  const stay = film && shots[i]?.t !== undefined && next?.t !== undefined ? Math.max(0.5, next.t - (shots[i].t as number)) : Math.min(12, 2 + (shots[i]?.text.length ?? 0) / 16)
  const has = !!next
  useEffect(() => {
    if (!runs) return
    const t = setTimeout(() => (has ? setI(i + 1) : setRuns(false)), stay * 1000)
    return () => clearTimeout(t)
  }, [runs, i, has, stay, setI])
  const placed = shots.filter((s) => s.at)
  const box = m.rooms.length ? boxOf(m.rooms) : null
  const s = box ? Math.max(box[2] - box[0], box[3] - box[1]) / 90 : 1
  const here = shots[i]?.at
  return (
    <div className="cols">
      <div className="main stack">
        {box && placed.length ? (
          <div className="spot" style={{ cursor: 'default' }}>
            <svg viewBox={`${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`} role="img" aria-label={`The way on the plan, ${placed.length} places`} style={{ display: 'block', width: '100%', maxHeight: '56dvh', color: '#fff' }}>
              {m.rooms.map((r) => (
                <path key={r.id} d={outlineOf(r)} fill="#2b2622" stroke="#8d8071" strokeWidth={s * 0.2} />
              ))}
              <polyline points={placed.map((x) => (x.at as number[]).join(',')).join(' ')} fill="none" stroke="#c9d2f2" strokeWidth={s * 0.35} strokeDasharray={`${s} ${s * 0.6}`} />
              {here ? <circle cx={here[0]} cy={here[1]} r={s * 1.4} fill="#f0b429" stroke="#fff" strokeWidth={s * 0.3} /> : null}
            </svg>
          </div>
        ) : null}
        <div className="line">
          <button type="button" className="btn main" disabled={!shots.length} onClick={() => { if (!runs && !has) setI(0); setRuns(!runs) }}>
            {runs ? 'Pause' : 'Play'}
          </button>
          <span className="grow wrap" aria-live={runs ? 'polite' : 'off'}>{shots[i]?.text}</span>
        </div>
        <p className="mute small">Play goes along the way on the plan and shows the words. The museum cannot show its own picture here yet, and voice, sound and hour have no tracks of their own.</p>
        <ol className="pick" aria-label={film ? 'Shots' : 'Stops'} style={{ listStyle: 'none', padding: 0, maxHeight: 420, overflow: 'auto' }}>
          {shots.map((x, n) => (
            <li key={n}>
              <button type="button" aria-pressed={n === i} onClick={() => { setRuns(false); setI(n) }}>
                <span className="mute num" style={{ minWidth: 44 }}>{x.t !== undefined ? x.t + ' s' : n + 1}</span>
                <span className="t">{x.name || 'No name yet'}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <section aria-label={film ? 'The chosen shot' : 'The chosen stop'} className="side stack">
        {side}
      </section>
    </div>
  )
}
