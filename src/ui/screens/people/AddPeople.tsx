'use client'
import { useState } from 'react'
import type { AddVerdict, People } from '../../../shared/types'
import { DateField, unread } from '../../controls/DateField'
import { today } from '../../controls/days'
import { Dialog } from '../../controls/Dialog'
import { LongField, SelectField, TextField, Tick } from '../../controls/Field'
import { useToast } from '../../controls/Toast'
import { api, words } from '../../lib/api'
import { useMuseumId } from '../../lib/museum'
import { useDoor } from '../../lib/door'
import { readList } from '../../lib/roster'
import { count } from '../../lib/when'

interface Said { lines: AddVerdict[]; done: boolean; letters: number; people?: People }
const WORD: Record<AddVerdict['verdict'], string> = { new: 'New', more: 'One more role', same: 'Stays', barred: 'Barred', wrong: 'Not possible' }

/** One, or a list that was pasted. First it is looked at, line by line; then it is done. */
export function AddPeople({ d, took, onClose }: { d: People; took: (a: People) => void; onClose: () => void }) {
  const toast = useToast()
  const mail = useDoor().mail !== false
  const [text, setText] = useState('')
  // the museum one is in, not every one: who wants more says so
  const here = useMuseumId()
  const [museum, setMuseum] = useState(d.museums.some((x) => x.id === here) ? here : d.everywhere && d.museums.length !== 1 ? '*' : (d.museums[0]?.id ?? ''))
  const [role, setRole] = useState(d.roles.find((r) => r.id === 'viewer')?.id ?? d.roles[0]?.id ?? '')
  const [ends, setEnds] = useState('')
  const [note, setNote] = useState('')
  const [invite, setInvite] = useState(true)
  const [said, setSaid] = useState<Said | null>(null)
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  // what was looked at is what is done: any change asks for another look
  const change = <T,>(f: (v: T) => void) => (v: T) => {
    f(v)
    setSaid(null)
  }
  const go = async (dry: boolean) => {
    if (unread()) return
    const entries = readList(text, d.roles).map((l) => ({ pattern: l.pattern, name: l.name, role: l.role ?? role, museum, ends: ends || null, note }))
    if (!entries.length) return setWrong('Write at least one address.')
    setBusy(true)
    setWrong('')
    try {
      const r = await api<Said>('/people/add', { method: 'POST', body: { entries, dry, invite: invite && mail } })
      if (r.done && r.people) {
        const n = r.lines.filter((l) => l.verdict === 'new' || l.verdict === 'more').length
        took(r.people)
        toast(`${count(n, 'person was', 'people were')} added.${r.letters ? ` ${count(r.letters, 'invitation')} sent.` : invite && !mail ? ' No letter was sent: tell them yourself.' : ''}`)
        return onClose()
      }
      setSaid(r)
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  const good = said?.lines.filter((l) => l.verdict === 'new' || l.verdict === 'more').length ?? 0
  return (
    <Dialog
      title="Add people"
      fixed={busy}
      onClose={onClose}
      foot={
        said && good ? (
          <>
            <button type="button" className="btn" disabled={busy} onClick={() => setSaid(null)}>
              Change the list
            </button>
            <button type="button" className="btn main" disabled={busy} onClick={() => void go(false)}>
              {busy ? 'One moment' : `Add ${good}`}
            </button>
          </>
        ) : (
          <button type="button" className="btn main" disabled={busy || !text.trim()} onClick={() => void go(true)}>
            {busy ? 'One moment' : 'Check the list'}
          </button>
        )
      }
    >
      {said ? (
        <div className="stack" role="status">
          <p>{good ? `${good} of ${count(said.lines.length, 'line')} can be added, for ${museum === '*' ? 'every museum' : (d.museums.find((x) => x.id === museum)?.name ?? museum)}.` : 'Nothing on this list can be added.'}</p>
          <div className="verdicts" tabIndex={0} role="region" aria-label="What happens to each line">
            <table className="table tight">
              <tbody>
                {said.lines.map((l, i) => (
                  <tr key={i}>
                    <th scope="row">{l.pattern}</th>
                    <td>
                      <b className={l.verdict === 'wrong' || l.verdict === 'barred' ? 'bad' : undefined}>{WORD[l.verdict]}</b>
                      <br />
                      <span className="mute small">{l.says}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <LongField label="Addresses" data-first rows={5} spellCheck={false} value={text} onText={change(setText)} placeholder={'name@example.org\nAsha Rao <asha@example.org>\n@example.org'} note="One in each line, or paste a table or CSV with names and roles. “@example.org” is everybody there." />
      )}
      {said ? null : (
        <>
          <div className="line end">
            <div style={{ flex: '1 1 200px' }}>
              <SelectField label="Museum" value={museum} options={[...(d.everywhere ? [{ value: '*', label: 'Every museum' }] : []), ...d.museums.map((m) => ({ value: m.id, label: m.name }))]} onPick={setMuseum} />
            </div>
            <div style={{ flex: '1 1 160px' }}>
              <SelectField label="Role" value={role} options={d.roles.map((r) => ({ value: r.id, label: r.name }))} onPick={setRole} />
            </div>
          </div>
          {d.everywhere ? <DateField min={today()} label="Until, for guests" value={ends} onText={setEnds} note="Empty: without an end." /> : null}
          <TextField label="A note for the other owners" value={note} maxLength={300} onText={setNote} />
          {mail ? <Tick label="Send each new person an invitation" checked={invite} onFlip={setInvite} note="With a link to choose a password. With Google they need none." /> : <p className="mute">This server sends no e-mail yet. Tell them yourself that they can sign in.</p>}
        </>
      )}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
