'use client'
/** Where a thing stands, on the plan of its room: press where it should stand, or draw it there. The others of its kind stand there too, so that one sees which it is. */
import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import type { Manifest } from '../../shared/manifest'
import type { Json, Records } from '../../shared/types'
import { path } from '../lib/api'
import { drawn, moved, pointOf, roomAt, stands, steps, type Point } from '../lib/planpoint'
import { useGet } from '../lib/useGet'
import { at, num } from '../lib/value'
import { boxOf, outlineOf } from '../screens/RoomPlan'

export function OnPlanPoint({ museum, m, type, id, field, room, value, label, readOnly, onValue }: { museum: string; m: Manifest; type: string; id: string; field: string; /** The room the record names. */ room: string | null; value: Point; label: string; readOnly?: boolean; onValue: (v: Json) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const finger = useRef(false)
  /** What the hand holds, and whether the press that ends now was already used: a click follows it. */
  const held = useRef<{ mark: boolean; from: Point } | null>(null), taken = useRef(false)
  const [hand, setHand] = useState<Point | null>(null)
  const its = m.rooms.find((r) => r.id === room), others = useGet<Records>(its ? path(['museums', museum, 'records'], { type, room: its.id, limit: 500 }) : null).data?.items ?? []
  // its numbers are not on this plan: then a plan would only mislead
  if (!its || roomAt(m.rooms, its.level, value) === undefined) return null
  const now = hand ?? value, box = boxOf([its, ...m.rooms.filter((r) => r.level === its.level && r !== its && roomAt([r], r.level, value))], 1), [x0, z0, x1, z1] = box, s = Math.max(x1 - x0, z1 - z0) / 100
  const here = roomAt([its], its.level, now) ? its : roomAt(m.rooms, its.level, now)
  const under = (e: { clientX: number; clientY: number }): Point | null => {
    const k = svg.current?.getScreenCTM()?.inverse()
    if (!k) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(k)
    return moved(value, Math.min(x1, Math.max(x0, p.x)), Math.min(z1, Math.max(z0, p.y)))
  }
  // a finger that scrolls the page may begin on the plan: it draws only the mark itself, and elsewhere a tap counts
  const down = (e: PointerEvent<SVGSVGElement>) => {
    const mark = (e.target as Element).matches('.mark'), p = under(e)
    finger.current = e.pointerType === 'touch'; held.current = null; taken.current = false
    if (readOnly || e.button || !e.isPrimary || !p || (finger.current && !mark)) return
    e.preventDefault(); e.currentTarget.focus({ preventScroll: true }); e.currentTarget.setPointerCapture(e.pointerId); held.current = { mark, from: p }
    if (!mark) setHand(p)
  }
  /** The least that counts as drawn: four pixels. */
  const least = () => 4 / (svg.current?.getScreenCTM()?.a || 1)
  const over = (e: PointerEvent) => { const h = held.current, p = h && under(e); if (h && p) setHand(h.mark ? (drawn(value, h.from, p, least()) ?? hand) : p) }
  // outside every room nothing can stand: it goes back to where it was
  const put = (p: Point) => { const to = stands(m.rooms, its.level, p); if (to) onValue(to) }
  const up = () => { const h = held.current; if (h) taken.current = true; held.current = null; if (hand) put(hand); setHand(null) }
  const tap = (e: MouseEvent) => { const was = taken.current; taken.current = false; if (readOnly || was || !finger.current || (e.target as Element).matches('.mark')) return; const p = under(e); if (p) put(p) }
  const key = (e: KeyboardEvent) => { const p = readOnly ? null : steps(e.key, e.shiftKey, value); if (!p) return; e.preventDefault(); e.stopPropagation(); put(p) }
  return (
    <div className="onplan">
      <svg
        ref={svg} viewBox={`${x0} ${z0} ${x1 - x0} ${z1 - z0}`} role="application" tabIndex={0} aria-label={`${label}, on the plan of ${its.name}. ${readOnly ? '' : 'The arrow keys move it by ten centimetres, with Shift by a metre.'}`}
        data-moves={readOnly ? undefined : true} onPointerDown={down} onPointerMove={over} onPointerUp={up} onPointerCancel={() => { held.current = null; setHand(null) }} onClick={tap} onKeyDown={key}
      >
        {m.rooms.filter((r) => r.level === its.level).map((r) => <path key={r.id} d={outlineOf(r)} fill={r === its ? 'var(--paper)' : 'var(--well)'} stroke="var(--mute)" strokeWidth={s * 0.4} />)}
        {others.map((r) => { const p = r.id === id ? null : pointOf(at(r.item, field)); return p ? <circle key={r.id} cx={p[0]} cy={p[2]} r={s * 1.3} fill="var(--plan-work)" opacity={0.55}><title>{r.title || r.id}</title></circle> : null })}
        {/* round the mark, so that a finger finds it */}
        <circle className="mark" cx={now[0]} cy={now[2]} r={s * 6.6} fill="transparent" />
        <circle className="mark" cx={now[0]} cy={now[2]} r={s * 3.4} fill="var(--accent)" stroke="var(--paper)" strokeWidth={s * 0.9} />
      </svg>
      <p className="mute small" role="status">{num(now[0])} m across, {num(now[2])} m along{here ? `, in ${here.name}` : '. No room is here, so it goes back'}.{here && here !== its ? ` Choose ${here.name} as its room too.` : ''}{readOnly ? '' : ' Press where it should stand, or draw it there.'}</p>
    </div>
  )
}
