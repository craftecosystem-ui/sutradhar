'use client'
/** One record, every field its museum gives it. The parts (Label, Place, Light …) and the controls come from the manifest. */
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { GROUPS, typeOf, type ContentType, type Field, type Group, type Language, type Manifest, type Setting } from '../../shared/manifest'
import type { Conflict as Clash, Json, RecordAnswer, RecordRow } from '../../shared/types'
import { Thumb } from '../controls/Thumb'
import { Conflict } from '../controls/Conflict'
import { Sure } from '../controls/Dialog'
import { Segments, TextField, Tick } from '../controls/Field'
import { Refused, Wait } from '../controls/State'
import { Tabs, tabId } from '../controls/Tabs'
import { useToast } from '../controls/Toast'
import { inOther, PickBeside, Two, useBeside } from '../fields/Beside'
import { FieldControl } from '../fields/FieldControl'
import { path, words } from '../lib/api'
import { isMine, sayClash } from '../lib/clash'
import type { Way } from '../lib/steps'
import { StepButtons, useSteps } from '../fields/StepButtons'
import { needs } from '../lib/fields'
import { change, takeBack } from '../lib/edits'
import { may, mayTakeBack, mayWrite, useKeep, useMe, useOutbox } from '../lib/me'
import { recordHref, roomName, useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { editOf, laidOver, ofRecord, seen } from '../lib/record'
import { useDoor, useOrigin } from '../lib/door'
import { madeHere } from '../lib/shape'
import { usePreview } from '../lib/preview'
import { museumUrl } from '../lib/walk'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { useGet, useLate } from '../lib/useGet'
import { count } from '../lib/when'
import { usePages } from '../lib/usePages'
import { applies, at, say } from '../lib/value'
import { Icon } from '../controls/icons'
import { altFields } from '../lib/describe'
import { DescribePart } from './guide/Described'
import { GuidePart, spoken } from './guide/GuidePart'
import { History } from './editor-parts'
import { Remarks } from './Remarks'
import { PublishThis } from './content/PublishThis'
import { HeldBy, TakeOver } from './content/TakeOver'
import { RoomPlan } from './RoomPlan'

export function Editor() {
  const museum = useMuseumId()
  const p = useParams<{ type: string; id: string }>()
  const type = decodeURIComponent(p.type)
  const id = decodeURIComponent(p.id)
  const exhibition = useSearchParams().get('exhibition')
  const manifest = useManifest(museum)
  const rec = useGet<RecordAnswer>(path(['museums', museum, 'records', type, id], { exhibition }))
  const t = manifest.data && typeOf(manifest.data, type)
  const err = manifest.error ?? rec.error
  if (!manifest.data || !rec.data || !t)
    return (
      <main id="page" className="page">
        <div>
          <Link className="btn" href={href(museum, 'content')}>Back to Content</Link>
        </div>
        {err ? <Refused error={err} again={rec.again} /> : manifest.data && !t ? <p>This museum has no kind of content called “{type}”.</p> : <Wait what="Reading the record" />}
      </main>
    )
  return <Inside key={`${museum}/${exhibition}/${type}/${id}`} museum={museum} m={manifest.data} t={t} rec={rec.data} again={rec.again} exhibition={exhibition} />
}

const PANEL = 'part'
function Inside({ museum, m, t, rec, again, exhibition }: { museum: string; m: Manifest; t: ContentType; rec: RecordAnswer; again: () => void; exhibition: string | null }) {
  const me = useMe()
  const toast = useToast()
  const keep = useKeep(museum)
  const { box, state } = useOutbox(museum)
  const edits = useMemo(() => ofRecord(state.edits, museum, t.id, rec.id, exhibition), [state.edits, museum, t.id, rec.id, exhibition])
  const top = t.fields.filter((f) => !f.path.includes('[]') && !f.path.includes('*') && f.path !== 'id')
  const groups = GROUPS.filter((g) => top.some((f) => f.group === g))
  // led here by what was found in one field: its part is open, and the field has the focus
  const url = useSearchParams(), asked = url.get('field'), sees = url.get('see') === 'museum'
  const [group, setGroup] = useState<Group>(() => top.find((f) => f.path === asked)?.group ?? groups[0] ?? 'Label')
  useEffect(() => {
    // who came to see it in the museum is left there
    if (asked && !sees) document.querySelector<HTMLElement>(`[data-path="${CSS.escape(asked)}"] :is(input, textarea, button)`)?.focus()
  }, [asked, sees])
  const beside = useBeside(museum, m, t)
  const [old, setOld] = useState(false)
  const [open, setOpen] = useState<'history' | 'undo' | 'away' | null>(null)
  const [later, setLater] = useState(false)
  const item = laidOver(rec.draft ?? rec.published, edits)
  const shownItem = old ? (rec.seen ?? {}) : item
  const writes = (f: { path: string }) => mayWrite(me, museum, m, t, f.path)
  const title = String(at(item, t.titlePath ?? 'title') ?? '') || rec.title || rec.id
  const clash = edits.find((e) => e.state === 'conflict')
  const waiting: Clash[] = clash?.theirs ?? rec.conflicts
  const where = exhibition ? { exhibition } : {}

  const put = useCallback((p: string, way: Way) => keep({ type: t.id, id: rec.id, path: p, base: rec.base, ...(exhibition ? { exhibition } : {}), ...way }), [keep, t.id, rec.id, rec.base, exhibition])
  const steps = useSteps([museum, exhibition ?? '', t.id, rec.id].join('/'), put)
  const settle = (k: 'mine' | 'theirs') => {
    if (k === 'theirs') steps.forget()
    if (clash) {
      box.settle(clash, k, clash.theirs?.[0]?.base ?? rec.base)
      setTimeout(again, 700)
      return
    }
    const run = async () => {
      if (k === 'mine') await change(museum, rec.conflicts.map((c) => ({ type: t.id, id: rec.id, path: c.path, base: c.base, ...where, ...editOf(c.yours) })))
      else await takeBack(museum, rec.conflicts.flatMap((c) => (c.change ? [{ id: c.change }] : [])))
      again()
    }
    run().catch((e: unknown) => toast({ text: words(e), bad: true }))
  }
  const labelOf = (p: string) => t.fields.find((f) => f.path === p || f.path.split('[')[0] === p.split('[')[0])?.label ?? (p || 'The whole record')
  const waits = rec.changes.filter((c) => c.state === 'draft')
  const mine = waits.filter((c) => mayTakeBack(me, c))
  const undoAll = async () => {
    steps.forget()
    for (const e of edits) box.remove(e)
    await takeBack(museum, mine)
    again()
  }
  const n = edits.length + mine.length
  const problems = rec.problems
  return (
    <>
      <section className="bar" aria-label="This record">
        <Link href={href(museum, 'content') + '?type=' + encodeURIComponent(t.id)} className="btn quiet">
          <Icon name="back" size={18} />
          {t.plural}
        </Link>
        <h1 className="wrap">{title}</h1>
        {rec.built ? <span className="mute small">From the museum’s build</span> : null}
        <StepButtons {...steps} />
        <button type="button" className="btn" disabled={!n} onClick={() => setOpen('undo')}>
          <Icon name="undo" size={18} />
          Undo all
        </button>
        {edits.length + waits.length ? <PublishThis museum={museum} type={t.id} id={rec.id} exhibition={exhibition} /> : null}
      </section>
      {waiting.length ? (
        <div className="line-off line" role="alert">
          <span className="grow">{sayClash(waiting)}. Your changes wait until you choose.</span>
          <button type="button" className="btn small" onClick={() => setLater(false)}>
            Look at both
          </button>
        </div>
      ) : null}
      {rec.state === 'leaving' ? (
        <div className="line-off line" role="status">
          <span className="grow">This will be taken away when you publish.</span>
          <button type="button" className="btn small" onClick={() => void undoAll().catch((e: unknown) => toast({ text: words(e), bad: true }))}>
            Keep it
          </button>
        </div>
      ) : null}
      <HeldBy museum={museum} type={t.id} id={rec.id} exhibition={exhibition} hold={rec.hold} />
      <div className="editor">
        <Works museum={museum} m={m} t={t} id={rec.id} exhibition={exhibition} />
        <Picture museum={museum} m={m} t={t} item={shownItem} old={old} setOld={setOld} hasSeen={!!rec.seen} exhibition={exhibition} />
        <main id="page" className="details" tabIndex={-1} aria-label="Everything about this record">
          {groups.length > 1 ? <Tabs label="Part" panelId={PANEL} tabs={groups.map((g) => ({ value: g, label: g }))} value={group} onPick={setGroup} /> : null}
          <div id={PANEL} role={groups.length > 1 ? 'tabpanel' : undefined} aria-labelledby={groups.length > 1 ? tabId(PANEL, group) : undefined} className="stack inner">
            {top.some((f) => f.group === group && f.translations) ? <PickBeside {...beside} /> : null}
            {old ? <p className="panel">These are the values visitors see now. Untick “Show what visitors see now” to change them.</p> : null}
            {top
              .filter((f) => f.group === group && applies(f, shownItem))
              .map((f) => {
                const one = (x: Field, lang?: Language) => {
                  const s = seen(x, item, rec.values.find((v) => v.path === x.path), edits)
                  const does = (way: Way) => { steps.took(x.path, s.own ? { op: 'set', value: s.value as Json } : { op: 'unset' }, way); put(x.path, way) }
                  return (
                    <FieldControl
                      field={x}
                      museum={museum}
                      manifest={m}
                      record={shownItem}
                      id={{ type: t.id, id: rec.id }}
                      lang={lang}
                      exhibition={exhibition}
                      value={old ? (at(shownItem, x.path) as Json | undefined) : s.value}
                      readOnly={old || !writes(x)}
                      built={rec.built}
                      wrong={old ? undefined : s.edit?.state === 'refused' ? s.edit.message : problems.find((p) => p.field?.split('[')[0] === x.path && p.level === 'block')?.message}
                      source={old ? undefined : { ...s.source, onBack: writes(x) ? () => does({ op: 'unset' }) : undefined }}
                      onValue={(v) => does(editOf(v))}
                    />
                  )
                }
                const o = inOther(f, beside.lang)
                return <div key={f.path + old} data-path={f.path} data-steps=""><Two other={o ? one(o, beside.lang) : null}>{one(f)}</Two></div>
              })}
            {!old && altFields(t).some((f) => f.group === group) ? <DescribePart museum={museum} m={m} t={t} id={rec.id} exhibition={exhibition} item={item} /> : null}
            {group === 'Words' && spoken(t) && m.source ? <section className="stack tight" aria-labelledby="spoken"><h2 id="spoken">Spoken guide</h2><GuidePart museum={museum} m={m} type={t.id} id={rec.id} exhibition={exhibition} /></section> : null}
            <InSettings museum={museum} m={m} t={t} id={rec.id} />
          </div>
          <div className="line inner">
            {t.fields.some((f) => f.translations) ? (
              <Link className="btn" href={`${href(museum, 'languages')}?type=${encodeURIComponent(t.id)}&id=${encodeURIComponent(rec.id)}${exhibition ? '&exhibition=' + encodeURIComponent(exhibition) : ''}`}>
                <Icon name="languages" size={18} />
                Its words in {count(m.languages.filter((l) => l.id !== 'en').length, 'language')}
              </Link>
            ) : null}
            <Link className="btn" href={`${href(museum, 'agents')}?type=${encodeURIComponent(t.id)}&id=${encodeURIComponent(rec.id)}`}>
              <Icon name="agents" size={18} />
              Ask an agent
            </Link>
            <TakeOver className="btn" museum={museum} type={t.id} id={rec.id} exhibition={exhibition} hold={rec.hold} />
            <button type="button" className="btn" onClick={() => setOpen('history')}>
              <Icon name="clock" size={18} />
              Earlier versions
            </button>
            {t.many && may(me, museum, needs(m, t)) && rec.state !== 'leaving' ? (
              <button type="button" className="btn danger" onClick={() => setOpen('away')}>
                <Icon name="bin" size={18} />
                Take away
              </button>
            ) : null}
          </div>
          {problems.length ? (
            <section className="stack tight inner" aria-label="What the museum’s own check says">
              <h2>What the museum’s own check says</h2>
              {problems.map((p, i) => (
                <div key={i} className={p.level === 'block' ? 'bad' : 'mute'}>
                  {p.field ? labelOf(p.field) + ': ' : ''}
                  {p.message}
                </div>
              ))}
            </section>
          ) : null}
          <div className="inner"><Remarks under="h2" museum={museum} on={{ kind: 'record', id: rec.id, type: t.id, exhibition }} /></div>
        </main>
      </div>
      {waiting.length && !later ? (
        <Conflict
          title={title + (isMine(waiting) ? ': two versions of yours' : ': yours and theirs')}
          mine={isMine(waiting)}
          who={waiting[0].by ?? undefined}
          clashes={waiting.map((c) => { const f = t.fields.find((x) => x.path === c.path); return { label: labelOf(c.path), mine: say(c.yours, f), theirs: say(c.theirs, f) } })}
          onClose={() => setLater(true)}
          onKeep={(k) => {
            setLater(true)
            settle(k)
          }}
        />
      ) : null}
      {open === 'history' ? <History museum={museum} type={t.id} id={rec.id} exhibition={exhibition} base={rec.base} mayWrite={may(me, museum, needs(m, t))} onClose={() => setOpen(null)} onBack={again} /> : null}
      {open === 'undo' ? (
        <Sure title="Undo all changes of this record?" yes="Undo all" danger onYes={undoAll} onClose={() => setOpen(null)}>
          <p>{mine.length < waits.length ? `Your changes go. ${count(waits.length - mine.length, 'change')} by others ${waits.length - mine.length === 1 ? 'stays' : 'stay'}: only they, or somebody who may publish, can take ${waits.length - mine.length === 1 ? 'it' : 'them'} back.` : 'It goes back to what is published. What others changed in the draft of this record goes too.'}</p>
        </Sure>
      ) : null}
      {open === 'away' ? (
        <Sure
          title={`Take away “${title}”?`}
          yes="Take away"
          danger
          onClose={() => setOpen(null)}
          onYes={async () => {
            const o = await change(museum, [{ type: t.id, id: rec.id, op: 'delete', path: '', base: rec.base, ...where }])
            if (!o.kept.length) throw new Error(o.refused[0]?.message ?? sayClash(o.conflicts) + '.')
            again()
          }}
        >
          <p>Visitors keep seeing it until you publish. It can be put back afterwards.</p>
        </Sure>
      ) : null}
    </>
  )
}
/** Settings that live in this record are changed on Settings, where they stand together. */
function InSettings({ museum, m, t, id }: { museum: string; m: Manifest; t: ContentType; id: string }) {
  const s = m.settings.filter((x: Setting) => x.type === t.id && (x.item === undefined || x.item === id))
  return s.length ? (
    <p className="mute small">
      Also among the settings: {s.map((x) => x.label).join(', ')}. <Link className="btn small" href={href(museum, 'settings')}>Settings</Link>
    </p>
  ) : null
}
function Works({ museum, m, t, id, exhibition }: { museum: string; m: Manifest; t: ContentType; id: string; exhibition: string | null }) {
  const [q, setQ] = useState('')
  const late = useLate(q.trim())
  const l = usePages<RecordRow>(path(['museums', museum, 'records'], { type: t.id, q: late, exhibition, limit: 100 }))
  const byRoom = new Map<string, RecordRow[]>()
  for (const r of l.data ?? []) byRoom.set(r.room ?? '', [...(byRoom.get(r.room ?? '') ?? []), r])
  const order = [...m.rooms.map((r) => r.id), ''].filter((r) => byRoom.has(r)).concat([...byRoom.keys()].filter((k) => k && !m.rooms.some((r) => r.id === k)))
  const [shown, setShown] = useState(false)
  if (!t.many) return null
  return (
    <nav aria-label={t.plural + ' by room'} className={'works' + (shown ? ' shown' : '')}>
      <button type="button" className="btn fold" aria-expanded={shown} onClick={() => setShown(!shown)}>
        Other {t.plural.toLowerCase()}
      </button>
      <div className="nav">
        <TextField label={`Find: ${t.name.toLowerCase()}`} type="search" placeholder="Title or stand" value={q} onText={setQ} />
        {l.error ? <p className="bad">{l.error.message}</p> : null}
        {order.map((r) => (
          <div key={r} className="nav" role="group" aria-label={roomName(m, r) || t.plural}>
            {r || order.length > 1 ? <div className="group">{roomName(m, r) || 'In no room'}</div> : null}
            {byRoom.get(r)?.map((x) => (
              <Link key={x.id} prefetch={false} href={recordHref(museum, x.type, x.id, x.exhibition)} aria-current={x.id === id ? 'page' : undefined}>
                {t.picturePath ? <Thumb src={x.picture} m={m} /> : null}
                <span className="wrap">{x.title || x.id}</span>
              </Link>
            ))}
          </div>
        ))}
        {l.data && !l.data.length ? <p className="mute">Nothing found.</p> : null}
        {l.next ? (
          <button type="button" className="btn small" disabled={l.busy} onClick={l.more}>
            Show more
          </button>
        ) : null}
      </div>
    </nav>
  )
}
function Picture({ museum, m, t, item, old, setOld, hasSeen, exhibition }: { museum: string; exhibition: string | null; m: Manifest; t: ContentType; item: Record<string, unknown>; old: boolean; setOld: (v: boolean) => void; hasSeen: boolean }) {
  const pic = t.picturePath ? cssUrl(at(item, t.picturePath), m.address) : undefined
  const stand = t.standPath ? m.stands.find((s) => s.id === at(item, t.standPath as string)) : undefined
  const room = m.rooms.find((r) => r.id === (stand?.room ?? (t.roomPath ? at(item, t.roomPath) : undefined)))
  const [chosen, setWant] = useState<'picture' | 'plan' | 'museum' | null>(useSearchParams().get('see') === 'museum' ? 'museum' : null)
  const door = useDoor()
  const [turn, setTurn] = useState(0)
  const token = usePreview(museum, exhibition, turn)
  // without the signed word it would be the museum of the visitors, called the one with the drafts
  const want = chosen === 'museum' && token === null ? null : chosen
  const link = m.links.find((l) => l.opens === t.id) ?? (room ? m.links.find((l) => l.opens === 'room') : undefined)
  const place = link ? { opens: link.opens, id: link.opens === 'room' ? (room?.id ?? '') : String(item.id ?? ''), exhibition } : null
  const origin = useOrigin()
  const inside = place && origin && (token || want === 'museum') ? museumUrl(m, place, door.museum, origin, { preview: old ? null : token }) : undefined
  const views = [...(pic ? [{ value: 'picture' as const, label: 'Picture' }] : []), ...(room ? [{ value: 'plan' as const, label: 'In its room' }] : []), ...(inside && inside !== 'elsewhere' ? [{ value: 'museum' as const, label: 'In the museum' }] : [])]
  const show = views.find((v) => v.value === want)?.value ?? views[0]?.value ?? 'picture'
  const to = link && m.address ? safeUrl(m.address + link.pattern.replaceAll('{exhibition}', '').replaceAll('{id}', encodeURIComponent(link.opens === 'room' ? (room?.id ?? '') : String(item.id ?? ''))), 'link') : undefined
  if (!pic && !room && !hasSeen) return null
  return (
    <section aria-label="Where it is and how it looks" className="stage">
      <div className="line inner">
        {views.length > 1 ? <Segments label="Show" value={show} options={views} onPick={(v) => { if (v === 'museum') setTurn(turn + 1); setWant(v) }} /> : null}
        {show === 'museum' ? (
          <button type="button" className="btn" onClick={() => setTurn(turn + 1)}>
            Show my newest changes
          </button>
        ) : null}
        {to ? (
          <a className="btn" href={to} target="_blank" rel="noreferrer">
            {views.some((v) => v.value === 'museum') ? 'Open it' : 'Open in the museum'}
          </a>
        ) : null}
        <span className="right">
          <Tick label="Show what visitors see now" checked={old} disabled={!hasSeen} onFlip={setOld} />
        </span>
      </div>
      <div className="view">{show === 'museum' ? token === undefined ? <Wait what="Opening the museum" /> : <iframe key={String(turn) + old} src={inside} title={`${m.name}, with the drafts in it`} className="walk" allow="fullscreen" /> : show === 'plan' && room ? <RoomPlan manifest={m} room={room} stand={stand} dark /> : pic ? <div role="img" aria-label="The picture of this record" className="fill" style={{ backgroundImage: pic }} /> : <p>No picture yet.</p>}</div>
      <p className="inner small">
        {room ? `${room.name}${stand ? ', stand ' + (stand.name ?? stand.id) : ''}. ` : ''}
        {place && token === null && !madeHere(m) ? 'Walking in the museum, and seeing drafts in its rooms, wait for this museum’s next release.' : ''}
      </p>
    </section>
  )
}
