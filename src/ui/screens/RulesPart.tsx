'use client'
import { useState } from 'react'
import type { PublishRules } from '../../shared/types'
import { Tick } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, mayWork, useMe } from '../lib/me'
import { know, useGet } from '../lib/useGet'
import { MakeReady } from './MakeReady'
import { endPrepared, PreparedPart } from './PreparedPart'

export function RulesPart({ museum }: { museum: string }) {
  const toast = useToast()
  const me = useMe(), owner = may(me, museum, 'people')
  // for who may not set them: what they would have, until it is asked for
  const [wish, setWish] = useState<Record<string, boolean>>({})
  const [ask, setAsk] = useState(false)
  const key = path(['museums', museum, 'rules'])
  const got = useGet<PublishRules>(key)
  const [busy, setBusy] = useState(false)
  const flip = async (all: PublishRules, id: string, on: boolean) => {
    setBusy(true)
    try {
      know(key, await api<PublishRules>(key, { method: 'PUT', body: { on: all.items.filter((r) => (r.id === id ? on : r.on)).map((r) => r.id) } }))
      toast('Saved. It counts from the next publication.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  const take = async (id: string, on: string[]) => {
    setBusy(true)
    try {
      know(key, await api<PublishRules>(key, { method: 'PUT', body: { on } }))
      await endPrepared(museum, id, 'done').catch(() => undefined)
      toast('Saved. It counts from the next publication.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  const other = (all: PublishRules) => (owner ? [] : all.items.filter((r) => r.can && wish[r.id] !== undefined && wish[r.id] !== r.on))
  return (
    <section aria-labelledby="way" className="stack">
      <h2 id="way">Before something may be published</h2>
      <p>The museum’s own check always runs. These come on top of it{owner ? '' : '; an owner chooses them'}.</p>
      <Loaded got={got} what="Reading the rules">
        {(all) => (
          <>
          <PreparedPart museum={museum} kind="rules" opens={owner ? 'Set these rules' : null} names={(id) => all.items.find((r) => r.id === id)?.name ?? id} onOpen={(p) => void take(p.id, p.rules ?? [])} />
          <div className="cards">
            {all.items.filter((r) => r.can).map((r) => (
              <Tick key={r.id} label={r.name} checked={owner ? r.on : (wish[r.id] ?? r.on)} disabled={busy || !mayWork(me, museum)} note={r.help} onFlip={(v) => (owner ? void flip(all, r.id, v) : setWish({ ...wish, [r.id]: v }))} />
            ))}
          </div>
          {other(all).length ? <div className="line"><button type="button" className="btn main" onClick={() => setAsk(true)}>Ask an owner for this</button><button type="button" className="btn" onClick={() => setWish({})}>As it is</button></div> : null}
          {ask ? <MakeReady museum={museum} what={{ kind: 'rules', on: all.items.filter((r) => wish[r.id] ?? r.on).map((r) => r.id), says: other(all).map((r) => `${r.on ? 'No longer' : 'From now on'}: ${r.name}`) }} onMade={() => setWish({})} onClose={() => setAsk(false)} /> : null}
          </>
        )}
      </Loaded>
    </section>
  )
}
