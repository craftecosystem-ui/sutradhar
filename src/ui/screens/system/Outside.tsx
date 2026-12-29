'use client'
import { useState } from 'react'
import type { AgentHook, AgentHooks, Hook, HookEvent, ReadKey } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { TextField, Tick } from '../../controls/Field'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { useDoor } from '../../lib/door'
import { may, useMe } from '../../lib/me'
import { refresh, useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

const EVENTS: [HookEvent, string][] = [['published', 'Something is published'], ['comment', 'A comment comes in'], ['enquiry', 'An enquiry comes in']]
export function Outside({ museum }: { museum: string }) {
  const owner = may(useMe(), museum, 'people')
  return (
    <section aria-labelledby="pr" className="stack">
      <h2 id="pr">For programmers</h2>
      {owner ? <Inside museum={museum} /> : <p>An owner makes the keys.</p>}
    </section>
  )
}
function Inside({ museum }: { museum: string }) {
  const toast = useToast()
  const door = useDoor()
  const kAt = path(['museums', museum, 'read-keys'])
  const hAt = path(['museums', museum, 'hooks'])
  const keys = useGet<{ items: ReadKey[] }>(kAt)
  const hooks = useGet<{ items: Hook[] }>(hAt)
  const [open, setOpen] = useState<'key' | 'hook' | null>(null)
  const [secret, setSecret] = useState<{ title: string; text: string; value: string } | null>(null)
  const [end, setEnd] = useState<Ending | null>(null)
  const address = door.address ? `${door.address}/api/v1/museums/${encodeURIComponent(museum)}/records` : ''
  const copy = (v: string) => void navigator.clipboard.writeText(v).then(() => toast('Copied.'), () => toast('The browser did not allow it. Mark it and copy it.'))
  return (
    <>
      <div className="line end">
        <TextField grows className="grow" label="Read this museum from elsewhere" readOnly value={address} note={address ? 'What is published, with a key of this museum. ?type= says which kind.' : 'The server does not know its own address yet (SUTRADHAR_ADDRESS).'} />
        <button type="button" className="btn" disabled={!address} aria-label="Copy the address for reading" onClick={() => copy(address)}>
          Copy
        </button>
      </div>
      <Loaded got={keys} what="Reading the keys">
        {({ items }) => (
          <div className="rows">
            {items.map((k) => (
              <div key={k.id} className="line" style={{ padding: '10px 0' }}>
                <span className="grow wrap">
                  <b>{k.name}</b>, ends in {k.last4}
                  <br />
                  <span className="mute small">
                    {k.by}, {when(k.at)}. {k.lastUsed ? 'Last used ' + when(k.lastUsed) : 'Never used'}.
                  </span>
                </span>
                <button type="button" className="btn small" aria-label={'End the key ' + k.name} onClick={() => setEnd({ title: `End the key “${k.name}”?`, text: 'What reads the museum with it stops at once.', at: path(['museums', museum, 'read-keys', k.id]), list: kAt })}>
                  End it
                </button>
              </div>
            ))}
            {!items.length ? <p className="mute">No key yet.</p> : null}
          </div>
        )}
      </Loaded>
      <h3>Tell another system</h3>
      <Loaded got={hooks} what="Reading who is told">
        {({ items }) => (
          <div className="rows">
            {items.map((h) => (
              <div key={h.id} className="line" style={{ padding: '10px 0' }}>
                <span className="grow wrap">
                  <b>{h.url}</b>
                  <br />
                  <span className="mute small">
                    {h.events.map((e) => EVENTS.find((x) => x[0] === e)?.[1] ?? e).join(', ')}. {h.lastAt ? `Last told ${when(h.lastAt)}: ${h.lastSaid ?? 'no answer'}.` : 'Nothing told yet.'}
                  </span>
                  {h.off ? <span className="bad bold"> Given up after thirty failures. Remove it and add it again.</span> : null}
                </span>
                <button type="button" className="btn small" aria-label={'Stop telling ' + h.url} onClick={() => setEnd({ title: 'Stop telling this system?', text: h.url, at: path(['museums', museum, 'hooks', h.id]), list: hAt })}>
                  Stop it
                </button>
              </div>
            ))}
            {!items.length ? <p className="mute">Nobody is told.</p> : null}
          </div>
        )}
      </Loaded>
      <Programs museum={museum} onEnd={setEnd} />
      <div className="line">
        <button type="button" className="btn" onClick={() => setOpen('key')}>
          Make a key
        </button>
        <button type="button" className="btn" onClick={() => setOpen('hook')}>
          Tell another system
        </button>
      </div>
      {open === 'key' ? <NewKey onClose={() => setOpen(null)} onMake={async (name) => { const a = await api<{ key: ReadKey; secret: string }>(kAt, { method: 'POST', body: { name } }); refresh(kAt); setSecret({ title: 'The new key', text: 'Send it as “Authorization: Bearer” followed by the key. It is shown only now.', value: a.secret }) }} /> : null}
      {open === 'hook' ? <NewHook onClose={() => setOpen(null)} onMake={async (url, events) => { const a = await api<{ hook: Hook; secret: string }>(hAt, { method: 'POST', body: { url, events } }); refresh(hAt); setSecret({ title: 'The secret of this address', text: 'With it the other system proves that a message is from here (x-sutradhar-signature). It is shown only now.', value: a.secret }) }} /> : null}
      {secret ? (
        <Dialog title={secret.title} onClose={() => setSecret(null)} foot={<button type="button" className="btn main" onClick={() => copy(secret.value)}>Copy</button>}>
          <p>{secret.text}</p>
          <TextField data-first label="Secret" readOnly value={secret.value} />
        </Dialog>
      ) : null}
      {end ? (
        <Sure title={end.title} yes="End it" danger onClose={() => setEnd(null)} onYes={async () => { await api(end.at, { method: 'DELETE' }); refresh(end.list); toast('Ended.') }}>
          <p className="wrap">{end.text}</p>
        </Sure>
      ) : null}
    </>
  )
}
interface Ending { title: string; text: string; at: string; list: string }
const NEWS: Record<string, string> = { 'proposals.decided': 'A proposal is decided', 'point.made': 'A point is made', 'job.moved': 'A job has moved on', 'museum.published': 'Something is published' }
const WHY: Record<NonNullable<AgentHook['lastError']>, string> = { connection_refused: 'it could not be reached', timeout: 'it took too long', tls_error: 'its certificate is not right', http_4xx: 'it refused', http_5xx: 'it has a fault', challenge_failed: 'it did not agree' }
/** Programs of agents that have asked for events at an address of their own. */
function Programs({ museum, onEnd }: { museum: string; onEnd: (e: Ending) => void }) {
  const at = path(['museums', museum, 'agent-hooks']), got = useGet<AgentHooks>(at), toast = useToast()
  const [busy, setBusy] = useState(false)
  const flip = async (on: boolean) => {
    setBusy(true)
    try { await api<AgentHooks>(at, { method: 'PUT', body: { on } }); refresh(at) } catch (e) { toast({ text: words(e), bad: true }) }
    setBusy(false)
  }
  return (
    <>
      <h3>Tell programs of agents</h3>
      <Loaded got={got} what="Reading who is told">
        {({ on, items }) => (
          <div className="rows">
            <Tick label="Connected programs may have events sent to them" note="Each address has to agree first. It is told what happened, in a sentence." checked={on} disabled={busy} onFlip={(v) => void flip(v)} />
            {items.map((h) => (
              <div key={h.id} className="line" style={{ padding: '10px 0' }}>
                <span className="grow wrap">
                  <b>{h.client}</b>, {h.url}
                  <br />
                  <span className="mute small">
                    {NEWS[h.event] ?? h.event}. {h.lastAt ? `Last told ${when(h.lastAt)}.` : 'Nothing told yet.'} Ends {when(h.until)}, unless the program asks again.
                  </span>
                  {h.lastError ? <span className="bad bold"> Not told: {WHY[h.lastError]}.</span> : null}
                </span>
                <button type="button" className="btn small" aria-label={`Stop telling ${h.client} at ${h.url}`} onClick={() => onEnd({ title: 'Stop telling this program?', text: h.url, at: path(['museums', museum, 'agent-hooks', h.id]), list: at })}>
                  Stop it
                </button>
              </div>
            ))}
            {on && !items.length ? <p className="mute">Nobody is told.</p> : null}
          </div>
        )}
      </Loaded>
    </>
  )
}
function useMake(onClose: () => void) {
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const go = async (f: () => Promise<void>) => {
    setBusy(true)
    setWrong('')
    try {
      await f()
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return { busy, wrong, go }
}
function NewKey({ onMake, onClose }: { onMake: (name: string) => Promise<void>; onClose: () => void }) {
  const { busy, wrong, go } = useMake(onClose)
  const [name, setName] = useState('')
  return (
    <Dialog title="Make a key" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !name.trim()} onClick={() => void go(() => onMake(name.trim()))}>{busy ? 'One moment' : 'Make it'}</button>}>
      <TextField data-first must label="What is it for" value={name} maxLength={80} wrong={wrong} note="So that you know later which one to end." onText={setName} />
    </Dialog>
  )
}
function NewHook({ onMake, onClose }: { onMake: (url: string, events: HookEvent[]) => Promise<void>; onClose: () => void }) {
  const { busy, wrong, go } = useMake(onClose)
  const [url, setUrl] = useState('')
  const [on, setOn] = useState<HookEvent[]>(['published'])
  return (
    <Dialog title="Tell another system" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !url.trim() || !on.length} onClick={() => void go(() => onMake(url.trim(), on))}>{busy ? 'One moment' : 'Add it'}</button>}>
      <TextField data-first must label="Its address" type="url" placeholder="https://" value={url} wrong={wrong} note="It is told what happened and which record, not what is in it." onText={setUrl} />
      <fieldset className="stack tight">
        <legend className="bold">When</legend>
        {EVENTS.map(([e, t]) => (
          <Tick key={e} label={t} checked={on.includes(e)} onFlip={(v) => setOn(v ? [...on, e] : on.filter((x) => x !== e))} />
        ))}
      </fieldset>
    </Dialog>
  )
}
