'use client'
/** From the first change on, at the foot of every page of the museum: what is in the draft, looked at, checked, taken back and published from here. */
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { Manifest } from '../../shared/manifest'
import { typeOf } from '../../shared/manifest'
import type { Change, CheckAnswer, RecordAnswer } from '../../shared/types'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { change, takeBack } from '../lib/edits'
import { may, mayTakeBack, useDrafts, useMe, useOutbox } from '../lib/me'
import { recordHref } from '../lib/museum'
import { sayState } from '../lib/outbox'
import { href } from '../lib/pages'
import { editOf } from '../lib/record'
import { sorted } from '../lib/said'
import { wholeCheck } from '../lib/slow'
import { count, when } from '../lib/when'
import { fieldOf, sayAfter, sayBefore } from '../screens/Publishing'
import { IconButton } from '../controls/Button'
import { Icon } from '../controls/icons'
import { useLookOnly } from './LookOnly'

/** Taken back by mistake: the same value once more, on top of what the record is now. */
async function redo(museum: string, c: Change) {
  const where = c.exhibition ? { exhibition: c.exhibition } : {}
  const now = await api<RecordAnswer>(path(['museums', museum, 'records', c.type, c.item], where))
  await change(museum, [{ type: c.type, id: c.item, path: c.path, base: now.base, ...where, ...(c.op === 'unset' ? { op: 'unset' as const } : editOf(c.after)) }])
}
export function Tray({ museum, m, proposals }: { museum: string; m: Manifest | undefined; proposals: number }) {
  const me = useMe()
  const toast = useToast()
  const drafts = useDrafts(museum)
  const { box, state } = useOutbox(museum)
  const held = useLookOnly(museum)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<'check' | 'undo' | null>(null)
  const [seen, setSeen] = useState<{ ids: string; a: CheckAnswer } | null>(null)
  const list = useMemo(() => [...(drafts.data?.items ?? [])].sort((a, b) => b.id - a.id), [drafts.data])
  const n = drafts.data?.total ?? list.length
  const ids = list.map((c) => c.id).join()
  const checked = seen?.ids === ids ? seen.a : null
  const last = list.find((c) => mayTakeBack(me, c))
  if (!n && !state.edits.length) return null
  const bad = !state.kept || state.edits.some((e) => e.state === 'refused' || e.state === 'conflict')
  const quiet = state.edits.length || bad || state.lost
  const back = async (c: Change) => {
    setBusy('undo')
    try {
      await takeBack(museum, [c])
      const again = c.op === 'set' || c.op === 'unset' ? () => void redo(museum, c).catch((e: unknown) => toast({ text: words(e), bad: true })) : undefined
      toast({ text: `Taken back: ${c.label || 'the record'} of ${c.title || c.item}.`, undo: again })
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(null)
  }
  const check = async () => {
    setBusy('check')
    try {
      await box.flush()
      const a = await wholeCheck(museum, { ids: list.map((c) => c.id) }, (part) => setSeen({ ids, a: part }))
      setSeen({ ids, a })
      if (sorted(a.problems, list).near.length || a.conflicts.length) setOpen(true)
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(null)
  }
  // the check reads the whole museum: here stands what is about these changes, the rest is on Checks
  const { near, far } = sorted(checked?.problems ?? [], list)
  const blocks = near.filter((p) => p.level === 'block').length
  const warns = near.length - blocks
  const said = !checked ? '' : checked.conflicts.length ? 'Somebody else changed something' : blocks ? `${count(blocks, 'thing')} to put right` : warns ? `May go out, ${warns} to look at` : 'Nothing stands in the way'
  const groups = [...Map.groupBy(list, (c) => `${c.type}/${c.exhibition ?? ''}/${c.item}`).values()]
  return (
    <section className={'tray' + (open ? ' open' : '')} aria-label="Changes not yet published">
      {open ? (
        <div className="tray-list" id="tray-list">
          {checked && (near.length || far.length) ? (
            <ul className="tray-checks" aria-label="What the check found">
              {near.slice(0, 30).map((p, i) => {
                const lang = m?.languages.find((l) => p.message.startsWith(l.name + ':'))
                const c = list.find((x) => x.item === p.on && (!p.type || x.type === p.type))
                const name = lang?.name ?? (p.field && p.type ? fieldOf(m, p.type, p.field)?.label : undefined) ?? c?.title ?? 'The museum'
                const to = p.type && lang ? `${href(museum, 'languages')}?${new URLSearchParams({ type: p.type, id: p.on, lang: lang.id, ...(c?.exhibition ? { exhibition: c.exhibition } : {}) })}` : p.type ? recordHref(museum, p.type, p.on, c?.exhibition, p.field) : href(museum, 'plan')
                return (
                  <li key={i} className={p.level === 'block' ? 'stops' : ''}>
                    <Icon name={p.level === 'block' ? 'warn' : lang ? 'languages' : 'info'} size={18} />
                    <span className="grow wrap"><b>{name}</b> <span>{lang ? p.message.slice(lang.name.length + 1).trim() : p.message}</span></span>
                    <Link className="btn small" prefetch={false} href={to} aria-label={`Go to it: ${name}, ${p.message}`}>Go to it</Link>
                  </li>
                )
              })}
              {far.length ? (
                <li>
                  <Icon name="museum" size={18} />
                  <span className="grow">Other things in this museum <span className="s num">{far.length.toLocaleString('en-IN')}</span></span>
                  <Link className="btn small" href={href(museum, 'checks') + '?do=run'} aria-label="See them: other things in this museum">See them</Link>
                </li>
              ) : null}
            </ul>
          ) : null}
          {groups.map((g) => (
            <div key={g[0].type + g[0].item} className="tray-one">
              <Link href={recordHref(museum, g[0].type, g[0].item, g[0].exhibition)} className="t rowlink" prefetch={false}>{g[0].title || g[0].item}</Link>
              {g.map((c) => {
                const f = fieldOf(m, c.type, c.path), t = m && typeOf(m, c.type)
                return (
                  <div key={c.id} className="tray-line">
                    <span className="f">{c.label || 'The whole record'}</span>
                    <span className="v"><del>{sayBefore(c, f, t)}</del> <Icon name="next" size={14} /> <ins>{sayAfter(c, f, t)}</ins></span>
                    <span className="s">{c.agent ?? (c.by === me.person.email ? 'You' : c.by)}, {when(c.at)}</span>
                    {mayTakeBack(me, c) ? (
                      <IconButton icon="undo" disabled={!!busy} label={`Take back ${c.label || 'the change'} of ${c.title || c.item}`} onClick={() => void back(c)} size={18} />
                    ) : null}
                  </div>
                )
              })}
            </div>
          ))}
          {n > list.length ? <Link className="btn" href={href(museum, 'publishing')}>All {n} changes</Link> : null}
        </div>
      ) : null}
      <div className="tray-bar">
        <button type="button" className="tray-face" aria-expanded={open} aria-controls="tray-list" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'down' : 'up'} />
          <b className="num">{n ? count(n, 'change') : 'Changes'}</b>
          <span className="tray-say">See them</span>
        </button>
        {proposals ? (
          <Link href={href(museum, 'agents')} className="tray-chip">
            <Icon name="agents" size={18} />
            {proposals} proposed
          </Link>
        ) : null}
        <span role="status" className={'tray-state' + (bad || blocks || checked?.conflicts.length ? ' bad' : checked && !warns ? ' good' : '')}>
          {quiet ? sayState(state, n) : busy === 'check' ? 'Checking' : said || (held ? 'Kept as a draft' : 'Saved as a draft')}
        </span>
        <span className="push" />
        {last ? (
          <button type="button" className="btn quiet" disabled={!!busy} onClick={() => void back(last)} aria-label={`Undo the last change: ${last.label || 'the record'} of ${last.title || last.item}`}>
            <Icon name="undo" />
            <span className="wide">Undo</span>
          </button>
        ) : null}
        <button type="button" className="btn quiet" disabled={!!busy || !n} onClick={() => void check()}>
          <Icon name="check" />
          <span className="wide">Check</span>
        </button>
        <Link className={'btn' + (held || !may(me, museum, 'publish') ? '' : ' main')} href={href(museum, 'publishing')}>
          {held || !may(me, museum, 'publish') ? 'Look at all' : 'Publish'}
        </Link>
      </div>
    </section>
  )
}
