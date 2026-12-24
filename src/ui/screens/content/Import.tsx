'use client'
import { useState } from 'react'
import type { ContentType } from '../../../shared/manifest'
import type { RecordRow } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Table } from '../../controls/Table'
import { words } from '../../lib/api'
import { fromCsv } from '../../lib/csv'
import { change, type Outcome } from '../../lib/edits'
import { editOf } from '../../lib/record'
import { compare, type Difference } from '../../lib/sheet'
import { say } from '../../lib/value'
import { count } from '../../lib/when'

const MOST_BYTES = 20_000_000
/** A file that was exported and changed: first what is different, then a yes. Nothing is made or deleted. */
export function Import({ museum, type, read, onClose, onDone }: { museum: string; type: ContentType; read: () => Promise<RecordRow[]>; onClose: () => void; onDone: (o: Outcome) => void }) {
  const [found, setFound] = useState<{ found: Difference[]; wrong: string[] } | null>(null)
  const [busy, setBusy] = useState('')
  const [wrong, setWrong] = useState('')
  const run = async (what: string, f: () => Promise<void>) => {
    setBusy(what)
    setWrong('')
    try {
      await f()
    } catch (e) {
      setWrong(words(e))
    }
    setBusy('')
  }
  const look = (f: File | undefined) =>
    f &&
    run('Comparing with the museum', async () => {
      if (f.size > MOST_BYTES) throw new Error('This file is too large to be a table.')
      setFound(compare(type, fromCsv(await f.text()), await read()))
    })
  const take = () =>
    run('Keeping the changes', async () => {
      const o = await change(museum, (found?.found ?? []).map((d) => ({ type: type.id, id: d.row.id, path: d.field.path, base: d.row.base, ...(d.row.exhibition ? { exhibition: d.row.exhibition } : {}), ...editOf(d.after) })))
      onDone(o)
      onClose()
    })
  return (
    <Dialog
      title={'Import ' + type.plural}
      wide={!!found?.found.length}
      onClose={onClose}
      fixed={!!busy}
      foot={
        found?.found.length ? (
          <button type="button" className="btn main" disabled={!!busy} onClick={() => void take()}>
            {busy || `Take ${count(found.found.length, 'change')} into my draft`}
          </button>
        ) : null
      }
    >
      <p>Export the table, change it in Excel or another program, save it as CSV and choose it here. You see every difference before anything is kept.</p>
      <label className="btn" style={{ alignSelf: 'flex-start' }}>
        Choose the file
        <input type="file" className="hide" accept=".csv,text/csv" onChange={(e) => (void look(e.target.files?.[0]), (e.target.value = ''))} />
      </label>
      {busy ? <div role="status">{busy}</div> : null}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      {found ? (
        <>
          <div role="status" className="bold">
            {found.found.length ? count(found.found.length, 'difference') + ' found' : 'Nothing is different.'}
          </div>
          {found.wrong.length ? (
            <details open>
              <summary>{count(found.wrong.length, 'line')} not taken</summary>
              <ul className="bad">
                {found.wrong.slice(0, 200).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </details>
          ) : null}
          {found.found.length ? (
            <Table
              label="Differences"
              rows={found.found}
              id={(d) => `${d.row.exhibition}/${d.row.id}/${d.field.path}`}
              title={(d) => d.row.title}
              tight
              height="50dvh"
              columns={[
                { key: 'w', head: 'Where', cell: (d) => <b>{d.row.title || d.row.id}</b> },
                { key: 'f', head: 'What', cell: (d) => d.field.label },
                { key: 'b', head: 'Now', cell: (d) => <span className="mute">{say(d.before, d.field)}</span> },
                { key: 'a', head: 'After', cell: (d) => say(d.after, d.field) },
              ]}
            />
          ) : null}
        </>
      ) : null}
    </Dialog>
  )
}
