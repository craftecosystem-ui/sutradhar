'use client'
import { LookOnly } from '../shell/LookOnly'
import { useState } from 'react'
import type { BinItem, BinKind } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { refresh, useGet } from '../lib/useGet'
import { when } from '../lib/when'
import { arrange, moment } from '../../shared/order'
import { Pill } from '../controls/Select'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual, type Way } from '../shell/Order'

const KIND: Record<BinKind, string> = { file: 'File', exhibition: 'Exhibition', story: 'Story', task: 'Task', copy: 'Safety copy', comment: 'Comment', print: 'Print', enquiry: 'Order or enquiry' }
const BACK: Partial<Record<BinKind, string>> = { exhibition: ' It is hidden until you show it.', print: ' It waits to be looked at again.' }

export const GONE: Way[] = [{ key: 'made', name: 'Deleted', ...TIME }, { key: 'name', name: 'Name', ...NAME }, { key: 'by', name: 'By whom', ...NAME }, { key: 'kind', name: 'Kind' }]
/** What was deleted. `kinds`: only these, where a screen shows only these; the whole bin stands on System. */
export function BinList({ museum, kinds, onBack }: { museum: string; kinds?: readonly BinKind[]; onBack: () => void }) {
  const toast = useToast()
  const key = path(['museums', museum, 'bin'])
  const got = useGet<{ items: BinItem[] }>(key)
  const [busy, setBusy] = useState('')
  const [ask, setAsk] = useState<BinItem | null>(null)
  const by = useList('bin', 'kind', null), { sort, down } = by.said
  const back = async (x: BinItem) => {
    setBusy(x.id)
    try {
      await api(path(['museums', museum, 'bin', x.id, 'restore']), { method: 'POST', body: {} })
      toast(`“${x.title}” is back.${BACK[x.kind] ?? ''}`)
      refresh(path(['museums', museum]))
      onBack()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy('')
  }
  return (
    <>
      <Loaded got={got} what="Reading the bin">
        {({ items }) => {
          const all = kinds ? items.filter((x) => kinds.includes(x.kind)) : items, there = [...new Set(all.map((x) => x.kind))], kind = there.find((k) => k === by.said.kind) ?? ''
          const list = arrange(all.filter((x) => !kind || x.kind === kind), { made: (x) => moment(x.at), name: (x) => x.title, by: (x) => x.by, kind: (x) => KIND[x.kind] }, sort, !!down)
          return !list.length ? (
            <p>The bin is empty.</p>
          ) : (
            <div className="rows">
              <LookOnly museum={museum} />
              {all.length > 1 ? (
                <div className="filters">
                  {there.length > 1 ? <Pill label="Kind" value={kind} empty="Every kind" options={there.map((k) => ({ value: k, label: KIND[k] }))} onPick={(v) => by.put({ kind: v })} /> : null}
                  <Order ways={GONE} begin="made.down" list={by} />
                  <Usual list={by} />
                </div>
              ) : null}
              {list.map((x) => (
                <div key={x.id} className="line" style={{ padding: '10px 0' }}>
                  <span className="grow wrap" style={{ flexBasis: 200 }}>
                    <span className="bold">{x.title}</span>
                    <br />
                    <span className="mute small">
                      {KIND[x.kind]}, deleted {when(x.at)}, {x.by}.{x.says ? ' ' + x.says : ''}
                      {x.going ? ' It is being removed for good; some of its files are still to go.' : ''}
                    </span>
                  </span>
                  {x.canRestore ? (
                    <button type="button" className="btn small" disabled={!!busy} aria-label={'Put back ' + x.title} onClick={() => void back(x)}>
                      {busy === x.id ? 'One moment' : 'Put back'}
                    </button>
                  ) : null}
                  {x.canRemove ? (
                    <button type="button" className="btn small danger" disabled={!!busy} aria-label={`Remove for good: ${x.title}`} onClick={() => setAsk(x)}>
                      Remove for good
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          )
        }}
      </Loaded>
      {ask ? (
        <Sure title={`Remove “${ask.title}” for good?`} yes="Remove for good" danger onClose={() => setAsk(null)} onYes={async () => {
          try {
            await api(path(['museums', museum, 'bin', ask.id, 'gone']), { method: 'POST', body: { title: ask.title } })
            toast('Removed for good.')
          } finally {
            refresh(key)
          }
        }}>
          <p className="wrap">
            {KIND[ask.kind]}, deleted {when(ask.at)}.{ask.says ? ' ' + ask.says : ''}
          </p>
          <p>Nothing brings it back afterwards.</p>
        </Sure>
      ) : null}
    </>
  )
}
/** The button that opens it, with its dialog. */
export function Bin(p: { museum: string; kinds?: readonly BinKind[]; onBack: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Bin
      </button>
      {open ? (
        <Dialog title="Bin" onClose={() => setOpen(false)}>
          <BinList {...p} />
        </Dialog>
      ) : null}
    </>
  )
}
