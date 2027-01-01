'use client'
/** What the keys of a museum, of all museums and of one person have in common: a card for each company, the dialogs for a key and for the limit, and the money of this month. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Money, MyService, Spending } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { TextField } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { NumberField } from '../../controls/NumberField'
import { useToast } from '../../controls/Toast'
import { ApiError, words } from '../../lib/api'
import { rupees } from '../../lib/services'
import { count } from '../../lib/when'

type Company = Pick<MyService, 'id' | 'name' | 'sends' | 'looks' | 'from'> & { key: { last4: string } | null; /** What is often taken for a key and is none. */ not?: string }
export const NoSeal = () => <p role="alert">This server cannot keep a key safe yet: SUTRADHAR_SEAL is not set.</p>

/** `can`: keys may be entered and taken away here. `now`: whose key there is. `more`: what else is said of the company. `gone`: what happens without this key. */
export function KeyCards<X extends Company>({ items, can, now, more, add = () => 'Add a key', gone, onKey, onAway }: {
  items: X[]; can: boolean; now: (x: X) => string; more?: (x: X) => ReactNode; add?: (x: X) => string; gone: (x: X) => string
  onKey: (x: X, key: string) => Promise<void>; onAway: (x: X) => Promise<void>
}) {
  const toast = useToast()
  const [give, setGive] = useState<X | null>(null)
  const [end, setEnd] = useState<X | null>(null)
  // the button that took a key away goes with the key: the focus then goes to the one that adds another
  const list = useRef<HTMLUListElement>(null), took = useRef('')
  useEffect(() => {
    if (end || !took.current) return
    list.current?.querySelector<HTMLElement>(`[data-company="${took.current}"] button`)?.focus()
    took.current = ''
  }, [end])
  return (
    <>
      <ul className="plain companies" ref={list}>
        {items.map((x) => (
          <li key={x.id} data-company={x.id}>
            <h3>{x.name}</h3>
            <p className="s">{now(x)}</p>
            <p>{x.sends}</p>
            {more?.(x)}
            {can ? (
              <div className="line">
                <button type="button" className="btn" aria-label={`${x.key ? 'Change the key' : 'Add a key'} of ${x.name}`} onClick={() => setGive(x)}>{x.key ? 'Change the key' : <><Icon name="plus" size={18} />{add(x)}</>}</button>
                {x.key ? <button type="button" className="btn danger" aria-label={`Take the key of ${x.name} away`} onClick={() => setEnd(x)}>Take it away</button> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {give ? <GiveKey x={give} onClose={() => setGive(null)} onSave={async (k) => { await onKey(give, k); toast(`${give.name} accepts the key.`) }} /> : null}
      {end ? (
        <Sure title={`Take the key of ${end.name} away?`} yes="Take it away" danger onClose={() => setEnd(null)} onYes={async () => { await onAway(end); took.current = end.id; toast('The key is gone from here.') }}>
          <p>{gone(end)} End the key at the company too if somebody may have seen it.</p>
        </Sure>
      ) : null}
    </>
  )
}
function GiveKey({ x, onSave, onClose }: { x: Company; onSave: (key: string) => Promise<void>; onClose: () => void }) {
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ text: string; field: boolean } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const save = async () => {
    const key = secret.trim()
    if (!key || busy) return
    setBusy(true)
    setWrong(null)
    // sent once and not kept, also when it is refused
    setSecret('')
    try {
      await onSave(key)
      onClose()
    } catch (e) {
      setWrong({ text: words(e), field: e instanceof ApiError && e.field === 'key' })
      setBusy(false)
      box.current?.querySelector('input')?.focus()
    }
  }
  return (
    <Dialog title={`A key from ${x.name}`} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !secret.trim()} onClick={() => void save()}>{busy ? 'The key is tried' : 'Try it and keep it'}</button>}>
      <p>{x.sends}</p>
      {x.not ? <p>{x.not}</p> : null}
      <div ref={box}>
        <TextField data-first must type="password" autoComplete="off" spellCheck={false} label="Key" value={secret} readOnly={busy} note={`It looks like ${x.looks}. It is tried once, kept locked, and never shown again.`} wrong={wrong?.field ? wrong.text : undefined} onText={setSecret} />
      </div>
      <p><a className="btn small" href={x.from} target="_blank" rel="noreferrer">Get a key at {x.name}<Icon name="out" size={18} /></a></p>
      <div role="alert" className="bad bold">{wrong && !wrong.field ? wrong.text : ''}</div>
    </Dialog>
  )
}
export function Limit({ now, children, onSave, onClose }: { now: number | null; children?: ReactNode; onSave: (n: number) => Promise<void>; onClose: () => void }) {
  const [n, setN] = useState<number | undefined>(now ?? undefined)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const save = async () => {
    if (!n) return setWrong('Say how much it may cost in a month.')
    setBusy(true)
    try {
      await onSave(n)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="At most in a month" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void save()}>Save</button>}>
      {children}
      <NumberField label="Rupees (₹)" value={n} min={1} max={10_000_000} step={100} onValue={(v) => setN(typeof v === 'number' ? v : undefined)} />
      <p className="s">It stops after the answer that reaches this, so a month can cost a little more.</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
/** `mine`: one person's own money, not a museum's. */
export function Spent({ money: m, by, mine, onChange }: { money: Omit<Money, 'all'> & Partial<Pick<Money, 'all'>>; by?: Spending['by']; mine?: boolean; onChange?: () => void }) {
  const used = m.spent + m.held, full = m.limit !== null && used >= m.limit
  return (
    <div className="panel stack tight">
      <div className="line">
        <span className="grow"><b className="big num">{rupees(m.spent)}</b> {m.limit === null ? 'this month. No limit is set, so nothing that costs money begins.' : `of ${rupees(m.limit)} this month`}</span>
        {onChange ? <button type="button" className={'btn small' + (mine && m.limit === null ? ' main' : '')} onClick={onChange}>{m.limit === null ? 'Set a limit' : 'Change the limit'}</button> : null}
      </div>
      {m.limit ? <div className="spentbar" aria-hidden="true"><i data-full={full || undefined} style={{ inlineSize: `${Math.min(100, (used / m.limit) * 100)}%` }} /></div> : null}
      <p className="s">
        {full ? `The limit is reached: nothing more begins${mine ? ' with your keys' : ''} until next month or a higher limit. ` : ''}
        {m.held ? `${rupees(m.held)} is kept aside for work under way. ` : ''}
        {m.all ? `All museums together: ${rupees(m.all.spent)}${m.all.limit === null ? ', without a limit' : ` of ${rupees(m.all.limit)}`}. ` : ''}
        Worked out with {rupees(m.rupeesPerDollar)} for a dollar; the bill of the company counts.
      </p>
      {by?.length ? (
        <ul className="plain rows" aria-label="Where it went this month">
          {by.map((b) => <li key={b.use + b.service + b.model} className="line spentrow"><span className="grow">{b.model}</span><span className="s">{count(b.calls, 'call')}</span><b className="num">{rupees(b.rupees)}</b></li>)}
        </ul>
      ) : null}
    </div>
  )
}
