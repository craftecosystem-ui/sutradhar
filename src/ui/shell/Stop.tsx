'use client'
/** One press that holds every agent of a museum, or of all: they may look, change nothing and cost nothing, and go on from there when they are let go. */
import { useState } from 'react'
import type { Stop } from '../../shared/types'
import { Icon } from '../controls/icons'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { know, useGet } from '../lib/useGet'
import { when } from '../lib/when'

/** `museum` null: for all museums. */
export function useStop(museum: string | null) {
  const me = useMe()
  const toast = useToast()
  const key = path(museum ? ['museums', museum, 'stop'] : ['stop'])
  const stop = useGet<Stop>(key).data
  const [busy, setBusy] = useState(false)
  const put = async (on: boolean) => {
    setBusy(true)
    try {
      know(key, await api<Stop>(key, { method: 'PUT', body: { on } }))
      toast({ text: on ? 'Every agent is held. What was under way waits where it is.' : 'The agents go on.' })
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return { stop, busy, put, frees: museum ? may(me, museum, 'people') : me.everywhere.includes('people') }
}
export function StopAll({ museum, quiet }: { museum: string | null; quiet?: boolean }) {
  const { stop, busy, put, frees } = useStop(museum)
  // whoever works in a museum may hold its agents; those of all museums only who has the right in every one
  if (!stop || stop.on || stop.all || (!museum && !frees)) return null
  return <button type="button" className={quiet ? 'btn quiet' : 'btn'} disabled={busy} onClick={() => void put(true)}><Icon name="pause" size={18} />{museum ? 'Stop all' : 'Stop the agents of all museums'}</button>
}
/** Said wherever agents are, as long as it holds. */
export function Held({ museum }: { museum: string | null }) {
  const { stop, busy, put, frees } = useStop(museum)
  if (!stop || !(stop.on || stop.all)) return null
  const all = stop.all && !stop.on
  return (
    <div className="notice held" role="status">
      <Icon name="pause" size={20} />
      <div className="grow">
        <b>{all || !museum ? 'The agents of all museums are held.' : 'Every agent of this museum is held.'}</b>
        <p>They may look, but change nothing and cost nothing.{stop.by ? ` ${stop.by}${stop.at ? ', ' + when(stop.at) : ''}.` : ''}{stop.why ? ` “${stop.why}”` : ''}</p>
        {all && museum ? <p>Whoever looks after all museums lets them go on, under Connections.</p> : frees ? null : <p>An owner lets them go on.</p>}
      </div>
      {frees && !(all && museum) ? <button type="button" className="btn" disabled={busy} onClick={() => void put(false)}><Icon name="play" size={18} />Let them go on</button> : null}
    </div>
  )
}
