'use client'
/** People and access: who asks, who may come in, and what for. One person is opened at the side; a list is added in one go. */
import { useDeferredValue, useState } from 'react'
import { RIGHTS, type People as Answer, type PersonRow, type Right, type Role, type Ways } from '../../shared/types'
import { Segments, SelectField, TextField, Tick } from '../controls/Field'
import { Empty, Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, words } from '../lib/api'
import { to } from '../lib/base'
import { mayAnywhere, useMe } from '../lib/me'
import { know, refresh, useGet } from '../lib/useGet'
import { rolesOf, shown, toCsv, VIEWS } from '../lib/roster'
import { count, dayOf } from '../lib/when'
import { arrange, moment, type By } from '../../shared/order'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual, type Way } from '../shell/Order'
import { Title } from '../shell/Title'
import { AddPeople } from './people/AddPeople'
import { Decide } from './people/Decide'
import { OnePerson } from './people/OnePerson'

export const RIGHT: Record<Right, string> = { read: 'Read everything', works: 'Edit works', words: 'Edit words', settings: 'Change settings', types: 'Change content types', figures: 'See visitors’ figures', shop: 'Manage the shop', publish: 'Publish', people: 'Give access to others' }
export const STATE: Record<PersonRow['state'], string> = { active: 'Active', waiting: 'Waiting', refused: 'Refused', suspended: 'Suspended', ended: 'Time is over' }
export const called = (p: PersonRow) => (p.pattern.startsWith('@') ? 'Everybody at ' + p.pattern.slice(1) : p.name || p.pattern)
const STEP = 100
const WAYS: Way[] = [{ key: 'own', name: 'As they are listed' }, { key: 'name', name: 'Name', ...NAME }, { key: 'made', name: 'Added', ...TIME }, { key: 'seen', name: 'Last here', ...TIME }, { key: 'by', name: 'Added by', ...NAME }, { key: 'state', name: 'State' }]
const BY: By<PersonRow> = { name: called, made: (p) => moment(p.addedAt), seen: (p) => moment(p.lastSeen), by: (p) => p.addedBy, state: (p) => STATE[p.state] }

export function People() {
  const gives = mayAnywhere(useMe(), 'people')
  const got = useGet<Answer>(gives ? '/people' : null)
  return gives ? (
    <Loaded got={got} what="Reading the people">
      {(d) => <Inside d={d} />}
    </Loaded>
  ) : (
    <>
      <Title>People and access</Title>
      <p>An owner of the museum sees who has access, and gives it.</p>
    </>
  )
}
/** Whoever may give everybody access is worth a second step. Offered, never asked for. */
function OfferSecond({ d }: { d: Answer }) {
  const mine = d.people.find((p) => p.you)
  const ways = useGet<Ways>(d.everywhere && mine && !mine.second ? '/me/ways' : null).data
  return ways && ways.second.ready && !ways.second.since ? (
    <p>
      You can give and take away access, so your own sign-in is worth a second step. <a href={to('/account')}>Add a code from your phone</a>
    </p>
  ) : null
}
function Inside({ d }: { d: Answer }) {
  const me = useMe()
  const [adding, setAdding] = useState(false)
  const [one, setOne] = useState<string | null>(null)
  const [ask, setAsk] = useState<{ p: PersonRow; take: boolean } | null>(null)
  const by = useList('people', 'view museum role'), { museum = '', role = '', sort, down } = by.said, view = VIEWS.find((v) => v.value === by.said.view)?.value ?? 'all'
  const [most, setMost] = useState(STEP)
  const name = (id: string) => (id === '*' ? 'every museum' : (d.museums.find((m) => m.id === id)?.name ?? id))
  const list = arrange(shown(d.people, { words: useDeferredValue(by.text), view, museum, role }), BY, sort, !!down)
  const waiting = d.people.filter((p) => p.state === 'waiting').sort((a, b) => (a.askedAt ?? '').localeCompare(b.askedAt ?? ''))
  const open = d.people.find((p) => p.pattern === one)
  const roleName = (id: string) => d.roles.find((r) => r.id === id)?.name ?? id
  const took = (a: Answer) => {
    know('/people', a)
    refresh('/me')
  }
  const csv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(list, d.roles, name)], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `people-${new Date().toISOString().slice(0, 10)}.csv` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
  return (
    <>
      <Title
        right={
          <div className="line">
            <button type="button" className="btn" disabled={!list.length} onClick={csv}>
              Download as CSV
            </button>
            <button type="button" className="btn main" onClick={() => setAdding(true)}>
              Add people
            </button>
          </div>
        }
      >
        People and access
      </Title>
      <OfferSecond d={d} />
      {waiting.length ? (
        <section className="stack" aria-labelledby="asks">
          <h2 id="asks">{count(waiting.length, 'person asks', 'people ask')} for access</h2>
          <ul className="asks">
            {waiting.map((p) => (
              <li key={p.pattern}>
                <div>
                  <b>{p.name || p.pattern}</b>
                  <br />
                  <span className="mute small">
                    {p.name ? p.pattern + '. ' : ''}Asked {dayOf(p.askedAt)}
                    {p.asks > 1 ? `, ${p.asks} times` : ''}
                  </span>
                </div>
                {p.why ? <blockquote>“{p.why}”</blockquote> : <span className="mute">They did not say why.</span>}
                <div className="line">
                  <button type="button" className="btn main" aria-label={`Let them in: ${p.name || p.pattern}`} onClick={() => setAsk({ p, take: true })}>
                    Let them in
                  </button>
                  <button type="button" className="btn" aria-label={`Refuse: ${p.name || p.pattern}`} onClick={() => setAsk({ p, take: false })}>
                    Refuse
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {waiting.length >= d.most ? <p className="bad bold">{d.most} requests wait. No more are taken until some are answered.</p> : null}
        </section>
      ) : null}
      <section className="stack" aria-label="Everybody on the list">
        <Segments label="Which people" options={VIEWS.filter((v) => v.value === 'all' || v.value === view || shown(d.people, { words: '', view: v.value, museum: '', role: '' }).length)} value={view} onPick={(v) => by.put({ view: v === 'all' ? '' : v })} />
        <div className="line end">
          <div style={{ flex: '2 1 240px', maxWidth: 380 }}>
            <TextField label="Find by name, address or note" type="search" value={by.text} onText={by.type} />
          </div>
          {d.museums.length > 1 ? (
            <div style={{ flex: '1 1 180px', maxWidth: 260 }}>
              <SelectField label="Museum" value={museum} empty="All" options={d.museums.map((m) => ({ value: m.id, label: m.name }))} onPick={(v) => by.put({ museum: v })} />
            </div>
          ) : null}
          <div style={{ flex: '1 1 150px', maxWidth: 220 }}>
            <SelectField label="Role" value={role} empty="All" options={d.roles.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => by.put({ role: v })} />
          </div>
          <Order ways={WAYS} begin="own" list={by} />
          <Usual list={by} />
          <div role="status" className="mute" style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
            {list.length} of {d.people.length - waiting.length}
          </div>
        </div>
        {list.length ? (
          <div className="tablebox" role="region" aria-label="People" tabIndex={0}>
            <table className="table roster">
              <thead>
                <tr>
                  <th scope="col">Person</th>
                  <th scope="col">Role</th>
                  <th scope="col">State</th>
                  <th scope="col">Last here</th>
                  <th scope="col">Added</th>
                </tr>
              </thead>
              <tbody>
                {list.slice(0, most).map((p) => (
                  <tr key={p.pattern} data-open={p.pattern === one || undefined}>
                    <th scope="row">
                      <button type="button" className="open" onClick={() => setOne(p.pattern)}>
                        <span className="t">
                          {called(p)}
                          {p.you ? ' (you)' : ''}
                        </span>
                        {p.name && !p.pattern.startsWith('@') ? <span className="mute small">{p.pattern}</span> : null}
                      </button>
                    </th>
                    <td>
                      {rolesOf(p).map(([m, r]) => (
                        <div key={m + r}>
                          {roleName(r)} <span className="mute">in {name(m)}</span>
                        </div>
                      ))}
                      {p.through && !rolesOf(p).length ? <span className="mute">Through {p.through}</span> : null}
                    </td>
                    <td>
                      <span className={'mark ' + p.state}>{STATE[p.state]}</span>
                      {p.ends && p.state === 'active' ? <div className="mute small">until {dayOf(p.ends)}</div> : null}
                      {p.letter?.state === 'refused' ? <div className="bad small bold">Their address takes no letters</div> : null}
                    </td>
                    <td>
                      {p.pattern.startsWith('@') ? null : (
                        <>
                          <span className="brief">Last here: </span>
                          {p.lastSeen ? dayOf(p.lastSeen) : p.known ? 'Before December 2026' : 'Not yet'}
                        </>
                      )}
                    </td>
                    <td>
                      {p.fixed ? (
                        'By the settings of the server'
                      ) : p.addedAt ? (
                        <>
                          <span className="brief">Added: </span>
                          {dayOf(p.addedAt)}
                          {p.addedBy ? <span className="mute small"> by {p.addedBy}</span> : null}
                        </>
                      ) : p.shared ? (
                        'By the museums’ own list'
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Nobody here">
            <p>Nobody on the list fits what you are looking for.</p>
          </Empty>
        )}
        {list.length > most ? (
          <div>
            <button type="button" className="btn" onClick={() => setMost(most + STEP)}>
              Show more
            </button>
          </div>
        ) : null}
      </section>
      <Roles roles={d.roles} mayChange={d.everywhere && me.everywhere.includes('people')} />
      {adding ? <AddPeople d={d} took={took} onClose={() => setAdding(false)} /> : null}
      {ask ? <Decide d={d} p={ask.p} take={ask.take} took={took} onClose={() => setAsk(null)} /> : null}
      {open ? <OnePerson key={open.pattern} d={d} p={open} name={name} took={took} onClose={() => setOne(null)} /> : null}
    </>
  )
}
function Roles({ roles, mayChange }: { roles: Role[]; mayChange: boolean }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const flip = async (r: Role, right: Right, on: boolean) => {
    setBusy(true)
    try {
      await api('/roles', { method: 'PATCH', body: { id: r.id, rights: RIGHTS.filter((x) => (x === right ? on : r.rights.includes(x))) } })
      refresh('/people')
      refresh('/me')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <div className="stack">
      <h2 id="ro">What each role may do</h2>
      <div className="tablebox" role="region" aria-labelledby="ro" tabIndex={0}>
        <table className="table" style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th scope="col">Role</th>
              {RIGHTS.map((x) => (
                <th key={x} scope="col" style={{ whiteSpace: 'normal', verticalAlign: 'bottom' }}>
                  {RIGHT[x]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="bold">
                  {r.name}
                </th>
                {RIGHTS.map((x) => (
                  <td key={x} className="tickbox">
                    <Tick bare label={`${r.name}: ${RIGHT[x]}`} checked={r.rights.includes(x)} disabled={r.fixed || !mayChange || busy} onFlip={(v) => void flip(r, x, v)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mute">The owner’s rights cannot be changed. A role is given in one museum or in every one.</p>
    </div>
  )
}
