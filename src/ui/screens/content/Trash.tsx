'use client'
import { useState } from 'react'
import { BinList, GONE } from '../Bin'
import { arrange, moment } from '../../../shared/order'
import { useList } from '../../lib/useList'
import { Order, Usual } from '../../shell/Order'
import type { Manifest } from '../../../shared/manifest'
import type { TrashItem } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { path, words } from '../../lib/api'
import { change } from '../../lib/edits'
import { typeName } from '../../lib/museum'
import { useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

/** What was deleted, from the museum's own history. Putting back is a draft like any other. */
export function Trash({ museum, manifest, onClose, onBack }: { museum: string; manifest: Manifest; onClose: () => void; onBack: () => void }) {
  const toast = useToast()
  const [busy, setBusy] = useState('')
  const by = useList('trash', '', null), { sort, down } = by.said
  const got = useGet<{ items: TrashItem[] }>(path(['museums', museum, 'trash']))
  const back = async (t: TrashItem) => {
    setBusy(t.type + t.id)
    try {
      const o = await change(museum, [{ type: t.type, id: t.id, op: 'restore', path: '', value: t.rev, base: 'new', ...(t.exhibition ? { exhibition: t.exhibition } : {}) }])
      if (!o.kept.length) throw new Error(o.refused[0]?.message ?? 'There is one with this name again.')
      toast(`“${t.title}” is back in your draft. Visitors see it when you publish.`)
      onBack()
      onClose()
    } catch (e) {
      toast({ text: words(e), bad: true })
      setBusy('')
    }
  }
  return (
    <Dialog title="Taken away" onClose={onClose}>
      <Loaded got={got}>
        {({ items }) =>
          items.length ? (
            <div className="rows">
              {items.length > 1 ? <div className="filters"><Order ways={GONE} begin="made.down" list={by} /><Usual list={by} /></div> : null}
              {arrange(items, { made: (t) => moment(t.at), name: (t) => t.title || t.id, by: (t) => t.by, kind: (t) => typeName(manifest, t.type) }, sort, !!down).map((t) => (
                <div key={`${t.exhibition}/${t.type}/${t.id}`} className="line" style={{ padding: '10px 0' }}>
                  <span className="grow">
                    <span className="bold wrap">{t.title || t.id}</span>
                    <br />
                    <span className="mute small">
                      {typeName(manifest, t.type)}, {when(t.at)}
                      {t.by ? ', ' + t.by : ''}
                    </span>
                  </span>
                  <button type="button" className="btn small" disabled={!!busy} aria-label={'Put back ' + t.title} onClick={() => void back(t)}>
                    {busy === t.type + t.id ? 'One moment' : 'Put back'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>Nothing was taken away.</p>
          )
        }
      </Loaded>
      <h3>Exhibitions, files and the rest</h3>
      <BinList museum={museum} onBack={onBack} />
    </Dialog>
  )
}
