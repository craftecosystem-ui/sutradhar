'use client'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { typeOf, type Manifest, type Setting } from '../../shared/manifest'
import { TextField } from '../controls/Field'
import { NotRead } from '../controls/From'
import { Loaded, Refused, Wait } from '../controls/State'
import { FieldControl } from '../fields/FieldControl'
import { useRecord } from '../fields/useRecord'
import { useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { headings, holder } from '../lib/settings'
import { applies } from '../lib/value'
import { SaveState, Title } from '../shell/Title'

export function Settings() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return <Loaded got={got} what="Reading the settings">{(m) => <Inside key={museum} museum={museum} m={m} />}</Loaded>
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const url = useSearchParams()
  const router = useRouter()
  const [q, setQ] = useState('')
  const all = headings(m)
  const w = q.trim().toLowerCase()
  const now = all.find((h) => h.name === url.get('group')) ?? all.find((h) => h.settings.some((s) => s.id === url.get('id'))) ?? all[0]
  const fits = (s: string) => s.toLowerCase().includes(w)
  const shown = w ? all.map((h) => ({ ...h, settings: h.settings.filter((s) => fits(s.label) || fits(h.name)), unread: h.unread.filter(fits) })).filter((h) => h.settings.length || h.unread.length) : [now]
  const n = shown.reduce((a, h) => a + h.settings.length + h.unread.length, 0)
  return (
    <>
      <Title right={<><SaveState museum={museum} /><Link className="btn main" href={href(museum, 'publishing')}>Review and publish</Link></>}>Settings</Title>
      <div className="cols">
        <div style={{ flex: '1 1 220px', maxWidth: 300 }} className="stack">
          <TextField label="Find a setting" type="search" placeholder="For example: light" value={q} onText={setQ} />
          <div role="group" aria-label="Settings" className="pick">
            {all.map((h) => (
              <button key={h.name} type="button" aria-pressed={!w && h === now} onClick={() => { setQ(''); router.replace('?group=' + encodeURIComponent(h.name), { scroll: false }) }}>
                <span className="grow">{h.name}</span>
                <span className="mute num">{h.settings.length || ''}</span>
              </button>
            ))}
          </div>
        </div>
        <section aria-label="Values" className="main stack" style={{ gap: 26 }}>
          {w ? <div role="status">{n ? `${n} found` : 'No setting is called so.'}</div> : null}
          {shown.map((h) => (
            <div key={h.name} className="stack">
              <h2>{h.name}</h2>
              {!w && h.settings.length ? <p className="mute">Set for this museum. Values for one room or for all museums are not read by any museum yet.</p> : null}
              {h.settings.map((s) => (
                <One key={s.id} museum={museum} m={m} s={s} />
              ))}
              {h.unread.length ? (
                <div className="unread">
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    {h.unread.map((u) => (
                      <li key={u} className="line" style={{ minHeight: 34 }}>
                        <span className="grow">{u}</span>
                        <NotRead />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ))}
          {!w && m.leftOver.length ? (
            <details>
              <summary>What this museum cannot offer yet, and why</summary>
              <dl className="stack tight">
                {m.leftOver.map((l) => (
                  <div key={l.what}>
                    <dt className="bold wrap">{l.what}</dt>
                    <dd className="wrap">{l.why}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ) : null}
        </section>
      </div>
    </>
  )
}
export function One({ museum, m, s }: { museum: string; m: Manifest; s: Setting }) {
  const t = typeOf(m, s.type)
  const id = t && holder(m, s, t)
  return t && id ? <Of museum={museum} m={m} s={s} t={t} id={id} /> : <p className="mute">{s.label}: the record that holds it is not known.</p>
}
function Of({ museum, m, s, t, id }: { museum: string; m: Manifest; s: Setting; t: NonNullable<ReturnType<typeof typeOf>>; id: string }) {
  const { got, item, of } = useRecord(museum, m, t, id)
  const p = of(s)
  if (got.error?.status === 404 && !got.error.unbuilt)
    return (
      <p>
        <b>{s.label}</b>
        <br />
        <span className="mute">Its record is not stored for this museum yet, so the museum uses what its own program brings. It cannot be changed here before it is stored.</span>
      </p>
    )
  if (!p) return got.error ? <Refused error={got.error} again={got.again} /> : <Wait what={s.label} />
  return applies(s, item) ? <FieldControl {...p} /> : null
}
