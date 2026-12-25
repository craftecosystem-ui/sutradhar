'use client'
import { useState } from 'react'
import type { ContentType } from '../../../shared/manifest'
import type { RecordRow } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Tick } from '../../controls/Field'
import { Table } from '../../controls/Table'
import { words } from '../../lib/api'
import { fromCsv } from '../../lib/csv'
import { change, type Outcome } from '../../lib/edits'
import { editOf } from '../../lib/record'
import { compare, news, tally, type Difference, type Fresh, type Tally } from '../../lib/sheet'
import { say } from '../../lib/value'
import { count } from '../../lib/when'

const MOST_BYTES = 20_000_000
/** A file that was exported and changed: first what is different, then a yes. New lines make new records; nothing is deleted. */
export function Import({ museum, type, exhibition, read, onClose, onDone }: { museum: string; type: ContentType; /** Where a new one goes when its line does not say it. */ exhibition?: string; read: () => Promise<RecordRow[]>; onClose: () => void; onDone: (o: Outcome) => void }) {
  const [found, setFound] = useState<{ found: Difference[]; wrong: string[]; made: Fresh[]; tally: Tally } | null>(null)
  const [make, setMake] = useState(true)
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
      const sheet = fromCsv(await f.text()), rows = await read(), a = compare(type, sheet, rows, true), b = news(type, sheet, rows)
      setFound({ found: a.found, made: b.made, wrong: [...a.wrong, ...b.wrong], tally: tally(type, sheet, a, b) })
    })
  const take = () =>
    run('Keeping the changes', async () => {
      const news = make ? (found?.made ?? []).map((x) => ({ type: type.id, id: x.id, op: 'create' as const, path: '', value: x.item, base: 'new', ...(x.exhibition || exhibition ? { exhibition: x.exhibition || exhibition } : {}) })) : []
      const o = await change(museum, [...news, ...(found?.found ?? []).map((d) => ({ type: type.id, id: d.row.id, path: d.field.path, base: d.row.base, ...(d.row.exhibition ? { exhibition: d.row.exhibition } : {}), ...editOf(d.after) }))])
      onDone(o)
      onClose()
    })
  const n = found ? found.found.length + (make ? found.made.length : 0) : 0
  return (
    <Dialog
      title={'Import ' + type.plural}
      wide={!!found?.found.length}
      onClose={onClose}
      fixed={!!busy}
      foot={
        n ? (
          <button type="button" className="btn main" disabled={!!busy} onClick={() => void take()}>
            {busy || `Take ${count(n, 'change')} into my draft`}
          </button>
        ) : null
      }
    >
      <p>Export the table, change it in Excel or another program, save it as CSV and choose it here. A line with a title and without an id makes a new one. You see all of it before anything is kept.</p>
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
            {count(found.tally.read, 'line')} read{found.found.length || found.made.length ? '' : ': nothing to take'}
          </div>
          <dl className="tally">
            {([['New', found.tally.made], ['Changed', found.tally.changed], ['The same as now', found.tally.same], ['Refused', found.tally.refused]] as const).map(([k, v]) => (
              <div key={k} className={k === 'Refused' && v ? 'bad' : undefined}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {found.tally.partly ? <p>{count(found.tally.partly, 'line')} taken only in part: the fields named below keep what they have.</p> : null}
          {found.made.length ? (
            <div className="stack tight">
              <Tick label={`Make ${count(found.made.length, 'new record')}`} checked={make} onFlip={setMake} />
              <ul>{found.made.slice(0, 200).map((x) => <li key={x.exhibition + x.id}><b>{x.title}</b> <span className="s">{x.id}</span></li>)}{found.made.length > 200 ? <li>And {found.made.length - 200} more.</li> : null}</ul>
            </div>
          ) : null}
          {found.wrong.length ? (
            <details open>
              <summary>What is not taken, and why</summary>
              <ul className="bad">
                {found.wrong.slice(0, 200).map((w) => (
                  <li key={w}>{w}</li>
                ))}
                {found.wrong.length > 200 ? <li>And {found.wrong.length - 200} more.</li> : null}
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
