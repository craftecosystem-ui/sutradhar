'use client'
import { useState } from 'react'
import type { PublishRules } from '../../shared/types'
import { Tick } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { know, useGet } from '../lib/useGet'
import { endPrepared, PreparedPart } from './PreparedPart'

export function RulesPart({ museum }: { museum: string }) {
  const toast = useToast()
  const owner = may(useMe(), museum, 'people')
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
  return (
    <section aria-labelledby="way" className="stack">
      <h2 id="way">Before something may be published</h2>
      <p>The museum’s own check always runs. These come on top of it{owner ? '' : '; an owner chooses them'}.</p>
      <Loaded got={got} what="Reading the rules">
        {(all) => (
          <>
          {owner ? <PreparedPart museum={museum} kind="rules" opens="Set these rules" names={(id) => all.items.find((r) => r.id === id)?.name ?? id} onOpen={(p) => void take(p.id, p.rules ?? [])} /> : null}
          <div className="cards">
            {all.items.filter((r) => r.can).map((r) => (
              <Tick key={r.id} label={r.name} checked={r.on} disabled={!owner || busy} note={r.help} onFlip={(v) => void flip(all, r.id, v)} />
            ))}
          </div>
          </>
        )}
      </Loaded>
    </section>
  )
}
