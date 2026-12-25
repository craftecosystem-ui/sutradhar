'use client'
import { Seek } from '../shell/Seek'
import Link from 'next/link'
import { href } from '../lib/pages'
import { useSearchParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { typeOf, type Manifest, type Setting } from '../../shared/manifest'
import { madeHere } from '../lib/shape'
import { Loaded, Refused, Wait } from '../controls/State'
import { FieldControl } from '../fields/FieldControl'
import { useRecord } from '../fields/useRecord'
import { useManifest, useMuseumId } from '../lib/museum'
import { headings, holder } from '../lib/settings'
import { applies } from '../lib/value'
import { Title } from '../shell/Title'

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
  const shown = w ? all.map((h) => ({ ...h, settings: h.settings.filter((s) => fits(s.label) || fits(h.name)) })).filter((h) => h.settings.length) : now ? [now] : []
  const n = shown.reduce((a, h) => a + h.settings.length, 0)
  return (
    <>
      <Title right={madeHere(m) ? null : <Link className="btn" href={href(museum, 'everything')}>Everything that can be changed</Link>}>Settings</Title>
      <div className="cols">
        <div style={{ flex: '1 1 220px', maxWidth: 300 }} className="stack">
          <div className="filters"><Seek label="Find a setting" hint="For example: light" value={q} onText={setQ} /></div>
          <div role="group" aria-label="Settings" className="pick">
            {all.map((h) => (
              <button key={h.name} type="button" aria-pressed={!w && h === now} onClick={() => { setQ(''); router.replace('?group=' + encodeURIComponent(h.name), { scroll: false }) }}>
                <span className="grow">{h.name}</span>
                <span className="mute num">{h.settings.length}</span>
              </button>
            ))}
          </div>
        </div>
        <section aria-label="Values" className="main stack" style={{ gap: 26 }}>
          {w ? <div role="status">{n ? `${n} found` : 'No setting is called so.'}</div> : null}
          {shown.map((h) => (
            <div key={h.name} className="stack">
              <h2>{h.name}</h2>
              {h.settings.map((s) => (
                <One key={s.id} museum={museum} m={m} s={s} />
              ))}
            </div>
          ))}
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
        <span className="mute">As the museum’s own program has it.</span>
      </p>
    )
  if (!p) return got.error ? <Refused error={got.error} again={got.again} /> : <Wait what={s.label} />
  return applies(s, item) ? <FieldControl {...p} /> : null
}
