'use client'
/** The plan of one level: come closer, move about, choose a room or a stand. Marks keep their size, and those that touch stand apart. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { IconButton } from '../controls/Button'
import type { Manifest, Room, Stand } from '../../shared/manifest'
import type { RecordRow } from '../../shared/types'
import { along, around1, labels, parts } from '../lib/label'
import { around, closer, held, markSize, metres, spread, viewOf, type View } from '../lib/planview'
import type { Trouble } from '../lib/troubles'
import { boxOf, outlineOf } from './RoomPlan'

const BROWN = 'var(--plan-work)', RED = 'var(--red)', BLUE = 'var(--accent)', INK = 'var(--ink)', GREY = 'var(--mute)', FLOOR = 'var(--paper)'
interface Props { m: Manifest; rooms: Room[]; show: 'all' | 'stands'; stand: Stand | undefined; room: Room | undefined; bad: Trouble[]; on: Map<string, RecordRow[]>; onStand: (s: Stand) => void; onRoom: (r: Room) => void }
export function PlanDrawing(p: Props) {
  return p.rooms.length ? <Drawn {...p} /> : <p>No room is on this level.</p>
}
function Drawn({ m, rooms, show, stand, room, bad, on, onStand, onRoom }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<[number, number]>([720, 600])
  const all = useMemo(() => viewOf(boxOf(rooms)), [rooms])
  const fit = useMemo(() => (room ? around(viewOf(boxOf([room]))) : all), [room, all])
  // what the hand has made of it counts until another room or level is chosen
  const [mine, setMine] = useState<{ of: View; view: View } | null>(null)
  const view = mine?.of === fit ? mine.view : fit
  const px = metres(view, size[0], size[1])
  const now = useRef({ view, all, fit, px })
  useEffect(() => { now.current = { view, all, fit, px } })
  const set = (v: View) => { now.current.view = v; setMine({ of: now.current.fit, view: v }) }
  const step = (by: number) => set(closer(view, all, by))
  const move = (x: number, y: number) => set(held({ ...view, x: view.x + x * view.w, y: view.y + y * view.h }, all))
  const dragged = useRef(false)

  useEffect(() => {
    const el = frame.current
    if (!el) return
    const see = new ResizeObserver(() => el.clientWidth && setSize([el.clientWidth, el.clientHeight]))
    see.observe(el)
    const point = (x: number, y: number): [number, number] => {
      const b = el.getBoundingClientRect(), { view: v } = now.current, k = metres(v, b.width, b.height)
      return [v.x + v.w / 2 + (x - b.left - b.width / 2) * k, v.y + v.h / 2 + (y - b.top - b.height / 2) * k]
    }
    const put = (v: View) => { now.current.view = v; setMine({ of: now.current.fit, view: v }) }
    const wheel = (e: WheelEvent) => {
      const { view: v, all: a } = now.current, next = closer(v, a, Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) / 240), point(e.clientX, e.clientY))
      // the whole plan is there already: the page moves on
      if (next === a && v === a) return
      e.preventDefault()
      put(next)
    }
    const drag = (dx: number, dy: number) => { const { view: v, all: a } = now.current, k = metres(v, el.clientWidth, el.clientHeight); put(held({ ...v, x: v.x - dx * k, y: v.y - dy * k }, a)) }
    let mouse: { x: number; y: number; far: number } | null = null
    const down = (e: PointerEvent) => { dragged.current = false; if (e.pointerType !== 'touch' && e.button === 0) mouse = { x: e.clientX, y: e.clientY, far: 0 } }
    const over = (e: PointerEvent) => {
      if (!mouse) return
      if (!e.buttons) { mouse = null; return }
      const dx = e.clientX - mouse.x, dy = e.clientY - mouse.y
      mouse = { x: e.clientX, y: e.clientY, far: mouse.far + Math.abs(dx) + Math.abs(dy) }
      if (mouse.far > 5) dragged.current = true
      if (dragged.current) drag(dx, dy)
    }
    const up = () => { mouse = null }
    // two fingers; one finger scrolls the page as everywhere
    let two: { x: number; y: number; d: number } | null = null
    const both = (t: TouchList) => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.max(10, Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)) })
    const touch = (e: TouchEvent) => { two = e.touches.length === 2 ? both(e.touches) : null; if (two) { e.preventDefault(); dragged.current = true } }
    const touched = (e: TouchEvent) => {
      if (!two || e.touches.length !== 2) return
      e.preventDefault()
      const n = both(e.touches), was = two
      two = n
      drag(n.x - was.x, n.y - was.y)
      put(closer(now.current.view, now.current.all, n.d / was.d, point(n.x, n.y)))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', over)
    window.addEventListener('pointerup', up)
    el.addEventListener('touchstart', touch, { passive: false })
    el.addEventListener('touchmove', touched, { passive: false })
    return () => {
      see.disconnect()
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', over)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('touchstart', touch)
      el.removeEventListener('touchmove', touched)
    }
  }, [])
  const keys = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const does: Record<string, () => void> = { '+': () => step(1.4), '=': () => step(1.4), '-': () => step(1 / 1.4), '0': () => set(all), ArrowLeft: () => move(-0.15, 0), ArrowRight: () => move(0.15, 0), ArrowUp: () => move(0, -0.15), ArrowDown: () => move(0, 0.15) }
    if (!does[e.key]) return
    e.preventDefault()
    does[e.key]()
  }
  // names are laid out anew only when they would become a good deal larger or smaller
  const letters = 1.25 ** Math.round(Math.log(px * 13.5) / Math.log(1.25))
  const ids = useMemo(() => new Set(rooms.map((r) => r.id)), [rooms])
  const stands = useMemo(() => m.stands.filter((s) => ids.has(s.room)), [m, ids])
  const [spot, half] = useMemo(() => {
    const all = stands.filter((s) => !s.wall).map((s) => ({ id: s.id, x: s.at[0], y: s.at[2] })), r = markSize(all, px)
    return [new Map(spread(all, px * (r * 2 + 2)).map((s) => [s.id, s])), r] as const
  }, [stands, px])
  const spaces = useMemo(() => parts(rooms), [rooms])
  // the marks as they lie when the letters have this size: a name goes beside them
  const names = useMemo(() => {
    const k = (letters / 13.5) * 1.12 /* they are laid out anew only now and then: a mark may be so much larger until then */, free = stands.filter((s) => !s.wall).map((s) => ({ id: s.id, x: s.at[0], y: s.at[2] })), r = markSize(free, k)
    return labels(spaces, letters, [
      ...spread(free, k * (r * 2 + 2)).map((s) => around1(s.x, s.y, k * (r + 1.5))),
      ...stands.flatMap((s) => (s.wall ? along(s.wall.from, s.wall.to, k * 4) : [])),
      ...m.doors.filter((d) => ids.has(d.between[0]) || ids.has(d.between[1])).map((d) => around1(d.at[0], d.at[1], k * 4.5)),
    ], [all.x, all.y, all.x + all.w, all.y + all.h])
  }, [spaces, letters, stands, m, ids, all])
  const red = new Set(bad.map((b) => b.stand))
  const colour = (t: Stand) => (red.has(t.id) ? RED : on.get(t.id)?.length ? BROWN : FLOOR)
  const said = (t: Stand) => `${t.name ?? t.id}: ${on.get(t.id)?.map((r) => r.title || r.id).join(', ') || 'empty'}`
  const key = show === 'all' ? [...new Map(names.filter((l) => l.number).map((l) => [l.number, l.name])).entries()] : []
  const walls = stands.some((s) => s.wall), free = stands.some((s) => !s.wall)
  const doors = show === 'all' ? m.doors.filter((d) => ids.has(d.between[0]) || ids.has(d.between[1])) : []
  const whole = view === all
  return (
    <div>
      <div className="planbox">
        {/* the same can be chosen in the two lists beside it, so the marks need no stops of their own */}
        <div ref={frame} className="planframe" style={{ aspectRatio: `${all.w} / ${all.h}` }} tabIndex={0} role="group" aria-label="The plan. Arrow keys move it, plus and minus come closer and go back, 0 shows all of it." onKeyDown={keys} onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); dragged.current = false } }}>
          <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="img" aria-label="The plan of this level. Rooms and stands can be chosen in the lists beside it.">
            {rooms.map((r) => (
              <path key={r.id} d={outlineOf(r)} fill={r === room ? 'var(--tint)' : FLOOR} stroke={r === room ? BLUE : GREY} strokeWidth={px * 1.8} opacity={room && r !== room ? 0.45 : 1} style={{ cursor: 'pointer' }} onClick={() => onRoom(r)}>
                <title>{r.name}</title>
              </path>
            ))}
            {doors.map((d, i) => <rect key={i} x={d.at[0] - px * 3.5} y={d.at[1] - px * 3.5} width={px * 7} height={px * 7} fill={GREY} pointerEvents="none" />)}
            {stands.map((t) => {
              if (t.wall) {
                const line = { x1: t.wall.from[0], y1: t.wall.from[1], x2: t.wall.to[0], y2: t.wall.to[1] }, c = colour(t)
                return (
                  <g key={t.id} style={{ cursor: 'pointer' }} onClick={() => onStand(t)}>
                    <title>{said(t)}</title>
                    <line {...line} stroke="transparent" strokeWidth={px * 22} />
                    {t === stand ? <line {...line} stroke={BLUE} strokeWidth={px * 12} /> : null}
                    <line {...line} stroke={c === FLOOR ? 'var(--edge)' : c} strokeWidth={px * 6} />
                  </g>
                )
              }
              const at = spot.get(t.id) ?? { x: t.at[0], y: t.at[2] }, off = Math.hypot(at.x - t.at[0], at.y - t.at[2]) > px * 5
              return (
                <g key={t.id} style={{ cursor: 'pointer' }} opacity={room && t.room !== room.id ? 0.35 : 1} onClick={() => onStand(t)}>
                  <title>{said(t)}</title>
                  {off ? <line x1={t.at[0]} y1={t.at[2]} x2={at.x} y2={at.y} stroke={INK} strokeWidth={px} /> : null}
                  <circle cx={at.x} cy={at.y} r={px * (half + 2)} fill="transparent" />
                  {t === stand ? <circle cx={at.x} cy={at.y} r={px * (half + 4.5)} fill={FLOOR} stroke={BLUE} strokeWidth={px * 3} /> : null}
                  <circle cx={at.x} cy={at.y} r={px * half} fill={colour(t)} stroke={INK} strokeWidth={px * 1.3} />
                </g>
              )
            })}
            {show === 'all' ? names.map((l) => (l.to ? <line key={l.id} x1={l.x} y1={l.y} x2={l.to[0]} y2={l.to[1]} stroke={INK} strokeWidth={px} pointerEvents="none" /> : null)) : null}
            {show === 'all'
              ? names.map((l) => (
                  <text key={l.id} transform={l.upright ? `rotate(-90 ${l.x} ${l.y})` : undefined} fontSize={l.size} textAnchor="middle" dominantBaseline="central" fill={INK} stroke={FLOOR} strokeWidth={px * 4} paintOrder="stroke" pointerEvents="none">
                    {l.lines.map((w, i) => (
                      <tspan key={i} x={l.x} y={l.y + (i - (l.lines.length - 1) / 2) * l.size * 1.2}>
                        {w}
                      </tspan>
                    ))}
                  </text>
                ))
              : null}
          </svg>
        </div>
        <div className="planbuttons">
          <IconButton icon="plus" label="Closer" onClick={() => step(1.6)} disabled={closer(view, all, 1.6).w >= view.w * 0.999} />
          <IconButton icon="minus" label="Further away" onClick={() => step(1 / 1.6)} disabled={whole} />
          {room ? <IconButton icon="look" label="Fit this room" onClick={() => setMine(null)} disabled={view === fit} /> : null}
          <IconButton icon="expand" label="Whole plan" onClick={() => set(all)} disabled={whole} />
        </div>
      </div>
      <ul className="planwords">
        {free ? <><li><i style={{ background: BROWN }} />A stand with a work on it</li><li><i />An empty stand</li></> : null}
        {walls ? <><li><i className="bar" style={{ background: BROWN }} />A wall with works on it</li><li><i className="bar" style={{ background: 'var(--edge)' }} />An empty wall</li></> : null}
        {doors.length ? <li><i className="way" />A door</li> : null}
        {red.size ? <li><i style={{ background: RED }} />To look at, see the list below</li> : null}
        {stand ? <li><i className="chosen" />The chosen one</li> : null}
      </ul>
      {key.length ? <p className="mute small" style={{ marginTop: 8 }}>{key.map(([n, name]) => `${n} ${name}`).join(', ')}</p> : null}
    </div>
  )
}
