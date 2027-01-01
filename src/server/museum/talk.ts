/** A job as a conversation: what was said, saying more, its plan, and taking back all it made. The work itself is in agent/own.ts and agent/make.ts. */
import 'server-only'
import type { JobAnswer, JobUndone, PlanStep, Said } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { mustAsk } from '../agent/askers'
import { goOnRun, startRun, tell } from '../agent/own'
import { stopped } from '../agent/stop'
import { json, nowIso, type Q } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { undo } from './changes'
import { lockMuseum, type ChangeRow } from './drafts'
import { actorOf, log } from './log'
import { overlap } from './paths'
import { JOB, jobsOf, moved, toJob, working, type JobRow } from './work'

async function answer(c: Call): Promise<JobAnswer> {
  const q: Q = c.db, museum = c.museum.id, id = c.params.id, j = await q.one<JobRow>(`SELECT ${JOB} FROM sd_jobs WHERE ${jobsOf(c)} AND id = $2`, [museum, id])
  if (!j) return notFound('There is no such job.')
  const run = await q.one<{ talk: Said[]; plan: PlanStep[] }>('SELECT talk, plan FROM sd_runs WHERE job = $1', [id]), n = await q.query<{ state: string; n: number }>("SELECT state, count(*) AS n FROM sd_changes WHERE museum = $1 AND job = $2 AND state IN ('proposed', 'draft', 'published') GROUP BY state", [museum, id]), of = (s: string) => Number(n.find((x) => x.state === s)?.n ?? 0)
  // one that a server left behind is not shown
  const says = j.state === 'running' ? await q.one<{ text: string }>("SELECT text FROM sd_says WHERE job = $1 AND at > now() - interval '15 seconds'", [id]) : null
  const held = ['waiting', 'running'].includes(j.state) ? await stopped(q, museum) : null
  return {
    ...toJob(j), talk: run?.talk ?? [], writing: says?.text ?? null, plan: run?.plan ?? [], changes: { proposed: of('proposed'), draft: of('draft'), published: of('published') },
    pausedBy: held ?? (['paused', 'stopped', 'failed'].includes(j.state) ? (j.steps.at(-1)?.text ?? null) : null),
  }
}

async function say(c: Call): Promise<JobAnswer> {
  working(c)
  const b = await c.json(), text = typeof b.text === 'string' && b.text.trim() && b.text.length <= 8000 ? b.text.trim() : bad('Say something, in at most 8000 letters.', 'text'), a = actorOf(c.who, c.museum.id)
  const limit = b.limit === undefined ? undefined : typeof b.limit === 'number' && b.limit > 0 && b.limit <= 1e7 ? b.limit : bad('That is not an amount.', 'limit'), real = b.trial === false
  if (b.trial !== undefined && !real) return bad('A trial can become a real job, not the other way round.', 'trial')
  const starts = await c.db.tx(async (q) => {
    const j = await q.one<JobRow>(`SELECT * FROM sd_jobs WHERE ${jobsOf(c)} AND id = $2 FOR UPDATE`, [c.museum.id, c.params.id])
    if (!j) return notFound('There is no such job.')
    const run = await q.one<{ person: string; own: boolean | null }>('SELECT person, own FROM sd_runs WHERE job = $1', [j.id])
    if (!j.own || !run) return clash('Only with the museum’s own agent can one go on talking here.')
    const more: Said = { by: 'person', who: a.email, at: nowIso(), text }, busy = j.state === 'running' || j.state === 'waiting'
    // it works with the rights of the one it works for
    if (busy && run.person !== c.who.person.id) return clash('It works for somebody else just now. Pause it first, or wait until it has ended.')
    if (busy && real && j.trial) return clash('Wait until the trial has ended.')
    if (limit !== undefined) await q.run('UPDATE sd_jobs SET cost_limit = $2 WHERE id = $1', [j.id, limit])
    if (busy) {
      // it goes on with the key it was begun with
      await mustAsk(q, c.museum.id, c.who.person.id, 0, !!run.own)
      await tell(q, j.id, more)
    } else {
      const pays = await goOnRun(q, c.museum.id, j.id, c.who.person.id, more, real && j.trial ? 'The trial is over: from now on you can propose changes.\n\n' : '',
        // what the company refused, for its length or its words, it would refuse again
        j.state === 'failed')
      await q.run("UPDATE sd_jobs SET state = 'waiting', trial = trial AND NOT $2, steps = steps || $4::jsonb, updated_at = $3 WHERE id = $1", [j.id, real, nowIso(), json(pays ? [{ at: nowIso(), text: pays }] : [])])
    }
    await log(q, c.museum.id, a, 'job', j.home ? 'Said more to the museum’s own agent, about all museums' : `Said to the agent: ${text.slice(0, 200)}`, { kind: 'job', id: j.id })
    return !busy
  })
  if (starts) await startRun(c.db, c.params.id)
  return answer(c)
}

/** Everything of a job that waits is taken back. What went out stays, and what a person has built on since. */
async function takeBack(c: Call): Promise<JobUndone> {
  working(c)
  return c.db.tx(async (q) => {
    // the museum first, as with every change
    await lockMuseum(q, c.museum.id)
    const j = await q.one<JobRow>(`SELECT * FROM sd_jobs WHERE ${jobsOf(c)} AND id = $2 FOR UPDATE`, [c.museum.id, c.params.id]), a = actorOf(c.who, c.museum.id)
    if (!j) return notFound('There is no such job.')
    if (j.by_email !== a.email && !c.access.rights.includes('publish')) return notAllowed('This job is somebody else’s.')
    const all = await q.query<ChangeRow>("SELECT * FROM sd_changes WHERE museum = $1 AND job = $2 AND state IN ('proposed', 'draft', 'published') ORDER BY id", [c.museum.id, j.id]), open = await q.query<ChangeRow>("SELECT * FROM sd_changes WHERE museum = $1 AND state = 'draft'", [c.museum.id])
    const left: JobUndone['left'] = [], back: number[] = [], no = (x: ChangeRow, why: string) => left.push({ title: x.title, path: x.path, why })
    for (const x of all) {
      const on = x.state === 'draft' && open.find((o) => o.id > x.id && o.job !== j.id && o.type === x.type && o.item === x.item && o.exhibition === x.exhibition && (x.path === '' || overlap(o.path, x.path)))
      if (x.state === 'published') no(x, `It went out with publication ${x.batch}. Put that back if it shall go.`)
      else if (on) no(x, `${on.by_email} has changed it since.`)
      else back.push(x.id)
    }
    // a sound is a file of the library, which people may have used elsewhere
    for (const f of await q.query<{ filename: string }>('SELECT f.filename FROM sd_made x JOIN media f ON f.id = x.file AND f.site = x.museum WHERE x.museum = $1 AND x.job = $2 ORDER BY x.at, f.filename', [c.museum.id, j.id])) left.push({ title: f.filename, path: '', why: 'The sound stays in Files. It can be put in the bin there.' })
    await undo(q, c, back)
    // work under way ends too: it would only make new ones
    if (['waiting', 'running', 'paused', 'proposed'].includes(j.state)) {
      await q.run("UPDATE sd_jobs SET state = 'stopped', steps = steps || $2::jsonb, updated_at = $3 WHERE id = $1", [j.id, json([{ at: nowIso(), text: `Taken back: ${back.length} ${back.length === 1 ? 'change' : 'changes'}` }]), nowIso()])
      await moved(q, j, 'stopped', a)
    }
    await log(q, c.museum.id, a, 'withdraw', `Took back ${back.length} ${back.length === 1 ? 'change' : 'changes'} of a job: ${j.home ? 'about all museums' : j.request.slice(0, 200)}`, { kind: 'job', id: j.id })
    return { back: back.length, left }
  })
}
const J = '/museums/:m/jobs/:id'
export const talkRoutes: Route[] = [
  { method: 'GET', path: J, for: 'read', agents: 'never', writes: null, run: answer },
  { method: 'POST', path: `${J}/say`, for: 'read', agents: 'never', fresh: true, writes: 'jobs', run: say },
  { method: 'POST', path: `${J}/undo`, for: 'read', agents: 'never', writes: 'changes', run: takeBack },
]
