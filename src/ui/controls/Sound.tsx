'use client'
/** Plays a sound: one button, a line to go along, the time. Only one sound of the page plays at a time. */
import { useEffect, useRef, useState } from 'react'
import { IconButton } from './Button'
import { Slider } from './Slider'
import { clock } from './words'

let playing: HTMLAudioElement | null = null
/** Another one begins: the one before stops. */
function alone(a: HTMLAudioElement) {
  if (playing && playing !== a) playing.pause()
  playing = a
}
export function Sound({ src, label, seconds, short, broken }: { src: string; label: string; /** Known already, so that nothing has to be fetched to say it. */ seconds?: number; /** Only the button. */ short?: boolean; /** On a page in another language: what to say when it cannot be played. No English word is then in it, seen or read out. */ broken?: string }) {
  const at = useRef<HTMLAudioElement>(null)
  const [state, setState] = useState<'still' | 'waits' | 'plays' | 'broken'>('still')
  const [now, setNow] = useState(0)
  const [far, setFar] = useState(seconds ?? 0)
  useEffect(() => {
    const a = at.current
    return () => { a?.pause(); if (playing === a) playing = null }
  }, [])
  const flip = () => {
    const a = at.current
    if (!a) return
    if (!a.paused) return a.pause()
    alone(a)
    setState('waits')
    a.play().catch((e: unknown) => setState(e instanceof DOMException && e.name === 'AbortError' ? 'still' : 'broken'))
  }
  const plays = state === 'plays' || state === 'waits'
  return (
    <div className={'sound' + (short ? ' short' : '')} role="group" aria-label={label}>
      <audio ref={at} src={src} preload="none" onPlaying={() => setState('plays')} onWaiting={() => setState('waits')} onPause={() => setState('still')} onEnded={() => { setState('still'); setNow(0) }} onError={() => setState((s) => (s === 'still' ? s : 'broken'))} onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)} onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setFar(e.currentTarget.duration)} />
      <IconButton icon={plays ? 'pause' : 'play'} label={broken ? label : plays ? `Stop: ${label}` : `Hear: ${label}`} aria-pressed={broken ? plays : undefined} aria-busy={state === 'waits' || undefined} onClick={flip} />
      {short ? null : (
        <>
          <Slider bare label={broken ? label : `Place in ${label}`} min={0} max={Math.max(1, far)} step={0.1} value={Math.min(now, Math.max(1, far))} say={(v) => (broken ? `${clock(v)} / ${clock(far)}` : `${clock(v)} of ${clock(far)}`)} disabled={!far} onValue={(v) => { if (at.current) at.current.currentTime = v; setNow(v) }} />
          <span className="num small mute soundtime">{clock(now)}{far ? ` / ${clock(far)}` : ''}</span>
        </>
      )}
      <span role="alert" className={state === 'broken' ? 'small bad' : 'hide'}>{state === 'broken' ? (broken ?? 'It cannot be played.') : ''}</span>
    </div>
  )
}
