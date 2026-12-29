'use client'
/**
 * Walk and review. A museum that knows how sends its picture and the visitor's place from its frame (lib/walk.ts); with the
 * others one points on the plan of the room and adds a photograph oneself. What is handed over is the same.
 */
import { FileButton } from '../controls/FileDrop'
import { Tip } from '../controls/Tip'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import type { Manifest, Room } from '../../shared/manifest'
import type { Point, PointState, Walk } from '../../shared/types'
import { LongField, SelectField, TextField, Tick } from '../controls/Field'
import { Empty, Loaded, Refused, Wait } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { pageOf } from '../lib/base'
import { canListen, listen } from '../lib/listen'
import { useDoor } from '../lib/door'
import { useMe } from '../lib/me'
import { useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { photo } from '../lib/photo'
import { bodyOf, keepPins, KINDS, readPins, type Pin } from '../lib/points'
import { usePreview } from '../lib/preview'
import { walkUrl, type Seen } from '../lib/walk'
import { madeHere } from '../lib/shape'
import { refresh, useGet } from '../lib/useGet'
import { Remarks } from './Remarks'
import { useLarge } from '../lib/useLarge'
import { usePages } from '../lib/usePages'
import { Pill } from '../controls/Select'
import { useList } from '../lib/useList'
import { Order, TIME, Usual } from '../shell/Order'
import { when } from '../lib/when'
import { Title } from '../shell/Title'
import { boxOf, outlineOf } from './RoomPlan'
import { WalkFrame, type WalkHandle } from './WalkFrame'

const COLOUR: Record<string, string> = { wrong: 'var(--red)', right: 'var(--green)', unsure: 'var(--amber)' }
const STATE: Record<PointState, string> = { open: 'Open', working: 'Somebody works on it', proposed: 'A proposal waits', done: 'Done', left: 'Left as it is' }
const isClient = () => () => undefined

/** In rows of the same length, so that no mark stands alone: how many go into one when there is room for `most`. */
const even = (n: number, most: number) => Math.ceil(n / Math.ceil(n / most))
export function Review() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  // what is not handed over lies in this browser, so it is drawn only there
  const here = useSyncExternalStore(isClient, () => true, () => false)
  return (
    <Loaded got={got} what="Reading the museum">
      {(m) =>
        !m.rooms.length ? (
          <>
            <Title>Walk and review</Title>
            <Empty title="This museum has no rooms yet" />
          </>
        ) : here ? (
          <Inside key={museum} museum={museum} m={m} />
        ) : null
      }
    </Loaded>
  )
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const me = useMe()
  const toast = useToast()
  const url = useSearchParams()
  const router = useRouter()
  const [turn, setTurn] = useState(0)
  const walks = useGet<{ items: Walk[] }>(path(['museums', museum, 'walks']))
  const [pins, setPins] = useState<Pin[]>(() => readPins(localStorage, me.person.id, museum))
  const [sel, setSel] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const asked = url.get('point')
  const old = useGet<Point>(asked ? path(['museums', museum, 'points', asked]) : null)
  const room = m.rooms.find((r) => r.id === (url.get('room') ?? old.data?.room)) ?? m.rooms[0]
  const sent = usePages<Point>(path(['museums', museum, 'points'], { room: room.id }), turn)
  // only the list below is narrowed: the plan and the verdict on the room go by every point
  const by = useList('points.' + museum, 'state', 'points'), { state = '', sort = '', down = '' } = by.said
  const some = usePages<Point>(by.other ? path(['museums', museum, 'points'], { room: room.id, state, sort, down }) : null, turn), below = by.other ? some : sent
  const given = (sent.data ?? []).filter((p) => p.room === room.id)
  // a point may name no room, or one that is gone: it stands in every room, for it has no other place
  const homeless = (p: Point) => !m.rooms.some((r) => r.id === p.room)
  const open = usePages<Point>(path(['museums', museum, 'points'], { state: 'open', limit: 200 }), turn)
  const loose = [...(open.data ?? []).filter(homeless), ...(old.data && homeless(old.data) && !open.data?.some((p) => p.id === asked) ? [old.data] : [])]
  const mine = pins.filter((p) => p.room === room.id)
  const pin = mine.find((p) => p.key === sel) ?? mine.at(-1)
  const last = (id: string) => walks.data?.items.filter((w) => w.room === id).sort((a, b) => b.at.localeCompare(a.at))[0]
  const walked = m.rooms.filter((r) => last(r.id)).length
  const door = useDoor()
  const walk = useRef<WalkHandle>(null)
  const [walks3d, setWalks] = useState(false)
  const { ref: big, large, setLarge, small } = useLarge<HTMLDivElement>()
  // beside a large museum; on a narrow page it is folded away until a point is made
  const [list, setList] = useState(true)
  const [met, setMet] = useState(false)
  const [drafts, setDrafts] = useState(true)
  // a new one for each walk; without one the museum is not ready to be walked from here
  const token = usePreview(museum, null, walks3d)
  const to = walkUrl(m, room.id, door.museum, window.location.origin, drafts ? token : null)

  const hold = (next: Pin[]) => {
    setPins(next)
    if (!keepPins(localStorage, me.person.id, museum, next)) toast({ text: 'This browser has no room left for the photographs. Hand the points over before you close the page.', bad: true })
  }
  const put = (o: Partial<Pin>) => pin && hold(pins.map((p) => (p.key === pin.key ? { ...p, ...o } : p)))
  const add = (at: [number, number]) => {
    const p: Pin = { key: crypto.randomUUID(), room: room.id, at, verdict: 'Wrong', kind: KINDS[0], words: '', mends: 'agent', picture: null }
    hold([...pins, p])
    setSel(p.key)
  }
  const go = (r: Room) => {
    setSel(null)
    router.replace('?room=' + encodeURIComponent(r.id), { scroll: false })
  }
  const seen = (s: Seen) => {
    const r = m.rooms.find((x) => x.id === s.room) ?? room
    const p: Pin = { key: crypto.randomUUID(), room: r.id, at: [s.place[0], s.place[2]], verdict: 'Wrong', kind: KINDS[0], words: '', mends: 'agent', picture: s.picture, seen: s }
    if (r !== room) go(r)
    hold([...pins, p])
    setSel(p.key)
    setList(true)
    toast('A point from your walk.')
  }
  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    try {
      await f()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  const say = (verdict: Walk['verdict']) => run(async () => {
    await api(path(['museums', museum, 'walks']), { method: 'POST', body: { room: room.id, verdict } })
    refresh(path(['museums', museum, 'walks']))
    refresh('/museums')
    if (verdict === 'right') toast(`${room.name} is right.`)
    else go(m.rooms[(m.rooms.indexOf(room) + 1) % m.rooms.length])
  })
  const hand = () => pin && run(async () => {
    if (!pin.words.trim()) throw new Error('Say in your words what it is about.')
    const p = await api<Point>(path(['museums', museum, 'points']), { method: 'POST', body: bodyOf(pin, room.floor) })
    hold(pins.filter((p) => p.key !== pin.key))
    setSel(null)
    setTurn((n) => n + 1)
    if (pin.mends !== 'agent') return toast('Handed over.')
    // the point is safe by now; the agent's job is a second step that may fail by itself
    await api(path(['museums', museum, 'jobs']), { method: 'POST', body: { request: `${pin.kind} in ${room.name}: ${pin.words.trim()}`, where: { room: room.id }, points: [p.id] } }).catch((e: unknown) => {
      throw new Error('The point is kept, but no agent was asked: ' + words(e))
    })
    setTurn((n) => n + 1)
    toast('Handed over. An agent takes it as soon as one is connected.')
  })
  const faults = mine.some((p) => p.verdict === 'Wrong') || given.some((p) => p.verdict === 'wrong' && p.state !== 'done' && p.state !== 'left')
  return (
    <>
      <Title
        right={
          <>
            <div role="status" className="mute">
              {walks.data ? `${walked} of ${m.rooms.length} rooms walked` : ''}
            </div>
            <button type="button" className="btn" disabled={busy} onClick={() => void say('right')}>
              This room is right
            </button>
            <button type="button" className="btn main" disabled={busy} onClick={() => (faults ? void say('points') : go(m.rooms[(m.rooms.indexOf(room) + 1) % m.rooms.length]))}>
              Next room
            </button>
          </>
        }
      >
        {room.name}
      </Title>
      <div role="group" aria-label="Rooms walked" className="walked" style={{ '--few': even(m.rooms.length, 13), '--more': even(m.rooms.length, 26) } as CSSProperties}>
        {m.rooms.map((r) => {
          const w = last(r.id)
          return (
            <Tip key={r.id} text={r.name}><button type="button" aria-pressed={r === room} aria-label={`${r.name}, ${w ? (w.verdict === 'right' ? 'right' : 'has faults') : 'not walked yet'}`} onClick={() => go(r)}>
              <span className={w ? (w.verdict === 'right' ? 'right-room' : 'faults') : ''} />
            </button></Tip>
          )
        })}
      </div>
      {walks.error ? <Refused error={walks.error} again={walks.again} /> : null}
      <div ref={big} className={large ? `cols large${list ? '' : ' alone'}` : 'cols'}>
        <div className="main stack">
          {walks3d && token === undefined ? (
            <Wait what="Opening the museum" />
          ) : walks3d && to && to !== 'elsewhere' ? (
            <WalkFrame key={museum} m={m} url={to} name={m.name} handle={walk} onEscape={small} onMet={setMet} onSeen={seen} onEmpty={() => toast('The museum is still loading. Press again in a moment.')} />
          ) : (
            <Spot m={m} room={room} pins={mine} given={given} sel={pin?.key} onAdd={add} onPick={setSel} />
          )}
          <div className="line">
            {walks3d ? (
              <>
                <button type="button" className="btn" disabled={!met} onClick={() => walk.current?.point()}>
                  Point at this
                </button>
                <button type="button" className="btn" onClick={() => { small(); setWalks(false) }}>
                  Back to the plan
                </button>
                <button type="button" className="btn" aria-pressed={large} onClick={() => { setList(window.innerWidth > 1100 && !!pin); setLarge(!large) }}>
                  {large ? 'Small again' : 'Large'}
                </button>
                {large ? <button type="button" className="btn" aria-expanded={list} onClick={() => setList(!list)}>{list ? 'Hide the points' : 'Show the points'}</button> : null}
                {token ? <Tick label="With the drafts in it" checked={drafts} onFlip={setDrafts} /> : null}
              </>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => add(middleOf(room))}>
                  Point at the middle
                </button>
                {token && to && to !== 'elsewhere' ? (
                  <button type="button" className="btn" onClick={() => setWalks(true)}>
                    Walk in the museum
                  </button>
                ) : null}
              </>
            )}
          </div>
          {walks3d ? null : (
            <p className="mute small">
              Click the plan where you mean, and add a photograph yourself.{' '}
              {token === null && !madeHere(m) ? 'Walking in the museum, and seeing drafts in its rooms, wait for this museum’s next release.' : !token || !to ? null : to === 'elsewhere' ? (
                <>
                  This museum cannot be walked from another museum’s site.
                  {door.address ? (
                    <>
                      {' '}
                      <a className="btn small" href={door.address + pageOf(href(museum, 'review')) + '?room=' + encodeURIComponent(room.id)}>Open this page at Sutradhar’s own address</a>
                    </>
                  ) : null}
                </>
              ) : 'Or walk in the museum: then the place and the picture come from there.'}
            </p>
          )}
        </div>
        <section aria-label="What you pointed at" className="side stack">
          {mine.length > 1 ? (
            <div role="group" aria-label="Points" className="seg">
              {mine.map((p, i) => (
                <button key={p.key} type="button" className="btn" aria-pressed={p === pin} onClick={() => setSel(p.key)}>
                  Point {i + 1}
                </button>
              ))}
            </div>
          ) : null}
          {pin ? <One key={pin.key} pin={pin} busy={busy} put={put} onHand={() => void hand()} onDrop={() => { hold(pins.filter((p) => p.key !== pin.key)); setSel(null) }} /> : given.some((p) => p.state !== 'done' && p.state !== 'left') ? null : <p>{given.length ? 'Nothing is open in this room.' : 'Nothing is pointed at in this room yet.'}</p>}
        </section>
      </div>
      <section aria-labelledby="gi" className="stack">
        <h2 id="gi">Handed over in this room</h2>
        {given.length > 1 || by.other ? (
          <div className="filters">
            <Pill label="State" value={state} empty="Any state" options={Object.entries(STATE).map(([value, label]) => ({ value, label }))} onPick={(v) => by.put({ state: v })} />
            <Order ways={[{ key: 'made', name: 'Handed over', ...TIME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'kind', name: 'What it is about' }, { key: 'state', name: 'State' }]} begin="made.down" list={by} />
            <Usual list={by} />
          </div>
        ) : null}
        {below.error ? <Refused error={below.error} again={below.again} /> : null}
        {(below.data ?? []).filter((p) => p.room === room.id).map((p) => (
          <Given key={p.id} museum={museum} p={p} open={p.id === asked} onChanged={() => setTurn((n) => n + 1)} />
        ))}
        {below.data && !below.data.length ? <p className="mute">Nothing.</p> : null}
        {below.next ? (
          <button type="button" className="btn" disabled={below.busy} onClick={below.more}>
            Show more
          </button>
        ) : null}
        {loose.length ? (
          <>
            <h2>Without a room</h2>
            {loose.map((p) => <Given key={p.id} museum={museum} p={p} open={p.id === asked} onChanged={() => { setTurn((n) => n + 1); if (p.id === asked) old.again() }} />)}
          </>
        ) : null}
      </section>
    </>
  )
}
export function middleOf(r: Room): [number, number] {
  const [x0, z0, x1, z1] = boxOf([r], 0)
  return [(x0 + x1) / 2, (z0 + z1) / 2]
}
const xz = (place: unknown): [number, number] | null => (Array.isArray(place) && place.length === 3 && place.every((n) => typeof n === 'number') ? [place[0] as number, place[2] as number] : null)

function Spot({ m, room, pins, given, sel, onAdd, onPick }: { m: Manifest; room: Room; pins: Pin[]; given: Point[]; sel: string | undefined; onAdd: (at: [number, number]) => void; onPick: (key: string) => void }) {
  const ref = useRef<SVGSVGElement>(null)
  const [x0, z0, x1, z1] = boxOf([room])
  const s = Math.max(x1 - x0, z1 - z0) / 60
  return (
    <div className="spot">
      <svg
        ref={ref}
        viewBox={`${x0} ${z0} ${x1 - x0} ${z1 - z0}`}
        role="img"
        aria-label={`${room.name} from above, with ${pins.length + given.filter((p) => p.state !== 'done' && p.state !== 'left').length} points`}
        style={{ display: 'block', width: '100%', maxHeight: '60dvh', color: 'var(--ink)' }}
        onClick={(e) => {
          const t = ref.current?.getScreenCTM()
          if (!t) return
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(t.inverse())
          const near = pins.find((q) => Math.hypot(q.at[0] - p.x, q.at[1] - p.y) < s * 2)
          if (near) onPick(near.key)
          else onAdd([Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])
        }}
      >
        <path d={outlineOf(room)} fill="var(--paper)" stroke="var(--edge)" strokeWidth={s * 0.4} />
        {m.stands.filter((t) => t.room === room.id).map((t) => (
          <rect key={t.id} x={t.at[0] - s * 0.8} y={t.at[2] - s * 0.8} width={s * 1.6} height={s * 1.6} fill="var(--edge)">
            <title>{t.name ?? t.id}</title>
          </rect>
        ))}
        {given.filter((p) => p.state !== 'done' && p.state !== 'left').map((p) => {
          const at = xz(p.place)
          return at ? <circle key={p.id} cx={at[0]} cy={at[1]} r={s} fill={COLOUR[p.verdict] ?? 'var(--mute)'} stroke="var(--paper)" strokeWidth={s * 0.2} /> : null
        })}
        {pins.map((p, i) => (
          <g key={p.key}>
            <circle cx={p.at[0]} cy={p.at[1]} r={s * 1.7} fill={COLOUR[p.verdict.toLowerCase()]} stroke={p.key === sel ? 'var(--accent)' : 'var(--paper)'} strokeWidth={s * (p.key === sel ? 0.6 : 0.3)} />
            <text x={p.at[0]} y={p.at[1]} fill="var(--paper)" fontSize={s * 2} fontWeight={600} textAnchor="middle" dominantBaseline="central">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
function One({ pin, busy, put, onHand, onDrop }: { pin: Pin; busy: boolean; put: (o: Partial<Pin>) => void; onHand: () => void; onDrop: () => void }) {
  const toast = useToast()
  const [hears, setHears] = useState(false)
  const stop = useRef<(() => void) | null>(null)
  const now = useRef(pin.words)
  useEffect(() => {
    now.current = pin.words
  })
  useEffect(() => () => stop.current?.(), [])
  const other = pin.mends !== '' && pin.mends !== 'agent' && pin.mends !== 'me'
  const [person, setPerson] = useState(other)
  const speak = () => {
    if (hears) return stop.current?.()
    setHears(true)
    stop.current = listen(
      (s) => put({ words: [now.current, s].filter(Boolean).join(' ') }),
      (wrong) => {
        setHears(false)
        stop.current = null
        if (wrong) toast({ text: wrong, bad: true })
      },
    )
  }
  return (
    <>
      <div role="group" aria-label="Your verdict" className="seg">
        {(['Wrong', 'Right', 'Unsure'] as const).map((v) => {
          const c = COLOUR[v.toLowerCase()]
          return (
            <button key={v} type="button" className="btn" aria-pressed={pin.verdict === v} style={pin.verdict === v ? { background: c, borderColor: c, color: 'var(--paper)' } : { borderColor: c, color: c }} onClick={() => put({ verdict: v })}>
              {v}
            </button>
          )
        })}
      </div>
      <SelectField label="What is it about" value={pin.kind} options={KINDS.map((k) => ({ value: k, label: k }))} onPick={(kind) => put({ kind })} />
      <LongField label="In your words" value={pin.words} maxLength={4000} onText={(w) => put({ words: w })} />
      {canListen() ? (
        <div className="stack tight" style={{ alignItems: 'flex-start' }}>
          <button type="button" className="btn" aria-pressed={hears} onClick={speak}>
            {hears ? 'Stop listening' : 'Say it instead'}
          </button>
          <div className="mute small">The browser turns it into words. Chrome sends the sound to Google for that.</div>
        </div>
      ) : null}
      <SelectField
        label="Who mends it"
        value={person ? 'person' : pin.mends || 'nobody'}
        options={[{ value: 'agent', label: 'An agent proposes, I decide' }, { value: 'me', label: 'I do it myself' }, { value: 'person', label: 'Another person' }, { value: 'nobody', label: 'Nobody yet' }]}
        onPick={(v) => {
          setPerson(v === 'person')
          put({ mends: v === 'nobody' || v === 'person' ? '' : v })
        }}
      />
      {person ? <TextField label="Their address" inputMode="email" autoComplete="off" value={other ? pin.mends : ''} maxLength={200} onText={(v) => put({ mends: v.trim() })} /> : null}
      <div className="stack tight">
        {pin.picture ? <div className="pic" role="img" aria-label="The photograph of this point" style={{ aspectRatio: '16 / 9', backgroundImage: `url("${pin.picture}")` }} /> : null}
        <div className="line">
          <FileButton icon="picture" accept="image/*" onFiles={([f]) => void photo(f).then((picture) => put({ picture }), (x: unknown) => toast({ text: words(x), bad: true }))}>
            {pin.picture ? 'Another photograph' : 'Add a photograph'}
          </FileButton>
          {pin.picture ? (
            <button type="button" className="btn" onClick={() => put({ picture: null })}>
              Without it
            </button>
          ) : null}
        </div>
      </div>
      <div className="line">
        <button type="button" className="btn main" disabled={busy} onClick={onHand}>
          {busy ? 'One moment' : 'Hand over'}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={onDrop}>
          Remove point
        </button>
      </div>
      <div role="status" className="mute small">
        Until it is handed over, this point is only in this browser. The place and your photograph are kept with it.
      </div>
    </>
  )
}
/** A point that was handed over: what became of it. */
function Given({ museum, p, open, onChanged }: { museum: string; p: Point; open: boolean; onChanged: () => void }) {
  const toast = useToast()
  const [shown, setShown] = useState(open)
  const box = useRef<HTMLDetailsElement>(null)
  // somebody was sent to this one
  useEffect(() => { if (open) box.current?.scrollIntoView({ block: 'center' }) }, [open])
  const full = useGet<Point>(shown && p.hasPicture ? path(['museums', museum, 'points', p.id]) : null)
  const pic = full.data?.picture && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(full.data.picture) ? full.data.picture : null
  const set = (state: PointState) =>
    api(path(['museums', museum, 'points', p.id]), { method: 'PATCH', body: { state } }).then(
      () => {
        refresh('/museums')
        onChanged()
      },
      (e: unknown) => toast({ text: words(e), bad: true }),
    )
  return (
    <details ref={box} className="entry" open={shown} onToggle={(e) => setShown(e.currentTarget.open)}>
      <summary>
        <span style={{ color: COLOUR[p.verdict] }}>{p.verdict ? p.verdict[0].toUpperCase() + p.verdict.slice(1) : 'Point'}</span>
        <span className="grow wrap">{p.words || p.kind}</span>
        <span className="mute small">{STATE[p.state]}</span>
      </summary>
      <div className="stack">
        <p className="mute">
          {p.kind}. {p.agent ? `${p.agent}, for ${p.by}` : p.by}, {when(p.at)}. {p.mends === 'agent' ? 'An agent proposes.' : p.mends === 'me' ? 'Whoever wrote it mends it.' : p.mends ? `${p.mends} mends it.` : 'Nobody mends it yet.'}
        </p>
        {pic ? <div className="pic" role="img" aria-label="The photograph of this point" style={{ aspectRatio: '16 / 9', maxWidth: 640, backgroundImage: `url("${pic}")` }} /> : null}
        <div className="line">
          {p.state !== 'done' ? (
            <button type="button" className="btn" onClick={() => void set('done')}>
              It is mended
            </button>
          ) : null}
          {p.state !== 'left' ? (
            <button type="button" className="btn" onClick={() => void set('left')}>
              Leave it as it is
            </button>
          ) : null}
          {p.state !== 'open' ? (
            <button type="button" className="btn" onClick={() => void set('open')}>
              Open it again
            </button>
          ) : null}
          {p.job ? (
            <Link className="btn" href={`${href(museum, 'agents')}?job=${encodeURIComponent(p.job)}`}>
              The agent’s work
            </Link>
          ) : null}
        </div>
        {shown ? <Remarks museum={museum} on={{ kind: 'point', id: p.id }} /> : null}
      </div>
    </details>
  )
}
