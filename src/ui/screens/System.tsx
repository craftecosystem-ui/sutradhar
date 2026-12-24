'use client'
import { useState } from 'react'
import type { LogEntry, Museum, Records, MuseumState } from '../../shared/types'
import { SelectField, TextField, Tick } from '../controls/Field'
import { NotRead } from '../controls/From'
import { Loaded, Refused, Wait } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { download } from '../lib/csv'
import { may, useMe } from '../lib/me'
import { STATE, useManifest, useMuseum, useMuseumId } from '../lib/museum'
import { safeUrl } from '../lib/safeUrl'
import { know, refresh } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { when } from '../lib/when'
import { Title } from '../shell/Title'

const LATER: { name: string; items: string[] }[] = [
  { name: 'Versions of the museum', items: ['Preview, a private link for people you choose', 'A copy to work in, joined later'] },
  { name: 'Copies kept safe', items: ['How often a copy is made, and how long it is kept', 'Make one now', 'Go back to a day'] },
  { name: 'Address and search', items: ['Title in search results', 'May be found by search engines', 'Own picture when a room is shared'] },
  { name: 'Visitors’ data', items: ['How long figures and comments are kept', 'Ask before counting visits', 'Ask before using the visitor’s place', 'Export or erase one person’s data'] },
  { name: 'For programmers', items: ['Read this museum from elsewhere', 'Tell another system when something happens', 'Keys'] },
]
export function System() {
  const museum = useMuseumId()
  const got = useMuseum(museum)
  return (
    <>
      <Title>System</Title>
      <Loaded got={got} what="Reading the museum">{(m) => <Inside key={museum} m={m} />}</Loaded>
    </>
  )
}
function Inside({ m }: { m: Museum }) {
  const me = useMe()
  const toast = useToast()
  const manifest = useManifest(m.id).data
  const changes = may(me, m.id, 'settings')
  const [name, setName] = useState(m.name)
  const [address, setAddress] = useState(m.address ?? '')
  const [state, setState] = useState<MuseumState>(m.state)
  const [busy, setBusy] = useState('')
  const live = safeUrl(m.address ?? '', 'link')
  const run = async (what: string, f: () => Promise<void>) => {
    setBusy(what)
    try {
      await f()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy('')
  }
  const save = () => run('save', async () => {
    know(path(['museums', m.id]), await api(path(['museums', m.id]), { method: 'PATCH', body: { name: name.trim(), address: address.trim() || null, state } }))
    refresh('/museums')
    toast('Saved.')
  })
  const out = () => run('out', async () => {
    if (!manifest) return
    const all: Record<string, unknown> = {}
    const read = async (type: string, exhibition?: string) => {
      const items: unknown[] = []
      let cursor: string | null = null
      do {
        const p: Records = await api<Records>(path(['museums', m.id, 'records'], { type, exhibition, cursor, limit: 500 }))
        items.push(...p.items.map((r) => r.item))
        cursor = p.next
      } while (cursor)
      return items
    }
    for (const t of manifest.types) all[t.id] = t.of === 'exhibition' ? Object.fromEntries(await Promise.all(m.exhibitions.map(async (e) => [e.id, await read(t.id, e.id)] as const))) : await read(t.id)
    download(`${m.id}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ museum: m.id, name: m.name, made: new Date().toISOString(), withDrafts: true, content: all }, null, 1), 'application/json')
    toast('Everything was taken out, with the drafts in it.')
  })
  const changed = name.trim() !== m.name || (address.trim() || null) !== m.address || state !== m.state
  return (
    <>
      <div className="cards">
        <section aria-labelledby="ca" className="stack">
          <h2 id="ca">The museum in this CMS</h2>
          <TextField label="Name" value={name} maxLength={80} readOnly={!changes} onText={setName} />
          <TextField label="Web address" type="url" value={address} readOnly={!changes} placeholder="https://" note="Where this CMS opens the museum. The museum itself does not move." onText={setAddress} />
          <SelectField label="State" value={state} disabled={!changes} options={(Object.keys(STATE) as MuseumState[]).map((s) => ({ value: s, label: STATE[s][0].toUpperCase() + STATE[s].slice(1) }))} note="A word on the list of museums. It does not open or close the museum." onPick={setState} />
          <div className="line">
            <button type="button" className="btn main" disabled={!changes || !changed || !name.trim() || !!busy} onClick={() => void save()}>
              {busy === 'save' ? 'One moment' : 'Save'}
            </button>
            {live ? (
              <a className="btn" href={live} target="_blank" rel="noreferrer">
                Open the museum
              </a>
            ) : null}
          </div>
        </section>
        <section aria-labelledby="ou" className="stack">
          <h2 id="ou">Take everything out as a file</h2>
          <p>All records of this museum with your drafts in them, in one file. Pictures and models are named in it, not inside it.</p>
          <div>
            <button type="button" className="btn" disabled={!manifest || !!busy} onClick={() => void out()}>
              {busy === 'out' ? 'Reading everything' : 'Take everything out'}
            </button>
          </div>
          {manifest?.source ? (
            <p className="mute small wrap">
              What this museum is made of was read from {manifest.source.repository}, version {manifest.source.commit.slice(0, 7)}.
            </p>
          ) : null}
        </section>
        {LATER.map((l) => (
          <section key={l.name} className="stack tight" aria-label={l.name}>
            <h2>{l.name}</h2>
            <ul className="unread" style={{ listStyle: 'none' }}>
              {l.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
              <li>
                <NotRead />
              </li>
            </ul>
          </section>
        ))}
      </div>
      <Log museum={m.id} />
    </>
  )
}
function Log({ museum }: { museum: string }) {
  const [agents, setAgents] = useState(false)
  const l = usePages<LogEntry>(path(['log'], { museum, agent: agents ? '1' : '' }))
  return (
    <section aria-labelledby="lo" className="stack">
      <h2 id="lo">Who did what</h2>
      <Tick label="Only what agents did" checked={agents} onFlip={setAgents} />
      {l.data ? (
        l.data.length ? (
          <ol className="rows" style={{ listStyle: 'none', padding: 0 }}>
            {l.data.map((e) => (
              <li key={e.id} style={{ padding: '10px 0' }}>
                <span className="wrap">{e.line}</span>
                <br />
                <span className="mute small">
                  {when(e.at)}. {e.agent ? `${e.agent}, for ${e.by}` : (e.by ?? 'Nobody named')}
                  {e.from === 'studio' ? ', in the museum’s own studio' : ''}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p>Nothing yet.</p>
        )
      ) : l.error ? (
        <Refused error={l.error} again={l.again} />
      ) : (
        <Wait />
      )}
      {l.next ? (
        <div>
          <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
            Show more
          </button>
        </div>
      ) : null}
    </section>
  )
}
