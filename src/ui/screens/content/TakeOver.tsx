'use client'
/** "I take over": a person has a record to themselves, as far as agents go. They are told, and what they send for it waits as a proposal. */
import { useState } from 'react'
import Link from 'next/link'
import type { Hold } from '../../../shared/types'
import { Icon } from '../../controls/icons'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { may, mayWork, useMe } from '../../lib/me'
import { recordHref } from '../../lib/museum'
import { refresh, useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

interface At { museum: string; type: string; id: string; exhibition: string | null }
function useHold(museum: string) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const put = async (at: Omit<At, 'museum'>, on: boolean) => {
    setBusy(true)
    try {
      await api(path(['museums', museum, 'holds', at.type, at.id], { exhibition: at.exhibition }), { method: on ? 'PUT' : 'DELETE', ...(on ? { body: {} } : {}) })
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    refresh(path(['museums', museum, 'records', at.type, at.id]))
    refresh(path(['museums', museum, 'holds']))
    setBusy(false)
  }
  return { busy, put }
}
/** The button, as long as nobody has it. */
export function TakeOver({ museum, type, id, exhibition, hold, className = 'btn quiet' }: At & { hold: Hold | null; className?: string }) {
  const me = useMe(), { busy, put } = useHold(museum)
  if (hold || !mayWork(me, museum)) return null
  return <button type="button" className={className} disabled={busy} onClick={() => void put({ type, id, exhibition }, true)}><Icon name="lock" size={18} />Take over</button>
}
/** Who has it, said above the record. */
export function HeldBy({ museum, type, id, exhibition, hold }: At & { hold: Hold | null }) {
  const me = useMe(), { busy, put } = useHold(museum)
  if (!hold) return null
  const mine = hold.by === me.person.email
  return (
    <div className="line panel takenover" role="status">
      <Icon name="lock" size={18} />
      <span className="grow wrap">{mine ? 'You have taken this over' : `${hold.byName ?? hold.by} has taken this over`}, {when(hold.at)}. What an agent sends for it waits as a proposal.</span>
      {mine || may(me, museum, 'publish') ? <button type="button" className="btn small" disabled={busy} onClick={() => void put({ type, id, exhibition }, false)}>Let it go</button> : null}
    </div>
  )
}
/** All of a museum, beside its agents. Without any there is nothing to show. */
export function AllHeld({ museum }: { museum: string }) {
  const me = useMe(), { busy, put } = useHold(museum)
  const items = useGet<{ items: Hold[] }>(path(['museums', museum, 'holds'])).data?.items ?? []
  if (!items.length) return null
  return (
    <section className="stack tight" aria-labelledby="held-all">
      <h2 id="held-all">Taken over by people</h2>
      <p className="s">What agents send for these waits as a proposal, whatever else they may do.</p>
      <ul className="plain rows">
        {items.map((h) => (
          <li key={`${h.record.type}/${h.record.exhibition ?? ''}/${h.record.id}`} className="line">
            <span className="grow wrap"><Link className="rowlink" prefetch={false} href={recordHref(museum, h.record.type, h.record.id, h.record.exhibition ?? null)}>{h.title}</Link><br /><span className="s">{h.by === me.person.email ? 'You' : (h.byName ?? h.by)}, {when(h.at)}</span></span>
            {h.by === me.person.email || may(me, museum, 'publish') ? <button type="button" className="btn small" disabled={busy} aria-label={`Let it go: ${h.title}`} onClick={() => void put({ type: h.record.type, id: h.record.id, exhibition: h.record.exhibition ?? null }, false)}>Let it go</button> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
