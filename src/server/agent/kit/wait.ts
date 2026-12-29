/**
 * Waiting for a person. Whether proposals were decided, a job has ended, or what was prepared is done with. For a program
 * with the tasks extension the question becomes a task it can ask about for a week; any other gets how things stand now.
 */
import 'server-only'
import type { Change, Job, Page, Prepared } from '@/shared/types'
import { at, B, e, list, MUSEUM, N, obj, refuse, S, text, type Tool } from './tool'

const OPEN = new Set(['proposed', 'waiting', 'running', 'paused'])
export const WAIT: Tool = {
  name: 'wait_for_person', title: 'Has the person decided?', description: 'Whether a person has decided: on proposals (`changes`), on a job’s proposals (`job`), or on a prepared publication or wish (`prepared`). Says how each stands. A program that can hold tasks gets a task that ends when all are decided, and may ask about it for a week.',
  input: { museum: MUSEUM, changes: { type: 'array', minItems: 1, maxItems: 50, items: { type: 'integer' }, description: 'Numbers of proposals.' }, job: text('The job.'), prepared: text('`id` from prepare_publication, wish_house_style or wish_rules.') }, required: ['museum'], scope: 'read', outside: true, tasks: true,
  routes: ['GET /museums/:m/changes/:id', 'GET /museums/:m/jobs', 'GET /museums/:m/prepared'], output: obj({ decided: B, waiting: N, items: list(obj({ what: S, id: S, state: { ...S, description: 'Of a change: proposed (waits), taken, refused, undone (taken back), draft, published. Of a job or something prepared: its state.' } })) }),
  run: async (ask, a) => {
    const ids = [...new Set((a.changes as number[] | undefined) ?? [])], items: { what: string; id: string; state: string }[] = []
    if ([a.changes, a.job, a.prepared].filter((x) => x !== undefined).length !== 1) refuse('Give one of `changes`, `job` and `prepared`.')
    for (const id of ids) { const c = await ask<Change & object>('GET', at(a, `/changes/${e(id)}`)); items.push({ what: 'change', id: String(id), state: c.takenAs ? 'taken' : c.state }) }
    if (a.job !== undefined) {
      let cursor = '', job: Job | undefined
      for (let n = 0; n < 10 && !job; n++) { const p = await ask<Page<Job> & object>('GET', at(a, `/jobs${cursor && `?cursor=${e(cursor)}`}`)); job = p.items.find((j) => j.id === a.job); if (!p.next) break; cursor = p.next }
      items.push({ what: 'job', id: String(a.job), state: (job ?? refuse('There is no such job.', 'job')).state })
    }
    if (a.prepared !== undefined) items.push({ what: 'prepared', id: String(a.prepared), state: ((await ask<{ items: Prepared[] }>('GET', at(a, '/prepared'))).items.find((x) => x.id === a.prepared) ?? refuse('There is nothing prepared with this id.', 'prepared')).state })
    const waiting = items.filter((x) => OPEN.has(x.state)).length
    return { decided: waiting === 0, waiting, items }
  },
}
