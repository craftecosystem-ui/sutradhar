'use client'
/** A month at a glance: what goes out, what went out, and what has to be done by when. */
import Link from 'next/link'
import { useState } from 'react'
import type { Batches, Task } from '../../shared/types'
import { Calendar } from '../controls/Calendar'
import { sayFull, today, type Day } from '../controls/days'
import { Icon } from '../controls/icons'
import { path } from '../lib/api'
import { href } from '../lib/pages'
import { useGet } from '../lib/useGet'
import { when } from '../lib/when'

const dayOf = (iso: string): Day => today(new Date(iso))
export function Planned({ museum }: { museum: string }) {
  const batches = useGet<Batches>(path(['museums', museum, 'batches'], { limit: 200 })).data?.items ?? []
  const tasks = (useGet<{ items: Task[] }>(path(['museums', museum, 'tasks'])).data?.items ?? []).filter((t) => t.due && t.column !== 'done')
  const [day, setDay] = useState<Day | null>(null)
  const all = [
    ...batches.filter((b) => b.state === 'planned' && b.plannedFor).map((b) => ({ key: 'b' + b.number, day: dayOf(b.plannedFor!), icon: 'publish' as const, text: `Goes out: ${b.note || 'publication ' + b.number}`, more: when(b.plannedFor), to: null })),
    ...batches.filter((b) => b.state === 'published' && b.at).map((b) => ({ key: 'p' + b.number, day: dayOf(b.at!), icon: 'check' as const, text: `Went out: ${b.note || 'publication ' + b.number}`, more: when(b.at), to: null })),
    ...tasks.map((t) => ({ key: 't' + t.id, day: t.due!.slice(0, 10), icon: 'tick' as const, text: t.title, more: t.who ? `to be done by ${t.who}` : 'to be done', to: href(museum, 'tasks') })),
  ]
  const now = today(), ahead = all.filter((x) => x.day >= now && !x.key.startsWith('p')).sort((a, b) => a.day.localeCompare(b.day))
  // without anything ahead a month would only take room
  if (!ahead.length) return null
  const marks = new Map<Day, string>()
  for (const x of all) marks.set(x.day, marks.has(x.day) ? `${marks.get(x.day)}; ${x.text}` : x.text)
  const list = day ? all.filter((x) => x.day === day) : ahead.slice(0, 8)
  return (
    <section aria-labelledby="planned" className="stack">
      <h2 id="planned" className="rule">What is planned</h2>
      <div className="cols planned">
        <div className="month"><Calendar value={day} marks={marks} onPick={(d) => setDay(d === day ? null : d)} /></div>
        <div className="main stack tight">
          <div className="line"><h3 className="grow">{day ? sayFull(day) : 'Next'}</h3>{day ? <button type="button" className="btn small" onClick={() => setDay(null)}>What comes next</button> : null}</div>
          {list.length ? <ul className="plain rows">{list.map((x) => (
            <li key={x.key} className="line"><Icon name={x.icon} size={18} /><span className="grow wrap"><b>{x.text}</b><br /><span className="s">{day ? x.more : `${sayFull(x.day)}, ${x.more}`}</span></span>{x.to ? <Link className="btn small" aria-label={`Tasks: ${x.text}`} href={x.to}>Tasks</Link> : null}</li>
          ))}</ul> : <p className="s">Nothing on this day.</p>}
        </div>
      </div>
    </section>
  )
}
