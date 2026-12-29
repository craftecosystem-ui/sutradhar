'use client'
/** Turning the second step on and off: a picture for the app, a first code, ten recovery codes. Offered to everybody, asked of nobody. */
import { useMemo, useState, type FormEvent } from 'react'
import { encode } from 'uqr'
import type { SecondStart, Ways } from '../../shared/types'
import { CodeField } from '../controls/CodeField'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, words } from '../lib/api'
import { useMe } from '../lib/me'
import { refresh, useGet } from '../lib/useGet'
import { dayOf } from '../lib/when'

/** Black on white in every look: a camera reads nothing else for sure. */
function Qr({ text }: { text: string }) {
  const { d, size } = useMemo(() => {
    const q = encode(text, { ecc: 'M', border: 4 })
    return { size: q.size, d: q.data.flatMap((row, y) => row.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : []))).join('') }
  }, [text])
  return (
    <svg className="qr" role="img" aria-label="The picture to scan with your authenticator app. The key below it says the same in letters." viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  )
}
export function AccountSecond() {
  const me = useMe(), toast = useToast()
  const got = useGet<Ways>('/me/ways')
  const [start, setStart] = useState<SecondStart | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [ask, setAsk] = useState<'codes' | 'off' | null>(null)
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const leave = () => {
    setStart(null)
    setAsk(null)
    setCode('')
    setWrong('')
  }
  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    setWrong('')
    try {
      await f()
    } catch (x) {
      setWrong(words(x))
      setCode('')
    }
    setBusy(false)
  }
  const send = (where: 'confirm' | 'codes' | 'off') => (e: FormEvent) => {
    e.preventDefault()
    void run(async () => {
      const a = await api<{ codes?: string[] }>('/me/second/' + where, { method: 'POST', body: { code } })
      leave()
      setCodes(a.codes ?? null)
      if (where === 'off') toast('The second step is off.')
      refresh('/me/ways')
      refresh('/me/sessions')
    })
  }
  const text = () => `Recovery codes for Sutradhar, ${me.person.email}\nEach works once, instead of the code from your app.\n\n${(codes ?? []).join('\n')}\n`
  const save = () => {
    const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain;charset=utf-8' }))
    Object.assign(document.createElement('a'), { href: url, download: 'sutradhar-recovery-codes.txt' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
  const buttons = (yes: string) => (
    <div className="line">
      <button type="submit" className="btn main" disabled={busy || !code.trim()}>
        {busy ? 'One moment' : yes}
      </button>
      <button type="button" className="btn" disabled={busy} onClick={leave}>
        Leave it
      </button>
    </div>
  )
  return (
    <section className="stack">
      <h2>Second step</h2>
      {codes ? (
        <>
          <p role="status">
            <b>Keep these ten recovery codes now.</b> They are not shown again. If your phone is lost, each lets you in once. Keep them where you find them without the phone.
          </p>
          <ul className="codes">
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="line">
            <button type="button" className="btn" onClick={save}>
              Save as a file
            </button>
            <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(text()).then(() => toast('Copied.'), () => toast({ text: 'This browser does not allow it. Mark the codes and copy them yourself.', bad: true }))}>
              Copy them
            </button>
            <button type="button" className="btn main" onClick={() => setCodes(null)}>
              I have kept them
            </button>
          </div>
        </>
      ) : start ? (
        <form className="stack" onSubmit={send('confirm')}>
          <p>1. Open an authenticator app on your phone, for example Google Authenticator, Microsoft Authenticator or Aegis, and scan this.</p>
          <Qr text={start.link} />
          <TextField grows label="Or write this key into the app" readOnly value={start.key} onFocus={(e) => e.target.select()} />
          <p className="onphone">
            On this phone itself: <a href={start.link}>open it in the app</a>.
          </p>
          <p>2. Write the six digits the app shows now.</p>
          <CodeField label="Code from the app" value={code} onText={setCode} wrong={wrong} />
          {buttons('Turn it on')}
        </form>
      ) : (
        <Loaded got={got}>
          {({ second: s }) =>
            ask ? (
              <form className="stack" onSubmit={send(ask)}>
                <p>{ask === 'off' ? 'After this, Google or your password alone lets you in.' : 'The ten old ones stop working.'}</p>
                <TextField label="A code from the app, or a recovery code" autoComplete="one-time-code" autoCorrect="off" spellCheck={false} maxLength={20} value={code} onText={setCode} wrong={wrong} />
                {buttons(ask === 'off' ? 'Turn it off' : 'Make new codes')}
              </form>
            ) : s.since ? (
              <>
                <p>On since {dayOf(s.since)}. Whoever signs in as you also needs a code from your phone.</p>
                <p className={s.left < 3 ? 'bad bold' : 'mute'}>{s.left ? `${s.left} of 10 recovery codes are left.` : 'No recovery code is left. Make new ones.'}</p>
                <div className="line">
                  <button type="button" className="btn" onClick={() => setAsk('codes')}>
                    New recovery codes
                  </button>
                  <button type="button" className="btn" onClick={() => setAsk('off')}>
                    Turn it off
                  </button>
                </div>
              </>
            ) : s.ready ? (
              <>
                <p>After Google or your password, a code from an app on your phone. Then nobody comes in here with a stolen password alone. It is your choice; for owners it is a good one.</p>
                <p className="mute small">It guards Sutradhar. The museums’ own pages for their staff do not ask for it.</p>
                <div role="alert" className="bad bold">
                  {wrong}
                </div>
                <div>
                  <button type="button" className="btn" disabled={busy} onClick={() => void run(async () => setStart(await api<SecondStart>('/me/second', { method: 'POST', body: {} })))}>
                    Add a second step
                  </button>
                </div>
              </>
            ) : (
              <p className="mute">This server cannot keep the key for it yet: SUTRADHAR_SEAL is not set.</p>
            )
          }
        </Loaded>
      )}
    </section>
  )
}
