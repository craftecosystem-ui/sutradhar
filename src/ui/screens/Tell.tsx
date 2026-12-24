'use client'
/** A maker's telephone: one picture, one question, one large button. No account; the link says who asks and about what. */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ApiError } from '../lib/api'
import { cssUrl } from '../lib/safeUrl'
import { bars, clock, dropTake, keepTake, readTake, secretIn, step, tell, type Event, type Step, type Take } from '../lib/story'
import type { Told } from '../../shared/types'
import { wordsFor, type Words } from '../lib/tell-words'

const watchHash = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
const why = (e: unknown, w: Words) => (e instanceof ApiError && e.lost ? w.noLine : e instanceof ApiError && e.status === 413 ? w.tooBig : e instanceof ApiError && e.status === 409 ? w.changed : w.failed)

export function Tell() {
  const hash = useSyncExternalStore(watchHash, () => window.location.hash, () => null)
  if (hash === null) return <main id="page" className="tell" />
  const secret = secretIn(hash)
  return secret ? <Asked key={secret} secret={secret} /> : <Stop w={wordsFor(navigator.language.split('-')[0])} say="link" />
}
function Stop({ w: { w, lang }, say, again }: { w: ReturnType<typeof wordsFor>; say: 'link' | 'ended' | 'unbuilt' | 'line'; again?: () => void }) {
  const [h, p] = { link: [w.noLink, w.askMuseum], ended: [w.ended, w.askMuseum], unbuilt: [w.notYet, w.later], line: [w.noLine, ''] }[say]
  return (
    <main id="page" className="tell" lang={lang}>
      <div className="say">
        <h1>{h}</h1>
        {p ? <p className="lead">{p}</p> : null}
        {again ? (
          <button type="button" className="btn main big" onClick={again}>
            {w.retry}
          </button>
        ) : null}
      </div>
    </main>
  )
}
function Asked({ secret }: { secret: string }) {
  const [told, setTold] = useState<Told | null>(null)
  const [wrong, setWrong] = useState<ApiError | null>(null)
  const read = useCallback(() => {
    tell<Told>(secret, '').then(
      (t) => (setTold(t), setWrong(null)),
      (e: unknown) => setWrong(e instanceof ApiError ? e : new ApiError(500, 'unknown', '')),
    )
  }, [secret])
  useEffect(read, [read])
  const mine = wordsFor(told?.lang ?? (typeof navigator === 'undefined' ? 'en' : navigator.language.split('-')[0]))
  if (told) return <Story secret={secret} told={told} words={mine} again={read} />
  if (wrong) return <Stop w={mine} say={wrong.unbuilt ? 'unbuilt' : wrong.status === 410 ? 'ended' : wrong.status === 404 || wrong.status === 401 ? 'link' : 'line'} again={wrong.status >= 500 || wrong.lost ? read : undefined} />
  return (
    <main id="page" className="tell" lang={mine.lang}>
      <div className="say" role="status">
        {mine.w.loading}
      </div>
    </main>
  )
}
const KINDS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']
const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
function Story({ secret, told, words: { w, lang }, again }: { secret: string; told: Told; words: ReturnType<typeof wordsFor>; again: () => void }) {
  const [at, setAt] = useState<Step>('ready')
  const go = useCallback((e: Event) => setAt((s) => step(s, e)), [])
  const [take, setTake] = useState<Take | null>(null)
  const [url, setUrl] = useState('')
  const [levels, setLevels] = useState<number[]>([])
  const [seconds, setSeconds] = useState(0)
  const [wrong, setWrong] = useState('')
  const [pick, setPick] = useState(false)
  const stop = useRef<() => void>(() => undefined)
  const file = useRef<HTMLInputElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  // a recording that was not sent last time is still here
  useEffect(() => {
    let gone = false
    void readTake(secret).then((t) => {
      if (gone || !t) return
      setTake((now) => now ?? t)
      go('found')
    })
    return () => {
      gone = true
    }
  }, [secret, go])
  useEffect(() => () => stop.current(), [])
  useEffect(() => {
    if (!take) return
    const u = URL.createObjectURL(take.sound)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [take])
  const has = async (sound: Blob, s: number, l: number[]) => {
    if (!sound.size) {
      setWrong(w.nothing)
      return false
    }
    const t: Take = { key: crypto.randomUUID(), sound, seconds: Math.round(s), levels: l }
    setTake(t)
    await keepTake(secret, t)
    return true
  }
  const speak = async () => {
    setWrong('')
    if (!canRecord()) {
      setPick(true)
      setWrong(w.noRecorder)
      return
    }
    let mic: MediaStream
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setPick(true)
      setWrong(w.noMic)
      return
    }
    const kind = KINDS.find((k) => MediaRecorder.isTypeSupported(k))
    const rec = new MediaRecorder(mic, { ...(kind ? { mimeType: kind } : {}), audioBitsPerSecond: 32_000 })
    const parts: Blob[] = []
    const heard: number[] = []
    const sound = new AudioContext()
    const ear = sound.createAnalyser()
    sound.createMediaStreamSource(mic).connect(ear)
    const wave = new Uint8Array(ear.fftSize)
    const began = performance.now()
    const tick = setInterval(() => {
      ear.getByteTimeDomainData(wave)
      heard.push(Math.sqrt(wave.reduce((a, v) => a + ((v - 128) / 128) ** 2, 0) / wave.length))
      setLevels([...heard])
      const s = (performance.now() - began) / 1000
      setSeconds(s)
      if (s >= told.most.seconds) stop.current()
    }, 125)
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data)
    rec.onstop = () => {
      clearInterval(tick)
      mic.getTracks().forEach((t) => t.stop())
      void sound.close()
      stop.current = () => undefined
      void has(new Blob(parts, { type: rec.mimeType || kind || 'audio/webm' }), (performance.now() - began) / 1000, heard).then((ok) => {
        go(ok ? 'stop' : 'failed')
        if (!ok && take) go('found') // the recording before this one is still there
      })
    }
    stop.current = () => rec.state !== 'inactive' && rec.stop()
    setLevels([])
    setSeconds(0)
    rec.start(1000)
    // "Speak again" replaces the last recording only when the new one is there
    go(at === 'check' ? 'again' : 'speak')
  }
  const send = async () => {
    if (!take) return
    if (take.sound.size > told.most.bytes) return setWrong(w.tooBig)
    setWrong('')
    go('send')
    try {
      await tell(secret, `/stories?key=${take.key}&seconds=${take.seconds}`, { method: 'POST', sound: take.sound })
      await dropTake(secret)
      setTake(null)
      go('arrived')
      again()
    } catch (e) {
      setWrong(why(e, w))
      go('failed')
    }
  }
  const [title, line, button] = {
    ready: [w.about(told.title), w.own, w.speak],
    hears: [w.hears, w.how, w.stop],
    check: [w.right, w.listen, w.send],
    sends: [w.sends, w.wait, w.sends],
    thanks: [w.thanks, w.first, w.another],
  }[at]
  useEffect(() => {
    if (at !== 'ready') head.current?.focus()
  }, [at])
  const press = { ready: () => void speak(), hears: () => stop.current(), check: () => void send(), sends: () => undefined, thanks: () => (setLevels([]), setSeconds(0), go('again')) }[at]
  const shape = at === 'hears' ? bars(levels.slice(-24)) : at === 'check' || at === 'sends' ? bars(take?.levels ?? []) : bars([])
  return (
    <main id="page" className="tell" lang={lang}>
      {told.picture ? <div className="cloth" role="img" aria-label={told.title} style={{ backgroundImage: cssUrl(told.picture) }} /> : null}
      <div className="say">
        <h1 ref={head} tabIndex={-1}>
          {title}
        </h1>
        <div role="status" className="lead">
          {line}
        </div>
        <div aria-hidden="true" className={'bars' + (at === 'hears' ? ' live' : '')}>
          {shape.map((b, i) => (
            <span key={i} style={{ height: Math.round(6 + b * 42) }} />
          ))}
        </div>
        {at === 'hears' ? (
          <div className="mute num">
            {clock(seconds)} / {clock(told.most.seconds)}
          </div>
        ) : null}
        {at === 'check' && url ? <audio controls src={url} aria-label={w.sound} /> : null}
        <div role="alert" className="bad bold">
          {wrong}
        </div>
        <div className="press">
          <button type="button" className="btn main big" disabled={at === 'sends'} onClick={press}>
            {button}
          </button>
          {at === 'check' ? (
            <button type="button" className="btn" onClick={() => void speak()}>
              {w.again}
            </button>
          ) : null}
          {pick && (at === 'ready' || at === 'check') ? (
            <>
              <input ref={file} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void has(f, 0, []).then((ok) => ok && (setWrong(''), go('found'))) }} />
              <button type="button" className="btn" onClick={() => file.current?.click()}>
                {w.choose}
              </button>
            </>
          ) : null}
        </div>
        {at === 'ready' || at === 'thanks' ? <Yours secret={secret} told={told} w={w} again={again} /> : null}
        <p className="mute small">
          {w.museum} {told.museum}
        </p>
      </div>
    </main>
  )
}
/** What this maker has told before, and the museum's question about each. */
function Yours({ secret, told, w, again }: { secret: string; told: Told; w: Words; again: () => void }) {
  const [busy, setBusy] = useState('')
  const [wrong, setWrong] = useState('')
  const [sure, setSure] = useState('')
  if (!told.stories.length) return null
  const run = async (id: string, ask: { method: string; json?: unknown }) => {
    setBusy(id)
    setWrong('')
    try {
      await tell(secret, '/stories/' + encodeURIComponent(id), ask)
      setSure('')
    } catch (e) {
      setWrong(why(e, w))
    }
    setBusy('')
    again()
  }
  const list = [...told.stories].sort((a, b) => Number(b.state === 'shown') - Number(a.state === 'shown') || b.at.localeCompare(a.at))
  return (
    <section aria-labelledby="yours" className="stack">
      <h2 id="yours">{w.yours}</h2>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      {list.map((s) => (
        <article key={s.id} className="panel stack">
          <Sound secret={secret} id={s.id} name={w.sound} />
          {s.text && s.state !== 'sent' ? <blockquote className="wrap" dir="auto">{s.text}</blockquote> : null}
          <p>{{ sent: w.waits, shown: w.museumWrote, yes: w.saidYes, no: w.saidNo }[s.state]}</p>
          {s.state === 'shown' ? (
            <div className="press">
              <button type="button" className="btn main" disabled={!!busy} onClick={() => void run(s.id, { method: 'POST', json: { yes: true, text: s.text } })}>
                {w.yes}
              </button>
              <button type="button" className="btn" disabled={!!busy} onClick={() => void run(s.id, { method: 'POST', json: { yes: false, text: s.text } })}>
                {w.no}
              </button>
            </div>
          ) : null}
          {sure === s.id ? (
            <div role="group" aria-label={w.take} className="press">
              <p>{w.takeSure}</p>
              <button type="button" className="btn danger" disabled={!!busy} onClick={() => void run(s.id, { method: 'DELETE' })}>
                {w.take}
              </button>
              <button type="button" className="btn" onClick={() => setSure('')}>
                {w.keepIt}
              </button>
            </div>
          ) : (
            <div>
              <button type="button" className="btn small" onClick={() => setSure(s.id)}>
                {w.take}
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  )
}
function Sound({ secret, id, name }: { secret: string; id: string; name: string }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let u = ''
    let gone = false
    tell<Blob>(secret, `/stories/${encodeURIComponent(id)}/sound`).then(
      (b) => !gone && setUrl((u = URL.createObjectURL(b))),
      () => undefined, // the words still stand there; the sound comes with the next opening
    )
    return () => {
      gone = true
      if (u) URL.revokeObjectURL(u)
    }
  }, [secret, id])
  return url ? <audio controls src={url} aria-label={name} /> : null
}
