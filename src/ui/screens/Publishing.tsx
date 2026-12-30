'use client'
import { Icon } from '../controls/icons'
import { Said } from '../shell/Said'
import { LookOnly, useLookOnly } from '../shell/LookOnly'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { typeOf, type ContentType, type Field, type Manifest } from '../../shared/manifest'
import type { Batch, Batches, Change, CheckAnswer, Conflict as Clash, Page } from '../../shared/types'
import { Conflict } from '../controls/Conflict'
import { Sure } from '../controls/Dialog'
import { Planned } from './Planned'
import { DateTimeField, unread } from '../controls/DateField'
import { Compare as Beside } from '../controls/Slider'
import { TextField } from '../controls/Field'
import { Empty, Refused, Wait } from '../controls/State'
import { Table } from '../controls/Table'
import { useToast } from '../controls/Toast'
import { api, ApiError, path, words } from '../lib/api'
import { change, takeBack } from '../lib/edits'
import { sayMade } from '../lib/made'
import { Pictured } from './guide/Described'
import { may, mayTakeBack, mayWork, useMe, useOutbox, openDrafts } from '../lib/me'
import { recordHref, useManifest, useMuseumId } from '../lib/museum'
import { editOf } from '../lib/record'
import { cssUrl } from '../lib/safeUrl'
import { refresh, useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { arrange, moment } from '../../shared/order'
import { Pill } from '../controls/Select'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { Order, TIME, Usual } from '../shell/Order'
import { at, say } from '../lib/value'
import { atPlace, putBack, sorted, warnsOf } from '../lib/said'
import { outcome, settled, wholeCheck } from '../lib/slow'
import { comesBack, ended, namesOf, sayOf } from '../lib/publications'
import { answerFor, dropAnswer, keepAnswer } from '../lib/checked'
import { isMine } from '../lib/clash'
import { sayUndone, undoPublication } from '../lib/undo'
import { count, tomorrow, tonight, when } from '../lib/when'
import { SaveState, Title } from '../shell/Title'
import { href } from '../lib/pages'
import { onlyKey } from './content/PublishThis'
import { MakeReady } from './MakeReady'
import { endPrepared, PreparedPart } from './PreparedPart'

const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
export const fieldOf = (m: Manifest | undefined, type: string, p: string): Field | undefined => (m && typeOf(m, type)?.fields.find((f) => f.path === p || (f.translations && new RegExp('^' + f.translations.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('\\{lang\\}', '[A-Za-z-]+') + '$').test(p)))) || undefined
const OP: Partial<Record<Change['op'], string>> = { create: 'New', delete: 'Taken away', restore: 'Put back' }
const joined = (c: Change, t: ContentType | undefined, k: 'label' | 'before' | 'after') => putBack(c, t)?.map((x) => x[k]).join('; ')
export const sayBefore = (c: Change, f?: Field, t?: ContentType) => joined(c, t, 'before') ?? (c.op === 'create' ? 'Not there' : c.op === 'delete' ? 'On show' : c.op === 'restore' ? 'As it is' : c.now ? c.now.says ?? say(c.now.value, f) : say(c.before, f))
export const sayAfter = (c: Change, f?: Field, t?: ContentType) => joined(c, t, 'after') ?? (OP[c.op] ?? (c.op === 'unset' ? 'Not set here' : say(c.after, f)))

async function readAll(museum: string): Promise<Change[]> {
  const out: Change[] = []
  let cursor: string | null = null
  do {
    const p: Page<Change> = await api(openDrafts(museum, { cursor, limit: 200 }))
    out.push(...p.items)
    cursor = p.next
  } while (cursor)
  return out
}
/** What the words about publications are about: only the newest of them stands. */
const OUT = 'publication'
export function Publishing() {
  // an undone publication changes the list below, though no draft did
  const [undone, setUndone] = useState(0)
  const museum = useMuseumId()
  const manifest = useManifest(museum)
  const l = useGet<Page<Change>>(openDrafts(museum, { limit: 200 }))
  return (
    <>
      {l.data ? l.data.next ? <All key={museum} museum={museum} m={manifest.data} first={l.data} again={l.again} onUndone={() => setUndone((n) => n + 1)} /> : <Inside key={museum} museum={museum} m={manifest.data} changes={l.data.items} again={l.again} onUndone={() => setUndone((n) => n + 1)} /> : <><Title>Publishing</Title>{l.error ? <Refused error={l.error} again={l.again} /> : <Wait what="Reading the changes" />}</>}
      <Planned museum={museum} />
      <Past key={'past ' + museum} museum={museum} undone={undone} />
    </>
  )
}
/** More than one page of changes: publishing must know all of them, not only those in sight. */
function All({ museum, m, first, again, onUndone }: { onUndone: () => void; museum: string; m: Manifest | undefined; first: Page<Change>; again: () => void }) {
  const [all, setAll] = useState<{ of: Page<Change>; list: Change[] } | null>(null)
  const [wrong, setWrong] = useState<ApiError | null>(null)
  useEffect(() => {
    let gone = false
    readAll(museum).then(
      (list) => !gone && setAll({ of: first, list }),
      (e: unknown) => !gone && setWrong(e instanceof ApiError ? e : new ApiError(500, 'unknown', words(e))),
    )
    return () => {
      gone = true
    }
  }, [museum, first])
  return all ? <Inside museum={museum} m={m} changes={all.list} again={again} onUndone={onUndone} /> : wrong ? <Refused error={wrong} again={again} /> : <Wait what="Reading all changes" />
}

function Inside({ museum, m, changes, again, onUndone }: { onUndone: () => void; museum: string; m: Manifest | undefined; changes: Change[]; again: () => void }) {
  const me = useMe()
  const toast = useToast()
  const { box, state } = useOutbox(museum)
  const [off, setOff] = useState<ReadonlySet<number>>(new Set())
  const rowsBy = useList('changes.' + museum, '', 'changes')
  const [seen, setSeen] = useState<{ ids: string; a: CheckAnswer } | null>(null)
  const [busy, setBusy] = useState<'check' | 'publish' | 'drop' | null>(null)
  const [wrong, setWrong] = useState('')
  const [slow, setSlow] = useState(false)
  const [later, setLater] = useState(false)
  const [at9, setAt9] = useState(() => local(tonight()))
  const [note, setNote] = useState('')
  const [clash, setClash] = useState<Clash[] | null>(null)
  const [look, setLook] = useState<number | null>(null)
  const [drop, setDrop] = useState(false)
  const [make, setMake] = useState(false)
  // what an agent made ready and this person has opened: it is done when these changes go out
  const [ready, setReady] = useState<string | null>(null)
  // led here by one record: only its changes are ticked, also when others bring more meanwhile, until somebody ticks by hand
  const asked = useSearchParams().get('only')
  const [only, setOnly] = useState(asked)
  const on = useMemo(() => changes.filter((c) => (only ? onlyKey(c.type, c.item, c.exhibition) === only : !off.has(c.id))), [changes, off, only])
  const ids = on.map((c) => c.id)
  const mine = on.filter((c) => mayTakeBack(me, c))
  const mark = ids.join()
  const checked = seen?.ids === mark ? seen.a : answerFor(museum, on)
  const held = useLookOnly(museum)
  const publishes = may(me, museum, 'publish') && !held
  const chosen = new Set(ids.map(String))

  const check = async (): Promise<CheckAnswer> => {
    await box.flush()
    const part = (a: CheckAnswer) => (setSeen({ ids: mark, a }), setSlow(true))
    const a = await wholeCheck(museum, { ids }, part).finally(() => setSlow(false))
    setSeen({ ids: mark, a })
    keepAnswer(museum, on, a)
    if (a.conflicts.length) setClash(a.conflicts)
    return a
  }
  const run = async (what: 'check' | 'publish' | 'drop', f: () => Promise<void>) => {
    setBusy(what)
    setWrong('')
    try {
      await f()
    } catch (e) {
      const b = e instanceof ApiError ? (e.body as { conflicts?: Clash[] } | undefined) : undefined
      if (b?.conflicts?.length) setClash(b.conflicts)
      setSeen(null)
      dropAnswer(museum)
      setWrong(words(e))
    }
    setBusy(null)
  }
  const publish = () =>
    run('publish', async () => {
      // a day or an hour that cannot be read stays in its field; without this it would go out at the one before
      if (later && unread()) return setWrong('Not published. The day or the hour cannot be read: the field says why.')
      const a = checked?.whole !== false && checked ? checked : await check()
      if (!a.ok) return setWrong('Not published. The table says what must be put right first.')
      const warns = warnsOf(a.problems, on).length
      if (!checked && warns) return setWrong(`Not published yet. The museum warns of ${count(warns, 'thing')}, named below. Press again to publish all the same.`)
      const at = later ? new Date(at9) : null
      if (at && !(at.getTime() > Date.now())) return setWrong('Choose a time that is still to come.')
      const first = await api<Batch>(path(['museums', museum, 'publish']), { method: 'POST', body: { ids, digest: a.digest, ...(note.trim() ? { note: note.trim() } : {}), ...(at ? { at: at.toISOString() } : {}) } })
      if (first.checking) setSlow(true)
      const b = await settled(museum, first).finally(() => setSlow(false))
      refresh('/museums')
      setNote('')
      setLater(false)
      const end = outcome(b)
      if (ready && !end.bad) await endPrepared(museum, ready, 'done').catch(() => undefined)
      setReady(null)
      if (end.bad) setWrong(end.text)
      else if (b.state === 'published') toast({ text: end.text, about: OUT, undo: () => void undoPublication(museum, b.number).then((x) => { toast({ text: sayUndone(b.number, x), about: OUT }); refresh('/museums'); onUndone() }, (e: unknown) => toast({ text: words(e), bad: true })) })
      else toast(b.state === 'planned' && !b.checking ? `Planned for ${when(b.plannedFor)}.` : end.text)
      again()
    })
  const settle = async (k: 'mine' | 'theirs') => {
    const list = clash ?? []
    setClash(null)
    try {
      if (k === 'mine') await change(museum, list.map((c) => ({ type: c.type, id: c.id, path: c.path, base: c.base, ...(c.exhibition ? { exhibition: c.exhibition } : {}), ...editOf(c.yours) })))
      else await takeBack(museum, list.flatMap((c) => (c.change ? [{ id: c.change }] : [])))
      setSeen(null)
      dropAnswer(museum)
      again()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
  }
  const says = (c: Change) => {
    if (!checked) return <span className="mute">Not checked yet</span>
    if (c.stale || checked.conflicts.some((x) => x.type === c.type && x.id === c.item)) return <span className="bad bold">{isMine(checked.conflicts.filter((x) => x.type === c.type && x.id === c.item)) ? 'Changed by you in another window' : 'Changed by somebody else'}</span>
    const p = checked.problems.filter((x) => x.on === c.item && (!x.type || x.type === c.type) && (!x.field || !c.path || x.field.split('[')[0] === c.path.split('[')[0]))
    if (!p.length) return <span className="good">Good</span>
    return [...p].sort((a, b) => Number(b.level === 'block') - Number(a.level === 'block')).map((x, i) => <div key={i} className={x.level === 'block' ? 'bad bold' : undefined}>{x.message}</div>)
  }
  const { near, far } = sorted(checked?.problems ?? [], on)
  const loose = near.filter((p) => !changes.some((c) => atPlace(p, c)))
  const c = changes.find((x) => x.id === look) ?? on.find((x) => fieldOf(m, x.type, x.path)?.accept === 'image') ?? on[0]
  return (
    <>
      <Title
        right={
          <>
            <SaveState museum={museum} />
            {changes.length ? (
              <>
                <button type="button" className="btn" disabled={!!busy || !on.length} onClick={() => void run('check', async () => void (await check()))}>
                  {busy === 'check' ? 'Checking' : 'Check'}
                </button>
                {!held && mayWork(me, museum) ? <button type="button" className={'btn' + (publishes ? '' : ' main')} disabled={!!busy || !on.length || !!state.edits.length} onClick={() => setMake(true)}>Make ready</button> : null}
                {held || !publishes ? null : <><button type="button" className="btn" aria-pressed={later} onClick={() => setLater(!later)}>
                  Later
                </button>
                <button type="button" className="btn main" disabled={!!busy || !on.length || !!state.edits.length} onClick={() => void publish()}>
                  {busy === 'publish' ? 'Publishing' : later ? 'Publish then' : 'Publish now'}
                </button></>}
              </>
            ) : null}
          </>
        }
      >
        {on.length ? `${count(on.length, 'change')} to publish` : changes.length ? `${count(changes.length, 'change')} still ${changes.length === 1 ? 'waits' : 'wait'}` : 'Publishing'}
      </Title>
      <LookOnly museum={museum} />
      <Ahead museum={museum} onOff={again} />
      <PreparedPart
        museum={museum}
        kind="publication"
        opens="Choose these changes"
        onOpen={(p) => {
          setOnly(null)
          setOff(new Set(changes.filter((x) => !p.ids.includes(x.id)).map((x) => x.id)))
          setNote(p.note)
          const at = p.wished ? new Date(p.wished) : null
          setLater(!!at && at.getTime() > Date.now())
          if (at) setAt9(local(at))
          setReady(p.id)
        }}
      />
      {!publishes && !held && changes.length ? <p className="mute">{mayWork(me, museum) ? 'You may check here and make it ready. Somebody with the right to publish makes it public.' : 'You may look and check here. Somebody with the right to publish makes it public.'}</p> : null}
      {state.edits.length ? <p className="mute">Some changes are still on their way to the draft. Publishing waits for them.</p> : null}
      {changes.length && !on.length ? <p className="mute">Nothing is ticked. Tick what shall go out.</p> : null}
      {only && on.length && on.length < changes.length ? <p className="mute">Only what was changed in “{on[0].title || on[0].item}” is ticked. {count(changes.length - on.length, 'other change')} {changes.length - on.length === 1 ? 'stays' : 'stay'} a draft.</p> : null}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      <div role="status">{slow ? 'The museum’s whole check goes on. It can take a minute.' : ''}</div>
      {changes.length ? (
        <>
          {publishes ? (
            <div className="line end">
              {later ? (
                <>
                  <DateTimeField label="On show from" value={at9} onText={setAt9} min={local(new Date()).slice(0, 10)} />
                  <div role="group" aria-label="Times often chosen" className="line">
                    {([['Tonight at 9', tonight], ['Tomorrow at 9 am', tomorrow]] as const).map(([name, of]) => (
                      <button key={name} type="button" className="btn" aria-pressed={at9 === local(of())} onClick={() => setAt9(local(of()))}>
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
              <TextField className="callit" label="What it is called" note="For the list of earlier publications. May stay empty." placeholder="For example: lamps in the Nave" value={note} maxLength={200} onText={setNote} />
            </div>
          ) : null}
          <Table
            label="Changes"
            rows={arrange(changes, { w: (x) => x.title || x.item, f: (x) => x.label || x.path, b: (x) => x.by, t: (x) => moment(x.at) }, rowsBy.said.sort, !!rowsBy.said.down)}
            order={rowsBy.said.sort ? { key: rowsBy.said.sort, down: !!rowsBy.said.down } : null}
            onOrder={(o) => rowsBy.put({ sort: o?.key ?? '', down: o?.down ? '1' : '' })}
            id={(x) => String(x.id)}
            title={(x) => `${x.label || x.path} of ${x.title}`}
            minWidth={900}
            chosen={chosen}
            onChosen={(s) => { setOnly(null); setOff(new Set(changes.filter((x) => !s.has(String(x.id))).map((x) => x.id))) }}
            columns={[
              { key: 'w', head: 'Where', sorts: true, cell: (x) => <Link className="rowlink" prefetch={false} href={recordHref(museum, x.type, x.item, x.exhibition)}>{x.title || x.item}</Link> },
              { key: 'f', head: 'What', sorts: true, cell: (x) => <button type="button" className="word" aria-pressed={x === c} onClick={() => { setLook(x.id); document.getElementById('cmp')?.scrollIntoView({ block: 'nearest' }) }}>{x.op === 'restore' ? `Put back${joined(x, m && typeOf(m, x.type), 'label') ? ': ' + joined(x, m && typeOf(m, x.type), 'label') : ''}` : x.label || x.path || OP[x.op] || 'The whole record'}</button> },
              { key: 'n', head: 'Now', width: '20%', cell: (x) => <span className="mute clip">{sayBefore(x, fieldOf(m, x.type, x.path), m && typeOf(m, x.type))}</span> },
              { key: 'a', head: 'After', width: '20%', cell: (x) => <span className="bold clip">{sayAfter(x, fieldOf(m, x.type, x.path), m && typeOf(m, x.type))}</span> },
              { key: 't', head: 'Changed', sorts: true, cell: (x) => <span className="mute">{when(x.at)}</span> },
              { key: 'b', head: 'By', sorts: true, cell: (x) => <>{x.agent ? `${x.agent}, for ${x.by}` : x.by}{x.made ? <span className="mute small"><br />{sayMade(x.made)}</span> : null}</> },
              { key: 'c', head: 'Checks', cell: says },
            ]}
          />
          <div className="line">
            <button type="button" className="btn danger" disabled={!mine.length || !!busy} onClick={() => setDrop(true)}>
              <Icon name="undo" size={18} />Forget the chosen changes
            </button>
          </div>
          <Said museum={museum} m={m} near={loose} far={far.length} changes={changes} />
          {c ? <Compare museum={museum} c={c} m={m} /> : null}
        </>
      ) : (
        <Empty title="Nothing waits to be published">
          <p>What you change on Content, Languages or Settings appears here first. Visitors see it when you publish.</p>
          <Link className="btn main" href={href(museum, 'content')}>
            To Content
          </Link>
        </Empty>
      )}
      {clash ? <Conflict mine={isMine(clash)} title={isMine(clash) ? 'Changed in another window meanwhile' : 'Changed in the museum’s studio meanwhile'} who={clash[0].by ?? undefined} clashes={clash.map((x) => { const f = fieldOf(m, x.type, x.path); return { label: `${x.title}: ${f?.label ?? (x.path || 'the whole record')}`, mine: say(x.yours, f), theirs: say(x.theirs, f) } })} onClose={() => setClash(null)} onKeep={(k) => void settle(k)} /> : null}
      {make ? <MakeReady museum={museum} what={{ kind: 'publication', ids, note }} onClose={() => setMake(false)} /> : null}
      {drop ? (
        <Sure title={`Forget ${count(mine.length, 'change')}?`} yes="Forget them" danger onClose={() => setDrop(false)} onYes={async () => { await takeBack(museum, mine); again() }}>
          <p>They leave the draft. Nothing changes for visitors.{mine.length < on.length ? ` The other ${on.length - mine.length} you chose are by somebody else and stay.` : ''}</p>
        </Sure>
      ) : null}
    </>
  )
}
const Shown = ({ src }: { src: string }) => <div style={{ aspectRatio: '16 / 9', background: `var(--empty) ${src} center / contain no-repeat` }} />
/** One change, before and after. Two pictures lie on each other, with a slider between. */
function Compare({ museum, c, m }: { museum: string; c: Change; m: Manifest | undefined }) {
  const f = fieldOf(m, c.type, c.path)
  const parts = putBack(c, m && typeOf(m, c.type))
  const a = f?.accept === 'image' ? cssUrl(c.before, m?.address) : undefined
  const b = f?.accept === 'image' ? cssUrl(c.after, m?.address) : undefined
  const pic = m && typeOf(m, c.type)?.picturePath
  const lang = f?.translations ? c.path.match(/i18n\.([A-Za-z-]+)/)?.[1] : undefined
  return (
    <section aria-labelledby="cmp" className="stack" style={{ maxWidth: 900 }}>
      <h2 id="cmp">
        {c.title}: {c.op === 'restore' ? 'an older version put back' : c.label || 'the whole record'}, before and after
      </h2>
      {c.made ? <p className="s">{sayMade(c.made)}</p> : null}
      <Pictured museum={museum} m={m} c={c} />
      {a && b ? (
        <>
          <Beside label={c.title} says={['Now', 'After']} before={<Shown src={a} />} after={<Shown src={b} />} />
        </>
      ) : (
        <div className="two">
          {([['Now', c.before, sayBefore(c, f), 'before'], ['After', c.after, sayAfter(c, f), 'after']] as const).map(([t, v, text, side]) => (
            <div key={t}>
              <div className="small mute">{t}</div>
              <div className="side-value" lang={lang} dir={lang && m?.languages.find((l) => l.id === lang)?.dir === 'rtl' ? 'rtl' : undefined}>
                {pic && c.path === '' && cssUrl(at(v, pic), m?.address) ? <div className="pic" style={{ aspectRatio: '16 / 9', backgroundImage: cssUrl(at(v, pic), m?.address), marginBottom: 8 }} /> : null}
                {parts ? parts.map((x) => <div key={x.label}><span className="mute">{x.label}:</span> {x[side]}</div>) : text}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
/** What is planned stands above the changes, apart from what still waits for somebody. */
function Ahead({ museum, onOff }: { museum: string; onOff: () => void }) {
  const me = useMe(), toast = useToast()
  const [busy, setBusy] = useState(false)
  const at = path(['museums', museum, 'batches'], { limit: 200 })
  const ahead = (useGet<Batches>(at).data?.items ?? []).filter((b) => b.state === 'planned' && !b.checking)
  const off = async (b: Batch) => {
    setBusy(true)
    try {
      await api<Batch>(path(['museums', museum, 'batches', String(b.number)]), { method: 'DELETE' })
      toast('Called off. The changes wait below again.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    refresh(path(['museums', museum]))
    onOff()
    setBusy(false)
  }
  return ahead.length ? (
    <ul className="plain" aria-label="Planned">
      {ahead.map((b) => (
        <li key={b.number} className="notice" role={b.overtaken ? 'alert' : undefined}>
          <span className="grow wrap"><b>{b.overtaken ? 'Will not go out as planned' : `Goes out ${when(b.plannedFor)}`}</b>{b.note ? `: ${b.note}` : ''}. {b.records.slice(0, 3).map((r) => r.title || r.id).join(', ')}{b.records.length > 3 ? ` and ${b.records.length - 3} more` : ''}. {b.overtaken ? `Something in it was changed after it was planned for ${when(b.plannedFor)}. Call it off and plan it again.` : 'Nobody has to do anything more.'}</span>
          {may(me, museum, 'publish') ? <button type="button" className="btn" disabled={busy} aria-label={`Call off Publication ${b.number}`} onClick={() => void off(b)}>Call off</button> : null}
        </li>
      ))}
    </ul>
  ) : null
}
function Past({ museum, undone }: { museum: string; undone: number }) {
  const held = useLookOnly(museum)
  const me = useMe()
  const toast = useToast()
  const [turn, setTurn] = useState(0)
  const [ask, setAsk] = useState<Batch | null>(null)
  const [undo, setUndo] = useState<Batch | null>(null)
  const [toBuild, setToBuild] = useState(false)
  const canBuild = useGet<Batches>(path(['museums', museum, 'batches'])).data?.canBuild === true
  const drafts = useGet<Page<Change>>(openDrafts(museum, { limit: 200 }))
  // what is planned stands at the top of the page, until it goes out or is called off
  const ahead = useGet<Batches>(path(['museums', museum, 'batches'], { limit: 200 })).data?.items.filter((b) => b.state === 'planned').length ?? 0
  const list = useList('publications.' + museum, 'state', 'past'), { q = '', state = '', sort = '', down = '' } = list.said
  const l = usePages<Batches['items'][number]>(path(['museums', museum, 'batches'], { q, state, sort, down }), [turn, undone, drafts.data?.items.length ?? 0, ahead].join('/'))
  const past = l.data?.filter((b) => b.state !== 'planned' || b.checking)
  const does = async (f: () => Promise<Batch>, text: (b: Batch) => string) => {
    const b = await settled(museum, await f())
    refresh('/museums')
    setTurn((n) => n + 1)
    if (b.checking || b.state === 'failed') toast({ ...outcome(b), about: OUT })
    else toast({ text: text(b), about: OUT })
  }
  const name = (b: Batch) => [`Publication ${b.number}`, sayOf(b) || b.note].filter(Boolean).join(': ')
  const more = (b: Batch) => [b.checking ? 'Being checked, goes out by itself' : b.state === 'planned' ? 'Planned for ' + when(b.plannedFor) : b.state === 'cancelled' ? 'Called off' : b.state === 'failed' ? 'Did not go out: ' + (b.failure ?? 'no reason given') : when(b.at), b.by, b.records.length ? namesOf(b) : '', b.release ? `release ${b.release} of the museum` : ''].filter(Boolean).join(', ')
  return (
    <section aria-labelledby="old">
      <h2 id="old" className="rule">
        Earlier publications
      </h2>
      {past?.length || q || state ? (
        <div className="filters">
          <Seek label="Find a publication" hint="Its name, or a work in it" value={list.text} onText={list.type} />
          <Pill label="State" value={state} empty="Any state" options={[{ value: 'published', label: 'Went out' }, { value: 'failed', label: 'Did not go out' }, { value: 'cancelled', label: 'Called off' }]} onPick={(v) => list.put({ state: v })} />
          <Order ways={[{ key: 'made', name: 'Published', ...TIME }]} begin="made.down" list={list} />
          <Usual list={list} />
        </div>
      ) : null}
      {past ? (
        past.length ? (
          past.map((b) => (
            <div key={b.number} className="line" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="grow" style={{ flexBasis: 260 }}>
                <span className="wrap">{name(b)}</span>
                {b.live ? <b className="good"> On show now</b> : null}
                <br />
                <span className={b.state === 'failed' ? 'bad small' : 'mute small'}>{more(b)}</span>
              </span>
              {may(me, museum, 'publish') && !held && b.state === 'published' && !b.live ? (
                <button type="button" className="btn" aria-label={'Put back ' + name(b)} onClick={() => setAsk(b)}>
                  Put back
                </button>
              ) : may(me, museum, 'publish') && !held && b.live ? (
                <button type="button" className="btn" aria-label={'Undo ' + name(b)} onClick={() => setUndo(b)}>
                  <Icon name="undo" size={18} />Undo
                </button>
              ) : null}
            </div>
          ))
        ) : (
          <p className="mute" style={{ paddingTop: 12 }}>
            {q || state ? 'No publication fits.' : 'Nothing has been published from here yet.'}
          </p>
        )
      ) : l.error ? (
        <Refused error={l.error} again={l.again} />
      ) : (
        <Wait />
      )}
      {l.next ? (
        <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
          Show more
        </button>
      ) : null}
      {undo ? (
        <Sure title={`Undo publication ${undo.number}?`} yes="Undo it now" onClose={() => setUndo(null)} onYes={() => does(() => undoPublication(museum, undo.number), (b) => sayUndone(undo.number, b))}>
          <p>Visitors see at once what was there before it. It changed {ended(namesOf(undo) || 'the museum')} It stays in this list.</p>
          {comesBack(undo).map((s) => <p key={s} className="wrap">{s}</p>)}
        </Sure>
      ) : null}
      {canBuild && may(me, museum, 'publish') && !held ? (
        <div className="line">
          <button type="button" className="btn" onClick={() => setToBuild(true)}>Back to what the museum’s build brings</button>
        </div>
      ) : null}
      {toBuild ? (
        <Sure title="Back to what the museum’s build brings?" yes="Go back to it now" danger onClose={() => setToBuild(false)} onYes={() => does(() => api<Batch>(path(['museums', museum, 'build', 'back']), { method: 'POST', body: {} }), () => 'Visitors see the works and texts of the museum’s build again.')}>
          <p>Visitors see the works and texts the museum was built with. What curators published since leaves the site: changes to works, the film, the opening hour and the introduction.</p>
          <p>Drafts stay, and so do the settings under Everything and what is held. This list stays too, so an earlier publication can be put back.</p>
        </Sure>
      ) : null}
      {ask ? (
        <Sure title={`Put back publication ${ask.number}?`} yes="Put it back now" onClose={() => setAsk(null)} onYes={() => does(() => api<Batch>(path(['museums', museum, 'batches', String(ask.number), 'back']), { method: 'POST', body: {} }), (b) => `The museum shows the state of publication ${ask.number} again, as number ${b.number}.`)}>
          <p>Visitors see the museum as it was then, at once. The later publications stay in this list and can be put back too.</p>
        </Sure>
      ) : null}
    </section>
  )
}
