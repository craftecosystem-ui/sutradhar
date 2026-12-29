'use client'
/** Has a maker's recording written down by a company's computer. It says before what is sent, to whom, and what it costs; the words come into the field, for a person to correct and keep. */
import { useState } from 'react'
import type { Heard, PaidOffer } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Loaded } from '../../controls/State'
import { api, words } from '../../lib/api'

import { useGet } from '../../lib/useGet'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function WriteDown({ at, has, onWords, onClose }: { at: string; /** Something is written there already. */ has: boolean; onWords: (text: string) => void; onClose: () => void }) {
  const got = useGet<PaidOffer>(at + '/listen')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const o = got.data
  const go = async () => {
    setBusy(true)
    setWrong('')
    try {
      const r = await api<Heard>(at + '/listen', { method: 'POST', body: { most: o!.rupees } })
      if (r.text) return onWords(r.text)
      setWrong('No words were heard in it.')
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  return (
    <Dialog title="Have it written down" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !o?.ok} onClick={() => void go()}>{busy ? 'One moment' : o?.ok ? `Send it, for at most ${rupees(o.rupees)}` : 'Send it'}</button>}>
      <Loaded got={got}>{(x) => (x.ok ? <p>{x.sends} The maker has agreed to this.</p> : <p>{x.why} You can write the words down by hand.</p>)}</Loaded>
      <p className="s">Listen to it and correct the words before you keep them.{has ? ' They take the place of what stands in the field now.' : ''}</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
