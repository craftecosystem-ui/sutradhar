'use client'
/** From the first change on, at the foot of every page of the museum: what is in the draft, looked at, checked, taken back and published from here. */
import { Said } from './Said'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { Manifest } from '../../shared/manifest'
import { typeOf } from '../../shared/manifest'
import type { Change, CheckAnswer, RecordAnswer } from '../../shared/types'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { answerFor, keepAnswer } from '../lib/checked'
import { isMine } from '../lib/clash'
import { change, takeBack } from '../lib/edits'
import { may, mayTakeBack, useMe, useOpenDrafts, useOutbox } from '../lib/me'
import { recordHref } from '../lib/museum'
import { sayState } from '../lib/outbox'
import { href } from '../lib/pages'
import { editOf } from '../lib/record'
import { sorted } from '../lib/said'
import { wholeCheck } from '../lib/slow'
import { count, when } from '../lib/when'
import { fieldOf, sayAfter, sayBefore } from '../screens/Publishing'
import { sayMade } from '../lib/made'
import { Pictured } from '../screens/guide/Described'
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
  const drafts = useOpenDrafts(museum)
  const { box, state } = useOutbox(museum)
  const held = useLookOnly(museum)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<'check' | 'undo' | null>(null)
  const [seen, setSeen] = useState<{ ids: string; a: CheckAnswer } | null>(null)
  const list = useMemo(() => [...(drafts.data?.items ?? [])].sort((a, b) => b.id - a.id), [drafts.data])
  const n = drafts.data?.total ?? list.length
  const ids = list.map((c) => c.id).join()
  const checked = seen?.ids === ids ? seen.a : answerFor(museum, list)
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
      keepAnswer(museum, list, a)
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
  const said = !checked ? '' : checked.conflicts.length ? (isMine(checked.conflicts) ? 'You changed something in another window' : 'Somebody else changed something') : blocks ? `${count(blocks, 'thing')} to put right` : warns ? `May go out, ${warns} to look at` : 'Nothing stands in the way'
  const groups = [...Map.groupBy(list, (c) => `${c.type}/${c.exhibition ?? ''}/${c.item}`).values()]
  return (
    <section className={'tray' + (open ? ' open' : '')} aria-label="Changes not yet published">
      {open ? (
        <div className="tray-list" id="tray-list">
          {checked ? <Said museum={museum} m={m} near={near} far={far.length} changes={list} /> : null}
          {groups.map((g) => (
            <div key={g[0].type + g[0].item} className="tray-one">
              <Link href={recordHref(museum, g[0].type, g[0].item, g[0].exhibition)} className="t rowlink" prefetch={false}>{g[0].title || g[0].item}</Link>
              {g.map((c) => {
                const f = fieldOf(m, c.type, c.path), t = m && typeOf(m, c.type)
                return (
                  <div key={c.id} className="tray-line">
                    <span className="f">{c.label || 'The whole record'}</span>
                    <span className="v"><del>{sayBefore(c, f, t)}</del> <Icon name="next" size={14} /> <ins>{sayAfter(c, f, t)}</ins></span>
                    <Pictured museum={museum} m={m} c={c} />
                    <span className="s">{c.agent ?? (c.by === me.person.email ? 'You' : c.by)}, {when(c.at)}{c.made ? `. ${sayMade(c.made)}` : ''}</span>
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
          <button type="button" className="btn quiet" aria-keyshortcuts={last.op === 'set' || last.op === 'unset' ? 'u' : undefined} disabled={!!busy} onClick={() => void back(last)} aria-label={`Undo the last change: ${last.label || 'the record'} of ${last.title || last.item}`}>
            <Icon name="undo" />
            <span className="wide">Undo</span>
          </button>
        ) : null}
        <button type="button" className="btn quiet" aria-keyshortcuts="c" disabled={!!busy || !n} onClick={() => void check()}>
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
