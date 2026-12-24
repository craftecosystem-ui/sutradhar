'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { Task, TaskBody } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { SelectField, TextField } from '../controls/Field'
import { Loaded, NotYet } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { recordHref, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { refresh, useGet } from '../lib/useGet'
import { dayOf } from '../lib/when'
import { Title } from '../shell/Title'

export const COLUMNS = [
  { id: 'todo', name: 'To do', next: 'Begin', line: 'var(--edge)' },
  { id: 'work', name: 'In work', next: 'Give to check', line: 'var(--accent)' },
  { id: 'check', name: 'To check', next: 'Approve', line: '#b45309' },
  { id: 'done', name: 'Done', next: '', line: 'var(--green)' },
]
/** A column nobody knows any more is shown with what is to do, so that no task is ever out of sight. */
export const columnOf = (t: Pick<Task, 'column'>) => Math.max(0, COLUMNS.findIndex((c) => c.id === t.column))
const RULES = ['A second person has looked at it', 'Facts are confirmed', 'Every language has been read by a person', 'It has a description', 'The licence allows it', 'No room became slower']

export function Tasks() {
  const museum = useMuseumId()
  const toast = useToast()
  const key = path(['museums', museum, 'tasks'])
  const got = useGet<{ items: Task[] }>(key)
  const [open, setOpen] = useState<Task | 'new' | null>(null)
  const [busy, setBusy] = useState('')
  const send = async (t: Task | null, body: TaskBody) => {
    await api<Task>(t ? path(['museums', museum, 'tasks', t.id]) : key, { method: t ? 'PATCH' : 'POST', body })
    refresh(key)
    refresh('/museums')
  }
  const move = (t: Task, column: string) => {
    setBusy(t.id)
    send(t, { column })
      .then(() => toast({ text: `“${t.title}” is under ${COLUMNS.find((c) => c.id === column)?.name}.`, undo: () => void send(t, { column: t.column }).catch((e: unknown) => toast({ text: words(e), bad: true })) }), (e: unknown) => toast({ text: words(e), bad: true }))
      .finally(() => setBusy(''))
  }
  return (
    <>
      <Title right={<button type="button" className="btn main" onClick={() => setOpen('new')}>New task</button>}>Tasks</Title>
      <Loaded got={got} what="Reading the tasks">
        {({ items }) => (
          <div className="board">
            {COLUMNS.map((c, n) => {
              const list = items.filter((t) => columnOf(t) === n).sort((a, b) => a.sort - b.sort || b.at.localeCompare(a.at))
              return (
                <section key={c.id} aria-labelledby={'col-' + c.id} style={{ borderTop: `3px solid ${c.line}` }}>
                  <h2 id={'col-' + c.id}>
                    {c.name} <span className="mute">{list.length}</span>
                  </h2>
                  {list.map((t) => (
                    <article key={t.id}>
                      <button type="button" className="word wrap" style={{ textAlign: 'start' }} aria-label={'Open the task ' + t.title} onClick={() => setOpen(t)}>
                        {t.title}
                      </button>
                      <div className="mute small wrap">
                        {t.who || 'Nobody yet'}, {t.due ? dayOf(t.due) : 'no date'}
                        {t.agent ? `. Made by ${t.agent}` : ''}
                      </div>
                      {t.link ? <LinkTo museum={museum} link={t.link} /> : null}
                      {c.next ? (
                        <button type="button" className="btn small" disabled={busy === t.id} aria-label={`${c.next}: ${t.title}`} onClick={() => move(t, COLUMNS[n + 1].id)}>
                          {c.next}
                        </button>
                      ) : null}
                    </article>
                  ))}
                  {!list.length ? <p className="mute">Nothing here.</p> : null}
                </section>
              )
            })}
          </div>
        )}
      </Loaded>
      <section aria-labelledby="way" className="stack">
        <h2 id="way">Before something may be published</h2>
        <p>Today the museum’s own check decides: it runs on Publishing, every time. These further rules cannot be switched on yet.</p>
        <ul className="mute">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div>
          <NotYet why="The server does not keep or apply these rules yet.">Choose the rules</NotYet>
        </div>
      </section>
      {open ? <Edit key={open === 'new' ? 'new' : open.id} task={open === 'new' ? null : open} onClose={() => setOpen(null)} onSave={(b) => send(open === 'new' ? null : open, b)} onDelete={async () => { if (open !== 'new') { await api(path(['museums', museum, 'tasks', open.id]), { method: 'DELETE' }); refresh(key); refresh('/museums') } }} /> : null}
    </>
  )
}
function LinkTo({ museum, link }: { museum: string; link: NonNullable<Task['link']> }) {
  const to = link.kind === 'record' && link.type ? recordHref(museum, link.type, link.id) : link.kind === 'job' ? href(museum, 'agents') + '?job=' + encodeURIComponent(link.id) : href(museum, 'review') + '?point=' + encodeURIComponent(link.id)
  return (
    <div>
      <Link href={to}>{link.kind === 'record' ? 'The record' : link.kind === 'job' ? 'The agent’s work' : 'The point in the room'}</Link>
    </div>
  )
}
function Edit({ task, onSave, onDelete, onClose }: { task: Task | null; onSave: (b: TaskBody) => Promise<void>; onDelete: () => Promise<void>; onClose: () => void }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [who, setWho] = useState(task?.who ?? '')
  const [due, setDue] = useState(task?.due?.slice(0, 10) ?? '')
  const [column, setColumn] = useState(COLUMNS[task ? columnOf(task) : 0].id)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [sure, setSure] = useState(false)
  const save = async () => {
    if (!title.trim()) return setWrong('Say what is to be done.')
    setBusy(true)
    try {
      await onSave({ title: title.trim(), who: who.trim() || null, due: due || null, column })
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  if (sure) return <Sure title={`Delete “${task?.title}”?`} yes="Delete" danger onYes={async () => { await onDelete(); onClose() }} onClose={() => setSure(false)} />
  return (
    <Dialog title={task ? 'Task' : 'New task'} onClose={onClose} fixed={busy} foot={<>{task ? <button type="button" className="btn danger" disabled={busy} onClick={() => setSure(true)}>Delete</button> : null}<button type="button" className="btn main" disabled={busy} onClick={() => void save()}>{busy ? 'One moment' : 'Save'}</button></>}>
      <TextField label="What is to be done" data-first value={title} maxLength={200} onText={setTitle} />
      <TextField label="Who" note="A name, an address or an agent. May stay empty." value={who} maxLength={120} onText={setWho} />
      <div className="pair">
        <TextField label="Until" type="date" value={due} onText={setDue} />
        <SelectField label="Where it stands" value={column} options={COLUMNS.map((c) => ({ value: c.id, label: c.name }))} onPick={setColumn} />
      </div>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
