'use client'
/** Shows a film with our own controls: a button, a line to go along, the time, the sound, the whole screen. */
import { useEffect, useRef, useState } from 'react'
import { IconButton } from './Button'
import { Slider } from './Slider'
import { clock } from './words'

export function Film({ src, label }: { src: string; label: string }) {
  const box = useRef<HTMLDivElement>(null), at = useRef<HTMLVideoElement>(null)
  const [plays, setPlays] = useState(false)
  const [broken, setBroken] = useState(false)
  const [quiet, setQuiet] = useState(false)
  const [now, setNow] = useState(0)
  const [far, setFar] = useState(0)
  useEffect(() => {
    const v = at.current
    return () => v?.pause()
  }, [])
  const flip = () => {
    const v = at.current
    if (!v) return
    if (v.paused) v.play().catch((e: unknown) => { if (!(e instanceof DOMException && e.name === 'AbortError')) setBroken(true) })
    else v.pause()
  }
  const whole = () => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())?.catch(() => undefined)
  return (
    <div ref={box} className="film" role="group" aria-label={label}>
      <video ref={at} src={src} preload="metadata" playsInline muted={quiet} aria-label={label} onClick={flip} onPlay={() => setPlays(true)} onPause={() => setPlays(false)} onError={() => setBroken(true)} onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)} onDurationChange={(e) => setFar(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} />
      <div className="line filmline">
        <IconButton icon={plays ? 'pause' : 'play'} label={plays ? `Stop: ${label}` : `Play: ${label}`} disabled={broken} onClick={flip} />
        <Slider bare label={`Place in ${label}`} min={0} max={Math.max(1, far)} step={0.1} value={Math.min(now, Math.max(1, far))} say={(v) => `${clock(v)} of ${clock(far)}`} disabled={!far} onValue={(v) => { if (at.current) at.current.currentTime = v; setNow(v) }} />
        <span className="num small mute soundtime">{clock(now)}{far ? ` / ${clock(far)}` : ''}</span>
        <IconButton icon="sound" label="Sound" aria-pressed={!quiet} onClick={() => setQuiet(!quiet)} />
        <IconButton icon="expand" label="The whole screen" onClick={whole} />
      </div>
      <span role="alert" className={broken ? 'small bad' : 'hide'}>{broken ? 'It cannot be played.' : ''}</span>
    </div>
  )
}
