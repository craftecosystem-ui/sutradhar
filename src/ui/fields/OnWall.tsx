'use client'
/** The wall as somebody in front of it sees it, with the works that hang there: a number of metres means something beside it. A work can be drawn along the wall here, or its number typed. */
import { useRef, useState, type PointerEvent } from 'react'
import { smallPictureOf, type ContentType, type Manifest, type Stand } from '../../shared/manifest'
import type { Records } from '../../shared/types'
import { path } from '../lib/api'
import { safeUrl } from '../lib/safeUrl'
import { useGet } from '../lib/useGet'
import { at, num } from '../lib/value'
import { onTheWall, turnedRound, type Hung } from '../lib/wall'

export function OnWall({ museum, m, t, wall, record, exhibition, readOnly, onValue }: { museum: string; m: Manifest; t: ContentType; wall: Stand; record: unknown; exhibition?: string | null; readOnly?: boolean; onValue: (v: number) => void }) {
  const w = wall.wall!
  const svg = useRef<SVGSVGElement>(null)
  const [pull, setPull] = useState<number | null>(null)
  const long = w.max - w.min, flip = turnedRound(wall)
  const x = (v: number) => (flip ? w.max - v : v - w.min)
  const mine = onTheWall(t, record)
  const now = pull ?? mine?.at
  const tall = Math.min(w.height, Math.max(3, (mine?.middle ?? 1.6) + (mine?.high ?? 1) / 2 + 0.4))
  const px = long / 400
  const kinds = m.types.filter((k) => k.standPath && k.many && wall.fits.includes(k.id))
  const move = (e: PointerEvent, end: boolean) => {
    const box = svg.current?.getScreenCTM()
    if (!box || readOnly) return
    const v = (e.clientX - box.e) / box.a
    const to = Math.round(Math.min(w.max, Math.max(w.min, flip ? w.max - v : w.min + v)) * 20) / 20
    if (end) {
      setPull(null)
      if (to !== mine?.at) onValue(to)
    } else setPull(to)
  }
  const out = now !== undefined && (now < w.min || now > w.max)
  return (
    <div className="onwall">
      <svg
        ref={svg} viewBox={`${-px * 4} ${-px * 4} ${long + px * 8} ${tall + px * 12}`} role="img" aria-label={`${wall.name ?? 'The wall'}, seen from the front`} data-moves={!readOnly || undefined}
        onPointerDown={(e) => { if (readOnly || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); move(e, false) }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e, false)}
        onPointerUp={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e, true)}
        onPointerCancel={() => setPull(null)}
      >
        <rect x={0} y={0} width={long} height={tall} fill="var(--well)" />
        <line x1={0} x2={long} y1={tall} y2={tall} stroke="var(--edge)" strokeWidth={px * 2} />
        {kinds.map((k) => <Others key={k.id} museum={museum} m={m} t={k} wall={wall} not={k.id === t.id ? String(at(record, 'id') ?? '') : ''} exhibition={exhibition} x={x} tall={tall} px={px} />)}
        {mine && now !== undefined ? <Piece m={m} h={{ ...mine, at: now }} x={x} tall={tall} px={px} chosen /> : null}
      </svg>
      <span className={'s' + (out ? ' bad' : '')} role="status">
        {now === undefined ? 'Not on the wall yet: press where it shall hang.' : out ? `Beyond the end of the wall: it goes from ${num(w.min)} to ${num(w.max)}.` : `Its middle is ${num(Math.round(x(now) * 100) / 100)} m from the left end, of ${num(Math.round(long * 100) / 100)} m.`}
      </span>
    </div>
  )
}
function Others({ museum, m, t, wall, not, exhibition, ...how }: { museum: string; m: Manifest; t: ContentType; wall: Stand; not: string; exhibition?: string | null; x: (v: number) => number; tall: number; px: number }) {
  const rows = useGet<Records>(path(['museums', museum, 'records'], { type: t.id, room: wall.room, exhibition, limit: 200 })).data?.items ?? []
  return rows.filter((r) => r.stand === wall.id && r.id !== not).map((r) => { const h = onTheWall(t, r.item); return h ? <Piece key={r.id} m={m} h={h} {...how} /> : null })
}
function Piece({ m, h, x, tall, px, chosen }: { m: Manifest; h: Hung; x: (v: number) => number; tall: number; px: number; chosen?: boolean }) {
  const src = safeUrl(h.picture ? smallPictureOf(m, h.picture) : null, 'image', m.address)
  const box = { x: x(h.at) - h.wide / 2, y: tall - h.middle - h.high / 2, width: h.wide, height: h.high }
  return (
    <g opacity={chosen ? 1 : 0.55}>
      <rect {...box} fill="var(--paper)" stroke={chosen ? 'var(--accent)' : 'var(--edge)'} strokeWidth={px * (chosen ? 3 : 1)} />
      {src ? <image href={src} {...box} preserveAspectRatio="xMidYMid meet" /> : null}
    </g>
  )
}
