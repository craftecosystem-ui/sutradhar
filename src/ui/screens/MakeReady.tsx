'use client'
/** What an agent can make ready, by hand: a publication or a wish for other rules, for somebody else to look at and press. */
import { useState } from 'react'
import type { PreparedNow } from '../../shared/types'
import { DateTimeField, unread } from '../controls/DateField'
import { Dialog } from '../controls/Dialog'
import { LongField, TextField, Tick } from '../controls/Field'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { refresh } from '../lib/useGet'
import { count, tonight } from '../lib/when'

const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
export type Ready = { kind: 'publication'; ids: number[]; note: string } | { kind: 'rules'; on: string[]; says: string[] }
export function MakeReady({ museum, what, onClose, onMade }: { museum: string; what: Ready; onClose: () => void; onMade?: () => void }) {
  const toast = useToast()
  const [note, setNote] = useState(what.kind === 'publication' ? what.note : '')
  const [timed, setTimed] = useState(false)
  const [at, setAt] = useState(() => local(tonight()))
  const [why, setWhy] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const go = async () => {
    if (timed && unread()) return setWrong('The day or the hour cannot be read: the field says why.')
    const wished = timed ? new Date(at) : null
    if (wished && !(wished.getTime() > Date.now())) return setWrong('Choose a time that is still to come.')
    setBusy(true)
    setWrong('')
    try {
      await api<PreparedNow>(path(['museums', museum, 'prepared']), { method: 'POST', body: { kind: what.kind, why, ...(what.kind === 'rules' ? { on: what.on } : { ids: what.ids, note: note.trim(), ...(wished ? { wished: wished.toISOString() } : {}) }) } })
      refresh(path(['museums', museum, 'prepared']))
      toast(what.kind === 'rules' ? 'Sent. The rules stay as they are until an owner sets them.' : 'Made ready. Nothing goes out until somebody presses Publish.')
      onMade?.()
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={what.kind === 'rules' ? 'Ask for other rules' : `Make ${count(what.ids.length, 'change')} ready`} fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !why.trim()} onClick={() => void go()}>{busy ? 'Sending' : what.kind === 'rules' ? 'Ask an owner' : 'Make ready'}</button>}>
      {what.kind === 'rules' ? <ul>{what.says.map((x) => <li key={x}>{x}</li>)}</ul> : (
        <>
          <p>It waits on this page for somebody who may publish. They look at it and press.</p>
          <TextField label="What it is called" value={note} maxLength={200} onText={setNote} />
          <Tick label="At a certain time" checked={timed} onFlip={setTimed} />
          {timed ? <DateTimeField label="On show from" value={at} onText={setAt} min={local(new Date()).slice(0, 10)} /> : null}
        </>
      )}
      <LongField label="Why" note="For the person who decides." must rows={3} maxLength={2000} value={why} onText={setWhy} />
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
