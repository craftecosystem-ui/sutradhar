'use client'
/** A sound from a description, into the library. */
import { useState } from 'react'
import type { KeptSound, PaidOffer } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { LongField, Tick } from '../../controls/Field'
import { Slider } from '../../controls/Slider'
import { Loaded } from '../../controls/State'
import { api, path, words } from '../../lib/api'
import { count } from '../../lib/when'
import { useGet, useLate } from '../../lib/useGet'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function MakeSound({ museum, onMade, onClose }: { museum: string; onMade: (file: string) => void; onClose: () => void }) {
  const [text, setText] = useState('')
  const [seconds, setSeconds] = useState(5)
  const [loop, setLoop] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const late = useLate(String(seconds)), got = useGet<PaidOffer>(path(['museums', museum, 'effects'], { seconds: late })), o = late === String(seconds) ? got.data : undefined
  const go = async () => {
    setBusy(true)
    setWrong('')
    try {
      onMade((await api<KeptSound>(path(['museums', museum, 'effects']), { method: 'POST', body: { text: text.trim(), seconds, loop, most: o!.rupees } })).file)
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="Make a sound" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !o?.ok || !text.trim()} onClick={() => void go()}>{busy ? 'One moment' : o?.ok ? `Make it, for at most ${rupees(o.rupees)}` : 'Make it'}</button>}>
      <LongField label="What is heard" value={text} maxLength={400} placeholder="A hammer on a brass bowl, slowly, in a small workshop" note="Best described in English." onText={setText} />
      <Slider label="How long" min={1} max={30} value={seconds} say={(v) => count(v, 'second')} onValue={setSeconds} />
      <Tick label="It can be played again and again without a gap" checked={loop} onFlip={setLoop} />
      <Loaded got={got}>{(x) => (x.ok ? <p className="s">{x.sends}</p> : <p>{x.why}</p>)}</Loaded>
      <p className="s">It lies in the files then, marked as made by a machine. Visitors hear it only where you put it.</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
