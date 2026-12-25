'use client'
/**
 * A maker's telephone: one picture, one question, one large button. No account; the link says who asks and about what.
 * Before anything is recorded the maker reads what happens with it and says to what they agree; all of it can be taken back here, also when the link has ended.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Tick } from '../controls/Field'
import { FileButton } from '../controls/FileDrop'
import { Sound } from '../controls/Sound'
import { ApiError } from '../lib/api'
import { cssUrl } from '../lib/safeUrl'
import { bars, clock, dropTake, keepTake, readTake, secretIn, step, tell, type Event, type Step, type Take } from '../lib/story'
import type { ApiError as Refusal, ConsentBody, ConsentUse, StoryConsent, Told } from '../../shared/types'
import { CONSENT_USES, consentParts, consentText, fill, type TellWords } from '../../shared/tell-words'
import { wordsFor, type Spoken } from '../lib/tell-words'

const watchHash = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
/** The words for what went wrong. By the server's own name for it, and not by its number: several things are "409". */
const why = (e: unknown, w: TellWords) => (!(e instanceof ApiError) ? w.failed : e.lost ? w.noLine : e.status === 413 ? w.tooBig : e.code === 'conflict' ? w.changed : w.failed)
/** What the page does not know yet: the consent was taken back elsewhere, the page was shut, the link has ended. It is read again. */
const elsewhere = (e: unknown) => e instanceof ApiError && (e.status === 410 || e.code === 'no_consent' || e.code === 'shut')
type Left = NonNullable<Refusal['stories']>

export function Tell() {
  const hash = useSyncExternalStore(watchHash, () => window.location.hash, () => null)
  if (hash === null) return <main id="page" className="tell" />
  const secret = secretIn(hash)
  return secret ? <Asked key={secret} secret={secret} /> : <Stop s={wordsFor(navigator.language.split('-')[0])} say="link" />
}
function Stop({ s: { w, lang }, say, again, children }: { s: Spoken; say: 'link' | 'ended' | 'shut' | 'line'; again?: () => void; children?: ReactNode }) {
  const [h, p] = { link: [w.noLink, w.askMuseum], ended: [w.ended, w.askMuseum], shut: [w.shut, w.later], line: [w.noLine, ''] }[say]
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
        {children}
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
      (e: unknown) => {
        const x = e instanceof ApiError ? e : new ApiError(500, 'unknown', '')
        // a dropped line does not take away what is already on the page
        if (!x.lost) setTold(null)
        setWrong(x)
      },
    )
  }, [secret])
  useEffect(read, [read])
  const said = wrong?.body as Refusal | undefined
  const mine = wordsFor(told?.lang ?? said?.lang ?? (typeof navigator === 'undefined' ? 'en' : navigator.language.split('-')[0]))
  if (told) return told.consent ? <Story secret={secret} told={told} consent={told.consent} words={mine} again={read} /> : <Before secret={secret} told={told} words={mine} again={read} />
  if (wrong)
    return wrong.status === 410 ? (
      <Stop s={mine} say={wrong.code === 'shut' ? 'shut' : 'ended'}><Back secret={secret} w={mine.w} lang={mine.lang} left={said?.stories ?? []} again={read} /></Stop>
    ) : <Stop s={mine} say={wrong.status === 404 || wrong.status === 401 ? 'link' : 'line'} again={wrong.status >= 500 || wrong.lost ? read : undefined} />
  return (
    <main id="page" className="tell" lang={mine.lang}>
      <div className="say" role="status">
        {mine.w.loading}
      </div>
    </main>
  )
}
/** Asked twice before it is done: it cannot be brought back. */
function TakeBack({ label, sure, w, onTake, small }: { label: string; sure: string; w: TellWords; onTake: () => Promise<void>; small?: boolean }) {
  const [asks, setAsks] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!asks)
    return (
      <div>
        <button type="button" className={'btn' + (small ? ' small' : '')} onClick={() => setAsks(true)}>
          {label}
        </button>
      </div>
    )
  return (
    <div role="group" aria-label={label} className="press">
      <p>{sure}</p>
      <button type="button" className="btn danger" disabled={busy} onClick={() => { setBusy(true); void onTake().finally(() => setBusy(false)) }}>
        {label}
      </button>
      <button type="button" className="btn" disabled={busy} onClick={() => setAsks(false)}>
        {w.keepIt}
      </button>
    </div>
  )
}
/** The link has ended, or the page is shut: what was told can still be taken back, one by one or all of it. */
function Back({ secret, w, lang, left, again }: { secret: string; w: TellWords; lang: string; left: Left; again: () => void }) {
  const [wrong, setWrong] = useState('')
  const [done, setDone] = useState(false)
  const take = async (p: string) => {
    setWrong('')
    try {
      await tell(secret, p, { method: 'DELETE' })
      setDone(true)
      again()
    } catch (e) {
      setWrong(why(e, w))
    }
  }
  const day = new Intl.DateTimeFormat(lang + '-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <section className="stack" aria-label={w.yours}>
      <div role="status" className="lead">{done ? w.taken : ''}</div>
      <div role="alert" className="bad bold">{wrong}</div>
      {left.length ? (
        <>
          <p>{w.still}</p>
          {left.map((s) => (
            <article key={s.id} className="panel stack">
              <p>{day.format(new Date(s.at))}{s.seconds ? `, ${clock(s.seconds)}` : ''}</p>
              <TakeBack w={w} label={w.take} sure={w.takeSure} onTake={() => take('/stories/' + encodeURIComponent(s.id))} />
            </article>
          ))}
          <TakeBack w={w} label={w.all} sure={w.allSure} onTake={() => take('/consent')} />
        </>
      ) : null}
    </section>
  )
}
/** What happens with a story, and what the maker allows. The words kept with it are exactly these. */
function Agree({ secret, told, w, now, again, children }: { secret: string; told: Told; w: TellWords; now: readonly ConsentUse[]; again: () => void; children?: ReactNode }) {
  const [uses, setUses] = useState<readonly ConsentUse[]>(now)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const x = { museum: told.museum, title: told.title, ask: told.ask }, p = consentParts(w, x)
  const agree = async () => {
    setBusy(true)
    setWrong('')
    try {
      await tell<StoryConsent>(secret, '/consent', { method: 'POST', json: { uses: CONSENT_USES.filter((u) => uses.includes(u)), said: consentText(w, x, uses) } satisfies ConsentBody })
      again()
    } catch (e) {
      const less = now.some((u) => !uses.includes(u))
      setWrong(e instanceof ApiError && e.code === 'conflict' && less ? w.placed : why(e, w))
      if (elsewhere(e) || (e instanceof ApiError && e.code === 'conflict' && !less)) again()
    }
    setBusy(false)
  }
  return (
    <>
      {p.above.map((s) => <p key={s}>{s}</p>)}
      <div className="stack agree" role="group" aria-label={p.head}>
        {CONSENT_USES.map((u) => <Tick key={u} label={w[u]} checked={uses.includes(u)} onFlip={(on) => setUses(on ? [...uses, u] : uses.filter((v) => v !== u))} />)}
      </div>
      {p.below.map((s) => <p key={s} className="wrap">{s}</p>)}
      <div role="alert" className="bad bold">{wrong}</div>
      <div className="press">
        <button type="button" className="btn main big" disabled={busy} onClick={() => void agree()}>
          {w.agree}
        </button>
        {children}
      </div>
    </>
  )
}
function Before({ secret, told, words: { w, lang }, again }: { secret: string; told: Told; words: Spoken; again: () => void }) {
  return (
    <main id="page" className="tell" lang={lang}>
      {told.picture ? <div className="cloth" role="img" aria-label={told.title} style={{ backgroundImage: cssUrl(told.picture) }} /> : null}
      <div className="say">
        <p className="lead">{fill(w.about, told)}</p>
        <h1>{w.before}</h1>
        <Agree secret={secret} told={told} w={w} now={[]} again={again} />
        <Yours secret={secret} told={told} w={w} again={again} />
        <p className="mute small">{fill(w.museum, told)}</p>
      </div>
    </main>
  )
}
/** What was agreed to, word for word; it can be changed, and all of it taken back. */
function Agreed({ secret, told, consent, w, again }: { secret: string; told: Told; consent: StoryConsent; w: TellWords; again: () => void }) {
  const [change, setChange] = useState(false)
  const [wrong, setWrong] = useState('')
  return (
    <details className="entry">
      <summary>{w.agreed}</summary>
      <div className="stack">
        {change ? (
          <Agree secret={secret} told={told} w={w} now={consent.uses} again={() => { setChange(false); again() }}>
            <button type="button" className="btn" onClick={() => setChange(false)}>{w.keepIt}</button>
          </Agree>
        ) : (
          <>
            <blockquote className="wrap agreed" dir="auto">{consent.said}</blockquote>
            <div><button type="button" className="btn small" onClick={() => setChange(true)}>{w.change}</button></div>
            <TakeBack small w={w} label={w.all} sure={w.allSure} onTake={async () => { setWrong(''); try { await tell(secret, '/consent', { method: 'DELETE' }); again() } catch (e) { setWrong(why(e, w)) } }} />
            <div role="alert" className="bad bold">{wrong}</div>
          </>
        )}
      </div>
    </details>
  )
}
const KINDS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']
const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
function Story({ secret, told, consent, words: { w, lang }, again }: { secret: string; told: Told; consent: StoryConsent; words: Spoken; again: () => void }) {
  const [at, setAt] = useState<Step>('ready')
  const go = useCallback((e: Event) => setAt((s) => step(s, e)), [])
  const [take, setTake] = useState<Take | null>(null)
  const [url, setUrl] = useState('')
  const [levels, setLevels] = useState<number[]>([])
  const [seconds, setSeconds] = useState(0)
  const [wrong, setWrong] = useState('')
  const [pick, setPick] = useState(false)
  const stop = useRef<() => void>(() => undefined)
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
      // the recording stays in this telephone; the page says what is asked for first
      if (elsewhere(e)) again()
    }
  }
  const [title, line, button] = {
    ready: [fill(w.about, told), w.own, w.speak],
    hears: [w.hears, w.how, w.stop],
    check: [w.right, w.hearIt, w.send],
    sends: [w.sends, w.wait, w.sends],
    thanks: [w.thanks, w.seen, w.another],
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
        {at === 'check' && url ? <Sound key={url} src={url} label={w.sound} seconds={take?.seconds || undefined} broken={w.failed} /> : null}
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
            <FileButton icon="file" accept="audio/*" onFiles={([f]) => void has(f, 0, []).then((ok) => ok && (setWrong(''), go('found')))}>
              {w.choose}
            </FileButton>
          ) : null}
        </div>
        {at === 'ready' || at === 'thanks' ? <><Yours secret={secret} told={told} w={w} again={again} /><Agreed key={consent.at} secret={secret} told={told} consent={consent} w={w} again={again} /></> : null}
        <p className="mute small">
          {fill(w.museum, told)}
        </p>
      </div>
    </main>
  )
}
/** What this maker has told before, and the museum's question about each. */
function Yours({ secret, told, w, again }: { secret: string; told: Told; w: TellWords; again: () => void }) {
  const [busy, setBusy] = useState('')
  const [wrong, setWrong] = useState('')
  if (!told.stories.length) return null
  const run = async (id: string, ask: { method: string; json?: unknown }) => {
    setBusy(id)
    setWrong('')
    try {
      await tell(secret, '/stories/' + encodeURIComponent(id), ask)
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
          {s.seconds ? <Kept secret={secret} id={s.id} name={w.sound} broken={w.failed} /> : null}
          {s.text && s.state !== 'sent' ? <blockquote className="wrap" dir="auto">{s.text}</blockquote> : null}
          <p>{{ sent: w.waits, shown: w.wrote, yes: w.saidYes, no: w.saidNo }[s.state]}</p>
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
          <TakeBack small w={w} label={w.take} sure={w.takeSure} onTake={() => run(s.id, { method: 'DELETE' })} />
        </article>
      ))}
    </section>
  )
}
function Kept({ secret, id, name, broken }: { secret: string; id: string; name: string; broken: string }) {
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
  return url ? <Sound src={url} label={name} broken={broken} /> : null
}
