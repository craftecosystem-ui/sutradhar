'use client'
import { Icon } from '../controls/icons'
import { Beginning } from './content/look'
import { Bin } from './Bin'
import { COLUMNS, columnOf } from '../lib/columns'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import type { Task, TaskBody } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { DateField, unread } from '../controls/DateField'
import { SelectField, TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { recordHref, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { refresh, useGet } from '../lib/useGet'
import { dayOf } from '../lib/when'
import { Title } from '../shell/Title'
import { arrange, hasWords, moment, type By } from '../../shared/order'
import { Pill } from '../controls/Select'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual, type Way } from '../shell/Order'
import { Remarks } from './Remarks'
import { RulesPart } from './RulesPart'

const WAYS: Way[] = [{ key: 'own', name: 'As they were put' }, { key: 'due', name: 'Until', up: 'soonest first', down: 'latest first' }, { key: 'name', name: 'Name', ...NAME }, { key: 'who', name: 'Who', ...NAME }, { key: 'made', name: 'Written', ...TIME }, { key: 'changed', name: 'Last changed', ...TIME }]
const BY: By<Task> = { due: (t) => moment(t.due), name: (t) => t.title, who: (t) => t.who, made: (t) => moment(t.at), changed: (t) => moment(t.updatedAt) }
export function Tasks() {
  const museum = useMuseumId()
  return <Inside key={museum} museum={museum} />
}
function Inside({ museum }: { museum: string }) {
  const by = useList('tasks.' + museum, 'who'), { q = '', who = '', sort, down } = by.said
  const toast = useToast()
  const key = path(['museums', museum, 'tasks'])
  const got = useGet<{ items: Task[] }>(key)
  const url = useSearchParams()
  const router = useRouter()
  const [picked, setPicked] = useState<Task | 'new' | null>(null)
  // found with the search: its address names it
  const open = picked ?? got.data?.items.find((t) => t.id === url.get('id')) ?? null
  const setOpen = (t: Task | 'new' | null) => {
    setPicked(t)
    if (!t && url.get('id')) router.replace('?', { scroll: false })
  }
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
      <Title right={<><Bin museum={museum} kinds={['task']} onBack={() => { refresh(key); refresh('/museums') }} /><button type="button" className="btn main" aria-keyshortcuts="n" onClick={() => setOpen('new')}><Icon name="plus" size={18} />New task</button></>}>Tasks</Title>
      <Loaded got={got} what="Reading the tasks">
        {({ items }) => !items.length ? (
          <Beginning title="No task yet" act={<button type="button" className="btn" onClick={() => setOpen('new')}><Icon name="plus" size={18} />Write the first one</button>}>What is to be done, by whom and until when. A mark in a room or a finding of the check can become one too.</Beginning>
        ) : (
          <>
          <div className="filters">
            <Seek label="Find a task" hint="Words of it, or a name" value={by.text} onText={by.type} />
            <Pill label="Who" value={who} empty="Everybody" options={[...new Set(items.flatMap((t) => t.who || []))].sort().map((x) => ({ value: x, label: x }))} onPick={(v) => by.put({ who: v })} />
            <Order ways={WAYS} begin="own" list={by} />
            <Usual list={by} />
          </div>
          <div className="board">
            {COLUMNS.map((c, n) => {
              const list = arrange(items.filter((t) => columnOf(t) === n && (!who || t.who === who) && hasWords(`${t.title} ${t.who ?? ''}`, q)).sort((a, b) => a.sort - b.sort || b.at.localeCompare(a.at)), BY, sort, !!down)
              return (
                <section key={c.id} aria-labelledby={'col-' + c.id} style={{ borderTop: `3px solid ${c.line}` }}>
                  <h2 id={'col-' + c.id}>
                    {c.name} <span className="mute">{list.length}</span>
                  </h2>
                  {list.map((t) => (
                    <article key={t.id}>
                      <button type="button" className="cover t wrap" aria-label={'Open the task ' + t.title} onClick={() => setOpen(t)}>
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
          </>
        )}
      </Loaded>
      <RulesPart museum={museum} />
      {open ? <Edit key={open === 'new' ? 'new' : open.id} museum={museum} task={open === 'new' ? null : open} onClose={() => setOpen(null)} onSave={(b) => send(open === 'new' ? null : open, b)} onDelete={async () => { if (open !== 'new') { await api(path(['museums', museum, 'tasks', open.id]), { method: 'DELETE' }); refresh(key); refresh('/museums') } }} /> : null}
    </>
  )
}
function LinkTo({ museum, link }: { museum: string; link: NonNullable<Task['link']> }) {
  const to = link.kind === 'record' && link.type ? recordHref(museum, link.type, link.id) : link.kind === 'job' ? href(museum, 'agents') + '?job=' + encodeURIComponent(link.id) : href(museum, 'review') + '?point=' + encodeURIComponent(link.id)
  return (
    <div>
      <Link className="btn small" href={to}>{link.kind === 'record' ? 'The record' : link.kind === 'job' ? 'The agent’s work' : 'The point in the room'}</Link>
    </div>
  )
}
function Edit({ museum, task, onSave, onDelete, onClose }: { museum: string; task: Task | null; onSave: (b: TaskBody) => Promise<void>; onDelete: () => Promise<void>; onClose: () => void }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [who, setWho] = useState(task?.who ?? '')
  const [due, setDue] = useState(task?.due?.slice(0, 10) ?? '')
  const [column, setColumn] = useState(COLUMNS[task ? columnOf(task) : 0].id)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [sure, setSure] = useState(false)
  const save = async () => {
    if (!title.trim()) return setWrong('Say what is to be done.')
    if (unread()) return
    setBusy(true)
    try {
      await onSave({ title: title.trim(), who: who.trim() || null, due: due || null, column })
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  if (sure) return <Sure title={`Put “${task?.title}” in the bin?`} yes="Put in the bin" danger onYes={async () => { await onDelete(); onClose() }} onClose={() => setSure(false)} />
  return (
    <Dialog title={task ? 'Task' : 'New task'} onClose={onClose} fixed={busy} foot={<>{task ? <button type="button" className="btn danger" disabled={busy} onClick={() => setSure(true)}>Delete</button> : null}<button type="button" className="btn main" disabled={busy} onClick={() => void save()}>{busy ? 'One moment' : 'Save'}</button></>}>
      <TextField label="What is to be done" data-first value={title} maxLength={200} onText={setTitle} />
      <TextField label="Who" note="A name, an address or an agent. May stay empty." value={who} maxLength={120} onText={setWho} />
      <div className="pair">
        <DateField label="Until" value={due} onText={setDue} />
        <SelectField label="Where it stands" value={column} options={COLUMNS.map((c) => ({ value: c.id, label: c.name }))} onPick={setColumn} />
      </div>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      {task ? <Remarks museum={museum} on={{ kind: 'task', id: task.id }} /> : null}
    </Dialog>
  )
}
