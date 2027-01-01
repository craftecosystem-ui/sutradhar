'use client'
/** Companies whose services are paid with a key: whose keys there are, what each is for and is sent, who does what, and the money. The keys themselves never come back from the server. */
import Link from 'next/link'
import { useState } from 'react'
import type { Services as All, Spending, UseBody, UseState } from '../../shared/types'
import { Tick } from '../controls/Field'
import { Pill } from '../controls/Select'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, mayWork, useMe } from '../lib/me'
import { Voices } from './guide/Voices'
import { Askers } from './agents/Askers'
import { DayLimits } from './agents/DayLimits'
import { KeyCards, Limit, NoSeal, Spent } from './services/Keys'
import { byPeople, museumHas, OWN_KEYS, usesShown, whoDoes, whoPays } from '../lib/services'
import { know, useGet } from '../lib/useGet'
import { when } from '../lib/when'

/** `museum` null: the keys and the limit for all museums. */
export function Services({ museum }: { museum: string | null }) {
  const me = useMe()
  const toast = useToast()
  const owner = museum ? may(me, museum, 'people') : me.everywhere.includes('people')
  // whoever only looks starts nothing, with a key or without
  const works = !!museum && mayWork(me, museum)
  const base = museum ? ['museums', museum] : []
  const key = path([...base, 'services'])
  const got = useGet<All>(museum || owner ? key : null)
  const spent = useGet<Spending>(museum ? path(['museums', museum, 'spending']) : null)
  const [limit, setLimit] = useState(false)
  const [busy, setBusy] = useState('')
  if (!museum && !owner) return null
  /** Every answer is the whole again. */
  const put = async (method: 'PUT' | 'DELETE', to: string[], body?: unknown) => know(key, await api<All>(path([...base, ...to]), { method, ...(body === undefined ? {} : { body }) }))
  const use = async (u: UseState, body: UseBody) => {
    setBusy(u.use)
    try {
      await put('PUT', ['uses', u.use], body)
      toast('Saved.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy('')
  }
  return (
    <section aria-labelledby={museum ? 'services' : 'services-all'} className="stack services">
      <h2 id={museum ? 'services' : 'services-all'}>{museum ? 'Services paid with a key' : 'Keys for all museums'}</h2>
      <p>{museum ? 'With a key of the museum’s own, people can ask an agent on any page here. The work is paid by use, to the company whose key it is.' : 'A museum uses these unless it has a key of its own.'}</p>
      {works ? (
        <div className="line">
          <p className="grow" style={{ flexBasis: 300 }}>A key of your own works here too. For what you start it goes first, and only you use it.</p>
          <Link className="btn" href={OWN_KEYS}>Your own keys</Link>
        </div>
      ) : null}
      <Loaded got={got} what="Reading the services">
        {(s) => {
          const usable = s.items.filter((x) => x.usable), keys = usable.filter((x) => x.key || x.shared), uses = usesShown(s.uses), people = byPeople(spent.data)
          return (
            <>
              {!s.ready ? <NoSeal /> : null}
              {keys.length ? <Spent money={s.money} by={spent.data?.by} onChange={owner ? () => setLimit(true) : undefined} /> : null}
              {people ? <p>{people} this month. It is not in what the museum spent.</p> : null}
              <KeyCards
                items={usable} can={owner && s.ready} add={(x) => (x.shared ? 'Its own key' : 'Add a key')}
                now={(x) => (x.key ? `The key ends in ${x.key.last4}. ${x.key.by}, ${when(x.key.at)}.` : x.shared ? 'Uses the key for all museums.' : 'No key yet.')}
                more={(x) => ((owner && s.ready) || x.key || x.shared ? null : <p className="s">An owner adds the museum’s.{works ? ' For what you start, one of your own is enough.' : ''}</p>)}
                gone={(x) => (x.shared ? 'The key for all museums is used from then on.' : 'What is done with it stops.')}
                onKey={async (x, k) => { await put('PUT', ['services', x.id], { key: k }); if (s.money.limit === null) setLimit(true) }}
                onAway={async (x) => { await put('DELETE', ['services', x.id]) }}
              />
              {uses.length ? (
                <div className="stack">
                  <h3>Who does what</h3>
                  {uses.map((u) => (
                    <div key={u.use} className="line who">
                      <b className="grow">{u.name}</b>
                      {owner ? (
                        <Pill
                          label="Done by" empty="By itself, from the keys there are" value={u.chosen && u.service ? `${u.service}/${u.model}` : ''}
                          options={u.offers.flatMap((o) => o.models.filter((m) => m.usable).map((m) => ({ value: `${o.service}/${m.id}`, label: `${o.name}, ${m.name}`, more: m.price ?? undefined })))}
                          onPick={(v) => { const [service, ...rest] = v.split('/'); void use(u, v ? { service: service as UseBody['service'], model: rest.join('/') } : { service: null }) }}
                        />
                      ) : null}
                      <span className="s">{busy === u.use ? 'One moment' : whoDoes(u)}</span>
                      {u.pays ? <p className="pays">{whoPays(u)}</p> : null}
                      {u.withheld ? <p className="pays">{u.withheld}</p> : null}
                      {u.allowed !== null ? (
                        <Tick swing label={u.use === 'listen' ? 'Recordings of makers may be sent there' : 'It may also be sent what makers and visitors said'} note={u.use === 'listen' ? `The voice is sent to ${u.offers.find((o) => o.service === u.service)?.name ?? 'the company'}, only of makers who have agreed to it. A person corrects the words.` : undefined} checked={u.allowed} disabled={!owner || !!busy} onFlip={(v) => void use(u, { allowed: v })} />
                      ) : null}
                      {u.use === 'guide' && museum ? <Voices museum={museum} use={u} owner={owner} busy={!!busy} onUse={(b) => void use(u, b)} /> : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {museum && s.uses.some((u) => u.use === 'agent' && museumHas(u)) ? <><DayLimits museum={museum} />{owner ? <Askers museum={museum} /> : null}</> : null}
              {limit ? <Limit now={s.money.limit} onClose={() => setLimit(false)} onSave={async (n) => { await put('PUT', museum ? ['money'] : ['services', 'money'], { limit: n }); toast('Saved.') }} /> : null}
            </>
          )
        }}
      </Loaded>
    </section>
  )
}
