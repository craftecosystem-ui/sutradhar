'use client'
import { useRef, useState } from 'react'
import { RIGHTS, type LogEntry, type People, type PersonRow } from '../../../shared/types'
import { Sure } from '../../controls/Dialog'
import { SelectField, TextField } from '../../controls/Field'
import { SidePanel } from '../../controls/SidePanel'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { useDoor } from '../../lib/door'
import { useMe } from '../../lib/me'
import { refresh, useGet } from '../../lib/useGet'
import { dayOf, when } from '../../lib/when'
import { useSide } from '../../shell/side'
import { called, STATE } from '../People'
import { unread, Until } from './Until'

const LETTER: Record<string, string> = { waiting: 'is on its way', sending: 'is on its way', sent: 'was sent', refused: 'was refused: this address takes no letters', failed: 'could not be sent', late: 'could not be sent in time' }

/** Everything about one person, at the side: roles in each museum, until when, a note, letters, suspending, and what was done before. */
export function OnePerson({ d, p, name, took, onClose }: { d: People; p: PersonRow; name: (id: string) => string; took: (a: People) => void; onClose: () => void }) {
  const me = useMe(), toast = useToast(), mail = useDoor().mail !== false
  const past = path(['people', 'history'], { pattern: p.pattern })
  const history = useGet<{ items: LogEntry[] }>(d.everywhere ? past : null)
  const into = useSide()
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [called_, setCalled] = useState(p.name ?? '')
  const [note, setNote] = useState(p.note)
  const [ends, setEnds] = useState(p.ends?.slice(0, 10) ?? '')
  const until = useRef<HTMLDivElement>(null)
  const [sure, setSure] = useState<'suspend' | 'remove' | 'link' | 'second' | null>(null)
  const [link, setLink] = useState<{ link: string; until: string | null } | null>(null)
  const domain = p.pattern.startsWith('@'), barred = p.state === 'suspended' || p.state === 'refused'
  const locked = p.fixed || p.you, may = d.everywhere && !locked
  const done = (a: People, said?: string) => {
    took(a)
    refresh(past)
    if (said) toast(said)
  }
  const run = async (f: () => Promise<People>, said?: string) => {
    setBusy(true)
    setWrong('')
    try {
      done(await f(), said)
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  const role = (museum: string, to: string) => run(() => api<People>('/people', { method: 'PATCH', body: { pattern: p.pattern, museum, role: to || null } }), 'The role was changed.')
  const makeLink = async (send: boolean) => {
    const r = await api<{ sent: boolean; link: string | null; until: string | null }>('/people/link', { method: 'POST', body: { pattern: p.pattern, send } })
    refresh('/people')
    refresh(past)
    if (r.link) setLink({ link: r.link, until: r.until })
    else toast(r.sent ? 'The invitation is on its way.' : { text: 'The invitation could not be sent.', bad: true })
  }
  const changed = called_ !== (p.name ?? '') || note !== p.note || ends !== (p.ends?.slice(0, 10) ?? '')
  const places = [...(d.everywhere ? [{ id: '*', name: 'Every museum' }] : []), ...d.museums]
  return (
    <>
      <SidePanel into={into} title={called(p)} onClose={onClose}>
        <div className="onperson">
          <section>
            <p>
              <span className={'mark ' + p.state}>{STATE[p.state]}</span> {domain || !p.name ? '' : p.pattern}
            </p>
            <p className="mute">
              {domain ? '' : p.lastSeen ? `Last here ${when(p.lastSeen)}. ` : p.known ? '' : 'Has not signed in yet. '}
              {p.addedAt ? `Added ${dayOf(p.addedAt)}${p.addedBy ? ` by ${p.addedBy}` : ''}. ` : ''}
              {p.decidedAt && barred ? `${STATE[p.state]} ${dayOf(p.decidedAt)}${p.decidedBy ? ` by ${p.decidedBy}` : ''}. ` : ''}
              {p.through ? `Comes in through ${p.through}. ` : ''}
              {p.second ? 'Comes in with a second step. ' : ''}
              {p.shared ? `${d.roles.find((r) => r.id === p.shared)?.name ?? p.shared} by the museums’ own list, which is not changed here. ` : ''}
            </p>
            {p.why ? <p>They wrote: “{p.why}”</p> : null}
            {p.fixed ? <p>This owner is named in the settings of the server and cannot be changed here.</p> : p.you ? <p>Nobody changes their own access. Another owner can.</p> : null}
            <div role="alert" className="bad bold">
              {wrong}
            </div>
          </section>
          {p.fixed ? null : (
            <section>
              <h3>Roles</h3>
              {barred ? <p className="mute">{p.state === 'suspended' ? 'They keep these for the day they come back.' : 'They have none.'}</p> : null}
              {places.map((m) => (
                <SelectField key={m.id} label={m.name} disabled={locked || busy || barred} value={p.grants[m.id] ?? ''} empty={m.id !== '*' && p.grants['*'] ? `As in ${name('*')}` : 'No role'} options={d.roles.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => void role(m.id, v)} />
              ))}
            </section>
          )}
          {may ? (
            <section>
              <h3>About them</h3>
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (unread(until)) return
                  void run(() => api<People>('/people/person', { method: 'PATCH', body: { pattern: p.pattern, ...(called_ !== (p.name ?? '') ? { name: called_ } : {}), ...(note !== p.note ? { note } : {}), ...(ends !== (p.ends?.slice(0, 10) ?? '') ? { ends: ends || null } : {}) } }), 'Saved.')
                }}
              >
                <TextField label="Name" value={called_} maxLength={60} onText={setCalled} />
                <Until box={until} label="Access until" value={ends} onText={setEnds} note="Until that day is over in India. Empty: without an end." />
                <TextField label="A note for the other owners" value={note} maxLength={300} onText={setNote} />
                <div>
                  <button type="submit" className="btn" disabled={busy || !changed}>
                    Save
                  </button>
                </div>
              </form>
            </section>
          ) : null}
          {may && !domain && p.state === 'active' ? (
            <section>
              <h3>Invitation</h3>
              {p.letter ? <p className={p.letter.state === 'refused' || p.letter.state === 'failed' ? 'bad' : 'mute'}>The last letter to them {LETTER[p.letter.state] ?? p.letter.state}, {when(p.letter.at)}.</p> : null}
              {mail ? null : <p className="mute">This server sends no e-mail yet.</p>}
              {link ? (
                <div className="stack" role="status">
                  <TextField label="A link that works once" readOnly value={link.link} onFocus={(e) => e.target.select()} note={`Give it only to them, by a way you trust: whoever opens it comes in as ${p.pattern}. Until ${when(link.until)}. It is not shown again.`} />
                  <div>
                    <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(link.link).then(() => toast('Copied.'), () => toast({ text: 'This browser does not allow it. Mark the link and copy it yourself.', bad: true }))}>
                      Copy the link
                    </button>
                  </div>
                </div>
              ) : (
                <div className="line">
                  {mail ? (
                    <button type="button" className="btn" disabled={busy} onClick={() => { setBusy(true); void makeLink(true).catch((e: unknown) => setWrong(words(e))).finally(() => setBusy(false)) }}>
                      {p.letter ? 'Send it once more' : 'Send an invitation'}
                    </button>
                  ) : null}
                  {me.everywhere.length === RIGHTS.length && !p.known ? (
                    <button type="button" className="btn" disabled={busy} onClick={() => setSure('link')}>
                      Make a link to pass on
                    </button>
                  ) : null}
                </div>
              )}
            </section>
          ) : null}
          {may ? (
            <section>
              <h3>Access</h3>
              <div className="line">
                {barred ? (
                  <button type="button" className="btn" disabled={busy} onClick={() => void run(() => api<People>('/people/suspend', { method: 'POST', body: { pattern: p.pattern, on: false } }), p.state === 'refused' ? 'They may ask again, or be added.' : `${called(p)} can come in again.`)}>
                    {p.state === 'refused' ? 'Take back the refusal' : 'Bring them back'}
                  </button>
                ) : (
                  <button type="button" className="btn danger" disabled={busy} onClick={() => setSure('suspend')}>
                    Suspend
                  </button>
                )}
                {p.second && me.everywhere.length === RIGHTS.length ? (
                  <button type="button" className="btn" disabled={busy} onClick={() => setSure('second')}>
                    Take away their second step
                  </button>
                ) : null}
                {Object.keys(p.grants).length || barred || p.ends ? (
                  <button type="button" className="btn danger" disabled={busy} onClick={() => setSure('remove')}>
                    Take off the list
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}
          {d.everywhere ? (
            <section>
              <h3>What was done</h3>
              <Loaded got={history}>
                {({ items }) =>
                  items.length ? (
                    <ol>
                      {items.map((l) => (
                        <li key={l.id}>
                          {l.line}
                          <br />
                          <span className="mute small">
                            {when(l.at)}
                            {l.museum ? `, ${name(l.museum)}` : ''}
                            {l.by ? `, ${l.by}` : ''}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mute">Nothing yet.</p>
                  )
                }
              </Loaded>
            </section>
          ) : null}
        </div>
      </SidePanel>
      {sure === 'suspend' ? (
        <Sure title={`Suspend ${called(p)}?`} yes="Suspend" danger onClose={() => setSure(null)} onYes={async () => done(await api<People>('/people/suspend', { method: 'POST', body: { pattern: p.pattern, on: true } }), `${called(p)} is suspended.`)}>
          <p>{domain ? 'Everybody who comes in only through this domain is' : 'They are'} signed out at once, with every program they allowed. Their roles are kept, and you can bring them back.</p>
        </Sure>
      ) : null}
      {sure === 'remove' ? (
        <Sure
          title={`Take ${called(p)} off the list?`}
          yes="Take off"
          danger
          onClose={() => setSure(null)}
          onYes={async () => {
            done(await api<People>(path(['people', 'person'], { pattern: p.pattern }), { method: 'DELETE' }), `${called(p)} is off the list.`)
            onClose()
          }}
        >
          <p>Every role given here is taken away, and they are signed out at once. What they did stays in the log. They can ask for access again; to keep somebody out, suspend them.</p>
          {p.shared || p.through ? <p>They can still come in through {p.through ?? 'the museums’ own list'}. To keep them out, suspend them.</p> : null}
        </Sure>
      ) : null}
      {sure === 'second' ? (
        <Sure title={`Take away the second step of ${called(p)}?`} yes="Take it away" danger onClose={() => setSure(null)} onYes={async () => done(await api<People>('/people/second/off', { method: 'POST', body: { pattern: p.pattern } }), 'Their second step was taken away.')}>
          <p>Only for somebody who has lost both their phone and their recovery codes. Make sure that it is they who ask, by a call or face to face: after this, Google or a password is enough to come in as them. They get a letter, and it is written down.</p>
        </Sure>
      ) : null}
      {sure === 'link' ? (
        <Sure title="Make a link to pass on?" yes="Make the link" onClose={() => setSure(null)} onYes={() => makeLink(false)}>
          <p>For somebody whom letters do not reach. Whoever opens it chooses the password of {p.pattern} and comes in as them, so be sure whom you give it to. That you made it is written down.</p>
        </Sure>
      ) : null}
    </>
  )
}
