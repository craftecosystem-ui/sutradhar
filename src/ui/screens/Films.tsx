'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { typeOf, type ContentType, type Field, type Manifest, type Walk, type WalkStop } from '../../shared/manifest'
import type { Json } from '../../shared/types'
import { IconButton } from '../controls/Button'
import { Icon } from '../controls/icons'
import { Select } from '../controls/Select'
import { Empty, Loaded, Refused, Wait } from '../controls/State'
import { FieldControl, fresh } from '../fields/FieldControl'
import { entryName, inEntry } from '../lib/entries'
import { entriesOf } from '../lib/filmstops'
import { useRecord } from '../fields/useRecord'
import { roomName, useManifest, useMuseumId } from '../lib/museum'
import { applies, at, withAt } from '../lib/value'
import { Title } from '../shell/Title'
import { inside } from '../lib/label'
import { boxOf, outlineOf } from './RoomPlan'
import { About, aboutOf } from './films/About'
import { NumberField } from '../controls/NumberField'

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
      <Title right={m.walks.length > 1 ? <span style={{ width: 'min(100%, 300px)' }}><Select aria-label="Which walk or film" value={walk.id} options={m.walks.map((w) => ({ value: w.id, label: w.name, more: w.kind === 'film' ? 'Film' : 'Walk' }))} onPick={(v) => router.replace('?walk=' + encodeURIComponent(v), { scroll: false })} /></span> : null}>Walks and films</Title>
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
  /** Which way one looks: 0 north, 90 east. */
  looks?: number
  t: number | undefined
}
const flat = (p: unknown): [number, number] | null => (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number') ? [p[0] as number, p[2] as number] : null)
/** The two fields a place on the plan is made of, where a museum has them apart: x and z. */
const crossOf = (deep: readonly Field[]) => {
  const x = deep.find((f) => /(^|\.)x$/.test(f.path)), z = deep.find((f) => /(^|\.)z$/.test(f.path))
  return x && z ? { x, z } : null
}
/** The place of an entry, whatever the museum calls it: three numbers, or x and z. */
function placeOf(e: Json, deep: readonly Field[]): [number, number] | null {
  const point = deep.find((f) => f.control === 'point')
  if (point) return flat(at(e, point.path))
  const c = crossOf(deep)
  const a = c && at(e, c.x.path)
  const b = c && at(e, c.z.path)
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
  const turn = deep.find((f) => /yaw/i.test(f.path)), cross = crossOf(deep), point = deep.find((f) => f.control === 'point'), about = aboutOf(m, deep)
  const apart = new Set([cross?.x, cross?.z, about?.kind, about?.id, deep.find((f) => f.path === 'id')].filter(Boolean))
  const shots = stops.map((e): Shot => ({ name: entryName(e, deep), text: text ? String(at(e, text.path) ?? '') : '', at: placeOf(e, deep), looks: turn && typeof at(e, turn.path) === 'number' ? (at(e, turn.path) as number) : undefined, t: typeof at(e, 't') === 'number' ? (at(e, 't') as number) : undefined }))
  // the slider of a moment goes as far as the film does; a later one can be typed. The chosen stop does not count, or the end would run away under the hand
  const length = Math.max(0, ...walk.stops.map((s) => s.t ?? 0), ...shots.map((s, n) => (n === i ? 0 : (s.t ?? 0))))
  // no stop is written, yet the museum has a walk: its build brings it, and an own list would take its place whole
  if (!stops.length && walk.stops.length) {
    const from = entriesOf(walk.stops, deep)
    return (
      <>
        <div className="panel line">
          <span className="grow">These stops come from the museum’s build. {from ? 'Changing them makes a list of your own, which begins with all of them.' : 'They can be looked at here, not changed.'}</span>
          {from && !p.readOnly ? <button type="button" className="btn" onClick={() => p.onValue(from)}>Change these stops</button> : null}
        </div>
        {p.wrong ? <div role="alert" className="bad bold">{p.wrong}</div> : null}
        <Fixed m={m} walk={walk} />
      </>
    )
  }
  const k = Math.min(i, Math.max(0, stops.length - 1))
  const now = stops[k]
  const put = (next: Json[]) => p.onValue(next)
  const change = (sets: readonly (readonly [string, Json | undefined])[]) => put(stops.map((y, n) => (n === k ? sets.reduce<Json>((r, [q, v]) => withAt(r, q, v), y) : y)))
  const old = point && at(now, point.path)
  const place = p.readOnly || now === undefined ? undefined : cross ? (x: number, z: number) => change([[cross.x.path, x], [cross.z.path, z]]) : point ? (x: number, z: number) => change([[point.path, [x, Array.isArray(old) ? Number(old[1]) || 0 : 0, z]]]) : undefined
  const id = deep.find((f) => f.path === 'id'), here = placeOf(now ?? null, deep), there = here ? m.rooms.filter((r) => inside(r.outline, here[0], here[1])) : [], room = there.length === 1 ? there[0] : null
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
      onPlace={place}
      side={
        <>
          {now !== undefined ? (
            <>
              <h2 className="wrap">
                {k + 1}. {shots[k].name || unnamed(walk.kind === 'film')}
              </h2>
              {deep.filter((x) => !apart.has(x) && applies(x, x.when && at(now, x.when.path) === undefined ? item : now)).map((x) => x.path === 't' && walk.kind === 'film' && length ? (
                <NumberField key={k + x.path} label={x.label} note={x.help} unit={x.unit} min={x.min} max={x.max} slideTo={Math.min(length, x.max ?? length)} step={0.1} must={x.required && at(now, x.path) === undefined} readOnly={p.readOnly} value={at(now, x.path) as number | undefined} onValue={(v) => change([[x.path, v]])} />
              ) : (
                <FieldControl key={k + x.path} {...p} field={x} record={now} source={undefined} wrong={undefined} value={at(now, x.path) as Json | undefined} onValue={(v) => put(stops.map((y, n) => (n === k ? withAt(y, x.path, v === '' ? undefined : v) : y)))} />
              ))}
              {about ? <About key={'about' + k} museum={museum} m={m} fields={about} record={now} readOnly={p.readOnly} onChange={change} /> : null}
              {cross ? (
                <fieldset>
                  <legend className="name">Where one stands{room ? `: ${room.name}` : ''}</legend>
                  <div className="pairof">
                    {([[cross.x, 'East'], [cross.z, 'South']] as const).map(([f, label]) => { const v = at(now, f.path) as number | undefined; return <NumberField key={k + f.path} label={label} unit={f.unit} min={f.min} step={f.step} value={v} readOnly={p.readOnly} wrong={f.max !== undefined && (v ?? 0) > f.max ? `At most ${f.max}.` : undefined} onValue={(n) => change([[f.path, n]])} /> })}
                  </div>
                  {place ? <div className="note">Or draw the point on the plan to the place.</div> : null}
                </fieldset>
              ) : null}
              {id ? <details className="more"><summary>More</summary><FieldControl key={k + 'id'} {...p} field={{ ...id, label: 'Its name for the program' }} record={now} source={undefined} wrong={undefined} value={at(now, 'id') as Json | undefined} onValue={(v) => change([['id', v === '' ? undefined : v]])} /></details> : null}
              {p.wrong ? <div role="alert" className="bad bold">{p.wrong}</div> : null}
            </>
          ) : (
            <p>There is no stop yet.</p>
          )}
          {p.readOnly ? null : (
            <div className="line">
              <button type="button" className="btn" onClick={() => { const e: Json = deep.some((x) => x.path === 'id') ? { ...(now as object), id: fresh(stops) } : now === undefined ? {} : { ...(now as object) }; put([...stops.slice(0, k + 1), e, ...stops.slice(k + 1)]); setI(stops.length ? k + 1 : 0) }}>
                <Icon name="plus" size={18} />
                {now === undefined ? 'Add one' : 'Add one after it'}
              </button>
              <div className="line" style={{ flexWrap: 'nowrap' }}>
                <IconButton icon="up" label="Earlier" disabled={k === 0} onClick={() => swap(k - 1)} />
                <IconButton icon="down" label="Later" disabled={k >= stops.length - 1} onClick={() => swap(k + 1)} />
                <IconButton icon="bin" label="Remove it" danger disabled={now === undefined} onClick={() => { put(stops.filter((_, n) => n !== k)); setI(Math.max(0, k - 1)) }} />
              </div>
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
/** Many moments of a film are only a turn of the eye: nothing is missing there. */
const unnamed = (film: boolean) => (film ? 'Without words' : 'No name yet')
const SMALL = '(max-width: 1000px)'
const watch = (f: () => void) => { const q = window.matchMedia(SMALL); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }
function Stage({ m, shots, film, i, setI, side, onPlace }: { /** The point can be drawn to another place. */ onPlace?: (x: number, z: number) => void; m: Manifest; shots: Shot[]; film: boolean; i: number; setI: (i: number) => void; side: React.ReactNode }) {
  const [runs, setRuns] = useState(false)
  // beside the list the fields stay in the window; where there is no room beside it they open at the chosen line
  const small = useSyncExternalStore(watch, () => window.matchMedia(SMALL).matches, () => false)
  const list = useRef<HTMLOListElement>(null), fields = useRef<HTMLElement>(null), [picks, setPicks] = useState(0)
  const line = () => list.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
  useEffect(() => {
    if (!picks) return
    fields.current?.scrollTo(0, 0)
    fields.current?.focus({ preventScroll: true })
    if (window.matchMedia(SMALL).matches) list.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'start' })
  }, [picks])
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
  const [held, setHeld] = useState<[number, number] | null>(null)
  const here = held ?? shots[i]?.at, looks = shots[i]?.looks
  const spot = (e: React.PointerEvent<SVGElement>): [number, number] => {
    const svg = e.currentTarget.ownerSVGElement!, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    const near = (v: number) => Math.round(v * 10) / 10
    return [near(p.x), near(p.y)]
  }
  const chosen = (
    <section
      ref={fields} tabIndex={-1} aria-label={film ? 'The chosen shot' : 'The chosen stop'} className="side stack"
      onKeyDown={(e) => { if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open], .float')) return; e.preventDefault(); line()?.focus() }}
    >
      {side}
    </section>
  )
  return (
    <div className="cols shots">
      <div className="main stack">
        {box && placed.length ? (
          <div className="planframe">
            <svg viewBox={`${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`} role="img" aria-label={`The way on the plan, ${placed.length} places`} style={{ display: 'block', width: '100%', maxHeight: '56dvh' }}>
              {m.rooms.map((r) => (
                <path key={r.id} d={outlineOf(r)} fill="var(--paper)" stroke="var(--edge)" strokeWidth={s * 0.2} />
              ))}
              <polyline points={placed.map((x) => (x.at as number[]).join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={s * 0.35} strokeDasharray={`${s} ${s * 0.6}`} />
              {here && looks !== undefined ? <path d={`M0 0L${-s * 3} ${-s * 6.5}A${s * 7.2} ${s * 7.2} 0 0 1 ${s * 3} ${-s * 6.5}Z`} transform={`translate(${here[0]} ${here[1]}) rotate(${looks})`} fill="var(--accent)" opacity={0.22} pointerEvents="none" /> : null}
              {here ? <circle cx={here[0]} cy={here[1]} r={s * 1.4} fill="var(--accent)" stroke="var(--paper)" strokeWidth={s * 0.3} pointerEvents="none" /> : null}
              {here && onPlace ? (
                <circle
                  className="standpoint" cx={here[0]} cy={here[1]} r={s * 3.2} fill="transparent"
                  onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setHeld(here) }}
                  onPointerMove={(e) => held && setHeld(spot(e))}
                  onPointerUp={() => { if (held && shots[i]?.at?.join() !== held.join()) onPlace(held[0], held[1]); setHeld(null) }}
                  onPointerCancel={() => setHeld(null)}
                />
              ) : null}
            </svg>
          </div>
        ) : null}
        <div className="line">
          <button type="button" className="btn main" disabled={!shots.length} onClick={() => { if (!runs && !has) setI(0); setRuns(!runs) }}>
            <Icon name={runs ? 'pause' : 'play'} size={18} />
            {runs ? 'Pause' : 'Play'}
          </button>
          <span className="grow wrap" aria-live={runs ? 'polite' : 'off'}>{shots[i]?.text}</span>
        </div>
        <ol ref={list} className="pick" aria-label={film ? 'Shots' : 'Stops'} style={{ listStyle: 'none', padding: 0 }}>
          {shots.map((x, n) => (
            <li key={n}>
              <button type="button" aria-pressed={n === i} onClick={() => { setRuns(false); setI(n); setPicks(picks + 1) }}>
                <span className="mute num" style={{ minWidth: film ? 60 : 44 }}>{x.t !== undefined ? x.t + ' s' : n + 1}</span>
                <span className="t">{x.name || <span className="mute">{unnamed(film)}</span>}</span>
              </button>
              {small && !runs && n === i ? chosen : null}
            </li>
          ))}
        </ol>
      </div>
      {small && shots.length ? null : chosen}
    </div>
  )
}
