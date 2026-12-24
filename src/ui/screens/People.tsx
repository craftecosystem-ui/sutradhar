'use client'
import { useState, type FormEvent } from 'react'
import { RIGHTS, type People as Answer, type PersonRow, type Right, type Role } from '../../shared/types'
import { SelectField, TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, words } from '../lib/api'
import { mayAnywhere, useMe } from '../lib/me'
import { know, refresh, useGet } from '../lib/useGet'
import { dayOf } from '../lib/when'
import { Title } from '../shell/Title'

export const RIGHT: Record<Right, string> = { read: 'Read everything', works: 'Edit works', words: 'Edit words', settings: 'Change settings', types: 'Change content types', figures: 'See visitors’ figures', shop: 'Manage the shop', publish: 'Publish', people: 'Give access to others' }
/** A whole address, or "@example.org" for everybody there. */
export const isPattern = (s: string) => /^[^\s@]*@[^\s@.]+(\.[^\s@.]+)+$/.test(s)
const STEP = 100

export function People() {
  const gives = mayAnywhere(useMe(), 'people')
  const got = useGet<Answer>(gives ? '/people' : null)
  return (
    <>
      <Title>People and access</Title>
      {gives ? (
        <Loaded got={got} what="Reading the people">
          {(d) => <Inside d={d} />}
        </Loaded>
      ) : (
        <p>An owner of the museum sees who has access, and gives it.</p>
      )}
    </>
  )
}
function Inside({ d }: { d: Answer }) {
  const me = useMe()
  const toast = useToast()
  const [mail, setMail] = useState('')
  const [where, setWhere] = useState('*')
  const [role, setRole] = useState(d.roles.find((r) => r.id === 'editor')?.id ?? d.roles[0]?.id ?? '')
  const [note, setNote] = useState({ text: 'They can sign in as soon as you add them.', bad: false })
  const [busy, setBusy] = useState('')
  const [q, setQ] = useState('')
  const [most, setMost] = useState(STEP)
  const [only, setOnly] = useState('')
  const everywhere = me.everywhere.includes('people')
  const name = (id: string) => (id === '*' ? 'every museum' : (d.museums.find((m) => m.id === id)?.name ?? id))
  const give = async (pattern: string, museum: string, to: string | null, method: 'POST' | 'PATCH') => {
    setBusy(pattern + museum)
    try {
      know('/people', await api<Answer>('/people', { method, body: { pattern, museum, role: to } }))
      if (pattern === me.person.email) refresh('/me')
      return true
    } finally {
      setBusy('')
    }
  }
  const add = async (e: FormEvent) => {
    e.preventDefault()
    const p = mail.trim().toLowerCase()
    if (!isPattern(p)) return setNote({ text: 'Please write a whole address, or @example.org for everybody there.', bad: true })
    try {
      await give(p, where, role, 'POST')
      setMail('')
      setNote({ text: `${p} was added as ${d.roles.find((r) => r.id === role)?.name} in ${name(where)}.`, bad: false })
    } catch (x) {
      setNote({ text: words(x), bad: true })
    }
  }
  const set = (p: PersonRow, museum: string, to: string | null) => {
    const was = p.grants[museum] ?? null
    give(p.pattern, museum, to, 'PATCH').then(
      () => toast({ text: to ? `${p.name || p.pattern} is ${d.roles.find((r) => r.id === to)?.name} in ${name(museum)}.` : `${p.name || p.pattern} has no role of their own in ${name(museum)} any more.`, undo: () => void give(p.pattern, museum, was, 'PATCH').catch((e: unknown) => toast({ text: words(e), bad: true })) }),
      (e: unknown) => toast({ text: words(e), bad: true }),
    )
  }
  const w = q.trim().toLowerCase()
  const list = d.people.filter((p) => `${p.name ?? ''} ${p.pattern}`.toLowerCase().includes(w))
  const cols = [{ id: '*', name: 'Every museum' }, ...(only ? d.museums.filter((m) => m.id === only) : d.museums.slice(0, 6))]
  return (
    <>
      <section aria-label="Add people" className="panel">
        <form className="line end" onSubmit={(e) => void add(e)}>
          <div style={{ flex: '2 1 280px' }}>
            <TextField label="Add by Google address" type="text" inputMode="email" autoComplete="off" spellCheck={false} placeholder="name@example.org, or @example.org for everybody there" value={mail} onText={setMail} />
          </div>
          <div style={{ flex: '1 1 170px' }}>
            <SelectField label="Museum" value={where} options={[...(everywhere ? [{ value: '*', label: 'Every museum' }] : []), ...d.museums.map((m) => ({ value: m.id, label: m.name }))]} onPick={setWhere} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <SelectField label="Role" value={role} options={d.roles.map((r) => ({ value: r.id, label: r.name }))} onPick={setRole} />
          </div>
          <button type="submit" className="btn main" disabled={!!busy}>
            Add
          </button>
          <div role="status" className={note.bad ? 'bad bold' : 'mute'} style={{ flexBasis: '100%' }}>
            {note.text}
          </div>
        </form>
      </section>
      <div className="line end">
        <div style={{ flex: '1 1 240px', maxWidth: 360 }}>
          <TextField label="Find a person" type="search" value={q} onText={setQ} />
        </div>
        {d.museums.length > 6 ? (
          <div style={{ flex: '1 1 200px', maxWidth: 300 }}>
            <SelectField label="Museum in the table" value={only} empty="The first six" options={d.museums.map((m) => ({ value: m.id, label: m.name }))} onPick={setOnly} />
          </div>
        ) : null}
        <div role="status" className="mute" style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
          {list.length} of {d.people.length}
        </div>
      </div>
      <div className="tablebox" role="region" aria-label="People" tabIndex={0}>
        <table className="table" style={{ minWidth: 260 + cols.length * 170 }}>
          <thead>
            <tr>
              <th scope="col">Person</th>
              {cols.map((c) => (
                <th key={c.id} scope="col">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.slice(0, most).map((p) => (
              <tr key={p.pattern}>
                <th scope="row">
                  <span className="bold">{p.pattern.startsWith('@') ? 'Everybody at ' + p.pattern.slice(1) : p.name || p.pattern}</span>
                  {p.you ? ' (you)' : ''}
                  <br />
                  <span className="mute small">
                    {p.name && !p.pattern.startsWith('@') ? p.pattern + '. ' : ''}
                    {p.fixed ? 'Owner by the settings of the server. ' : ''}
                    {p.shared ? `${d.roles.find((r) => r.id === p.shared)?.name ?? p.shared} by the museums’ own list. ` : ''}
                    {p.pattern.startsWith('@') ? '' : p.lastSeen ? 'Last here ' + dayOf(p.lastSeen) + '.' : p.known ? '' : 'Has not signed in yet.'}
                  </span>
                </th>
                {cols.map((c) => (
                  <td key={c.id}>
                    <select className="in" style={{ minWidth: 140 }} aria-label={`${p.name || p.pattern} in ${c.name}`} disabled={p.fixed || busy === p.pattern + c.id || (c.id === '*' && !everywhere)} value={p.fixed ? 'owner' : (p.grants[c.id] ?? '')} onChange={(e) => set(p, c.id, e.target.value || null)}>
                      <option value="">{c.id !== '*' && p.grants['*'] ? 'As in every museum' : 'No role here'}</option>
                      {d.roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.length > most ? (
        <div>
          <button type="button" className="btn" onClick={() => setMost(most + STEP)}>
            Show more
          </button>
        </div>
      ) : null}
      <Roles roles={d.roles} mayChange={everywhere && mayAnywhere(me, 'people')} />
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
                    <label>
                      <input type="checkbox" aria-label={`${r.name}: ${RIGHT[x]}`} checked={r.rights.includes(x)} disabled={r.fixed || !mayChange || busy} onChange={(e) => void flip(r, x, e.target.checked)} />
                    </label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mute">The owner’s rights cannot be changed. Everybody signs in with Google.</p>
    </div>
  )
}
