'use client'
/** Programs that work in this museum while nobody is there. Only owners see this, and only they make one. */
import { useState } from 'react'
import type { ConnectionLimits, Helper, HelperBody, HelperMade, Helpers, Manifest } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { LongField, SelectField, TextField } from '../controls/Field'
import { Icon } from '../controls/icons'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { refresh, useGet } from '../lib/useGet'
import { dayOf, when } from '../lib/when'
import { ALL, keptTo, LimitsPart } from './LimitsPart'

export function HelpersPart({ museum, address }: { museum: string; address: string }) {
  return may(useMe(), museum, 'people') ? <Part museum={museum} address={address} /> : null
}
function Part({ museum, address }: { museum: string; address: string }) {
  const at = path(['museums', museum, 'helpers']), got = useGet<Helpers>(at), toast = useToast()
  const [open, setOpen] = useState(false)
  const [end, setEnd] = useState<Helper | null>(null)
  return (
    <section aria-labelledby="helpers" className="stack">
      <h2 id="helpers">Helpers without a person</h2>
      <p>A program of yours that works by itself, say every night. It reads this museum and proposes; a person takes or refuses. It works in your name, and ends when you are no longer an owner here.</p>
      <Loaded got={got} what="Reading the helpers">
        {({ items }) => (
          <div className="rows">
            {items.map((h) => (
              <div key={h.id} className="line setat">
                <span className="grow">
                  <span className="bold">{h.name}</span>
                  <br />
                  <span className="mute small">
                    {h.scopes.includes('propose') ? 'Reads and proposes' : 'Reads'}. {keptTo({ ...h, museums: null }, (x) => x)} By {h.by}, {dayOf(h.at)}. {h.lastUsed ? 'Last used ' + when(h.lastUsed) : 'Never used'}.
                  </span>
                </span>
                <button type="button" className="btn" aria-label={'End ' + h.name} onClick={() => setEnd(h)}>
                  End
                </button>
              </div>
            ))}
          </div>
        )}
      </Loaded>
      <div className="line">
        <button type="button" className="btn" onClick={() => setOpen(true)}>
          <Icon name="plus" size={18} />
          Make a helper
        </button>
      </div>
      {open ? <Make museum={museum} address={address} onClose={() => { setOpen(false); refresh(at) }} /> : null}
      {end ? (
        <Sure title={`End ${end.name}?`} yes="End it" danger onClose={() => setEnd(null)} onYes={async () => { await api(path(['museums', museum, 'helpers', end.id]), { method: 'DELETE' }); refresh(at); toast(`${end.name} has ended.`) }}>
          <p>It can do nothing here from now on. What it proposed stays.</p>
        </Sure>
      ) : null}
    </section>
  )
}
/** To be taken over into the program, with one press each. */
function Give({ label, value }: { label: string; value: string }) {
  const toast = useToast()
  return (
    <div className="line end">
      <TextField className="grow" label={label} readOnly value={value} autoComplete="off" spellCheck={false} />
      <button type="button" className="btn" aria-label={`Copy: ${label}`} onClick={() => void navigator.clipboard.writeText(value).then(() => toast('Copied.'), () => toast({ text: 'The browser did not allow it. Mark the words and copy them.', bad: true }))}><Icon name="copy" size={18} />Copy</button>
    </div>
  )
}
function Make({ museum, address, onClose }: { museum: string; address: string; onClose: () => void }) {
  const about = useGet<Manifest>(path(['museums', museum, 'manifest'])).data
  const [name, setName] = useState('')
  const [how, setHow] = useState<HelperBody['how']>('propose')
  const [key, setKey] = useState('')
  const [limits, setLimits] = useState<ConnectionLimits>(ALL)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [made, setMade] = useState<HelperMade | null>(null)
  const langs = about?.languages.filter((l) => about.types.some((t) => t.fields.some((f) => f.translations?.languages.includes(l.id)))) ?? []
  const save = async () => {
    setBusy(true)
    setWrong('')
    try {
      setMade(await api<HelperMade>(path(['museums', museum, 'helpers']), { method: 'POST', body: { name, how, types: limits.types, langs: limits.langs, key: key.trim() || null } satisfies HelperBody }))
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  if (made) return (
    <Dialog title={`${made.name} is made`} onClose={onClose} foot={<button type="button" className="btn main" onClick={onClose}>I have kept it</button>}>
      <p>Give these to your program. {made.secret ? 'The word is shown only this once: keep it where passwords are kept, never in a file others can read.' : 'It signs with the private key that you kept.'}</p>
      <Give label="Address" value={address} />
      <Give label="Client id" value={made.id} />
      {made.secret ? <Give label="Client secret" value={made.secret} /> : null}
    </Dialog>
  )
  return (
    <Dialog title="Make a helper" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !name.trim()} onClick={() => void save()}>{busy ? 'One moment' : 'Make it'}</button>}>
      <TextField data-first must label="Name" value={name} maxLength={60} note="It stands beside everything it proposes." onText={setName} />
      <SelectField label="What it does" value={how} options={[{ value: 'propose', label: 'Reads and proposes' }, { value: 'read', label: 'Only reads' }]} onPick={setHow} />
      {how === 'propose' && about ? <LimitsPart choices={{ museums: [{ id: museum, name: '', types: about.types }], langs }} value={limits} busy={busy} onChange={setLimits} /> : null}
      <LongField label="Public key" value={key} rows={4} spellCheck={false} note="The safer way: your program makes a pair of keys and signs with the private one, which nobody else sees. Leave it empty to get a secret word instead." onText={setKey} />
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
