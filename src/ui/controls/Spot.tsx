'use client'
/** One place in a picture, from the left and from the top, each 0 to 1: pressed in the picture, or moved along two lines with the keyboard. */
import { Slider } from './Slider'

export type Spot = [number, number]
export const spotOf = (v: unknown): Spot | null => (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && x >= 0 && x <= 1) ? (v as Spot) : null)
const near = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 100) / 100, percent = (v: number) => `${Math.round(v)} %`
/** The pointer's way; the two lines below are the way without one, so this stays out of the order of Tab. */
export function SpotPicture({ src, label, value, onSpot }: { src: string; label: string; value: Spot | null; onSpot?: (s: Spot) => void }) {
  return (
    <div className="spotpic">
      <span onPointerDown={onSpot ? (e) => { const b = e.currentTarget.getBoundingClientRect(); if (b.width && b.height) onSpot([near((e.clientX - b.left) / b.width), near((e.clientY - b.top) / b.height)]) } : undefined} data-on={onSpot ? '' : undefined}>
        <img src={src} alt={label} draggable={false} />
        {value ? <i aria-hidden="true" style={{ left: `${value[0] * 100}%`, top: `${value[1] * 100}%` }} /> : null}
      </span>
    </div>
  )
}
export function SpotSliders({ label, value, disabled, onSpot }: { label: string; value: Spot | null; disabled?: boolean; onSpot: (s: Spot) => void }) {
  const [x, y] = value ?? [0.5, 0.5]
  return (
    <div role="group" aria-label={label} className="stack tight">
      <Slider label="From the left" value={Math.round(x * 100)} say={percent} disabled={disabled} onValue={(v) => onSpot([v / 100, y])} />
      <Slider label="From the top" value={Math.round(y * 100)} say={percent} disabled={disabled} onValue={(v) => onSpot([x, v / 100])} />
    </div>
  )
}
