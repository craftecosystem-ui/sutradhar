'use client'
/** What goes out, what went out and what has to be done by when, each in its day; pressed, it says all of it. */
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { Batches, Task } from '../../shared/types'
import { sayFull, today, type Day } from '../controls/days'
import { Dialog } from '../controls/Dialog'
import { Planner } from '../controls/Planner'
import { path } from '../lib/api'
import { href } from '../lib/pages'
import { useGet } from '../lib/useGet'
import { when } from '../lib/when'

const dayOf = (iso: string): Day => today(new Date(iso))
const hourOf = (iso: string) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
interface One { key: string; day: Day; time?: string; label: string; ground?: 'plain' | 'good' | 'warn'; says: string; task?: boolean }
export function Planned({ museum }: { museum: string }) {
  const router = useRouter()
  const batches = useGet<Batches>(path(['museums', museum, 'batches'], { limit: 200 })).data?.items ?? []
  const tasks = (useGet<{ items: Task[] }>(path(['museums', museum, 'tasks'])).data?.items ?? []).filter((t) => t.due && t.column !== 'done')
  const [open, setOpen] = useState<string | null>(null)
  const now = today()
  const all: One[] = [
    ...batches.filter((b) => b.state === 'planned' && b.plannedFor).map((b) => ({ key: 'b' + b.number, day: dayOf(b.plannedFor!), time: hourOf(b.plannedFor!), label: b.note || `Publication ${b.number}`, says: `Goes out ${when(b.plannedFor)}. It can be called off below, among the publications.` })),
    ...batches.filter((b) => b.state === 'published' && b.at).map((b) => ({ key: 'p' + b.number, day: dayOf(b.at!), time: hourOf(b.at!), label: b.note || `Publication ${b.number}`, ground: 'good' as const, says: `Went out ${when(b.at)}.` })),
    ...tasks.map((t) => { const day = t.due!.slice(0, 10); return { key: 't' + t.id, day, label: t.title, ground: day < now ? ('warn' as const) : undefined, says: `${day < now ? 'Was to be done by' : 'To be done by'} ${sayFull(day)}${t.who ? `, by ${t.who}` : ''}.`, task: true } }),
  ]
  // without anything ahead a month would only take room
  if (!all.some((x) => !x.key.startsWith('p'))) return null
  const one = all.find((x) => x.key === open)
  return (
    <section aria-labelledby="planned" className="stack">
      <h2 id="planned" className="rule">What is planned</h2>
      <Planner label="What is planned" items={all} onOpen={setOpen} />
      {one ? (
        <Dialog title={one.label} onClose={() => setOpen(null)} foot={one.task ? <button type="button" className="btn main" onClick={() => router.push(href(museum, 'tasks'))}>To the tasks</button> : null}>
          <p>{one.says}</p>
        </Dialog>
      ) : null}
    </section>
  )
}
