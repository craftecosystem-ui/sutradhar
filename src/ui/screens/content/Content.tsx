'use client'
/**
 * The works of a museum as pictures, as a table or on the plan. A press on one opens it beside the list; the list stays where it is.
 */
import { LookOnly } from '../../shell/LookOnly'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { typeOf, type ContentType, type Field, type Manifest } from '../../../shared/manifest'
import type { Me, Museum, RecordRow, Records, SavedView } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { TextField, Tick } from '../../controls/Field'
import { Loaded, Refused, Wait } from '../../controls/State'
import { Columns } from '../../controls/Columns'
import { Table, type Column, type Order } from '../../controls/Table'
import { Menu } from '../../controls/Menu'
import { useToast } from '../../controls/Toast'
import { api, path, words as wordsOf } from '../../lib/api'
import { download, toCsv } from '../../lib/csv'
import { needs, fieldAt, once } from '../../lib/fields'
import { may, useMe, useOpenDrafts } from '../../lib/me'
import { kinds, recordHref, roomName, useManifest, useMuseum, useMuseumId } from '../../lib/museum'
import { inCell, sheetOf } from '../../lib/sheet'
import { useBeginning } from '../../lib/fullest'
import { know, useLate } from '../../lib/useGet'
import { usePages } from '../../lib/usePages'
import { at, inLanguage, say } from '../../lib/value'
import { Thumb } from '../../controls/Thumb'
import { Whereabouts } from './Whereabouts'
import { IconButton } from '../../controls/Button'
import { Icon, type IconName } from '../../controls/icons'
import { Pill, Select } from '../../controls/Select'
import { setClose, useClose } from '../../shell/theme'
import { setAgent } from '../../shell/agent'
import { Seek } from '../../shell/Seek'
import { NAME, Order as Sort, TIME, Usual, type Way } from '../../shell/Order'
import { lineOf as lineFor, saidIn } from '../../lib/useList'
import { dayOf } from '../../lib/when'
import { sayAbout } from '../../lib/about'
import { change, takeBack } from '../../lib/edits'
import { smallPictureOf } from '../../../shared/manifest'
import { safeUrl } from '../../lib/safeUrl'
import { typed, useCells, writable } from './cells'
import { Beginning, Bones, RECORD_STATE, StateChip } from './look'
import { OnPlan } from './OnPlan'
import { RecordPanel } from './RecordPanel'
import { Bulk, told } from './Bulk'
import { Import } from './Import'
import { NewRecord } from './NewRecord'
import { Trash } from './Trash'
import { href } from '../../lib/pages'

export { RECORD_STATE }
export function Content() {
  const museum = useMuseumId()
  const manifest = useManifest(museum)
  const about = useMuseum(museum)
  return (
    <Loaded got={manifest} what="Reading the museum">
      {(m) => (kinds(m).length ? <Opens key={museum} museum={museum} m={m} about={about.data} /> : (
        <>
          <LookOnly museum={museum} />
          <Beginning title="No kinds of content yet" act={<Link className="btn main" href={href(museum, 'types')}>Add a kind</Link>}>
            Say first what this museum holds: sculptures, cloths, panels.
          </Beginning>
        </>
      ))}
    </Loaded>
  )
}
/** What a table shows until somebody chooses: of works with a picture who made them and in which tradition, else measures and light. */
const usual = (t: ContentType) => {
  const all = once(t.fields).filter((f) => !f.when && inCell(f))
  const words = t.picturePath ? all.filter((f) => f.group === 'Label' && f.control === 'text' && f.path !== t.titlePath) : []
  return (words.length ? words : all.filter((f) => (f.control === 'number' || f.control === 'slider') && (f.group === 'Place' || f.group === 'Light'))).slice(0, words.length ? 3 : 2).map((f) => f.path)
}
const colKey = (museum: string, type: string) => `sutradhar.columns:${museum}:${type}`
function readCols(k: string): string[] | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(k) ?? 'null')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : null
  } catch {
    return null
  }
}

function readWidths(k: string): Record<string, number> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(k) ?? 'null')
    return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter((x): x is [string, number] => typeof x[1] === 'number')) : {}
  } catch {
    return {}
  }
}

type View = 'pictures' | 'table' | 'plan'
const VIEWS: { value: View; label: string; icon: IconName }[] = [{ value: 'pictures', label: 'Pictures', icon: 'pictures' }, { value: 'table', label: 'Table', icon: 'table' }, { value: 'plan', label: 'Plan', icon: 'plan' }]
const viewKey = (museum: string) => 'sutradhar.view:' + museum
const readView = (museum: string): View | null => {
  try {
    const v = localStorage.getItem(viewKey(museum))
    return VIEWS.find((x) => x.value === v)?.value ?? null
  } catch {
    return null
  }
}

/** "Lantern, 3 of 10": many works of a museum have the same name. */
const calls = (r: RecordRow) => (r.title || r.id) + (r.twin ? `, ${r.twin.at} of ${r.twin.of}` : '')
/** Without a kind in the address it opens on the one last used here (lib/fullest.ts). A link that names a work, looks for something or asks for a new one was written for the first kind. */
function Opens({ museum, m, about }: { museum: string; m: Manifest; about: Museum | undefined }) {
  const me = useMe(), url = useSearchParams(), router = useRouter(), types = kinds(m), asked = url.get('type'), last = me.prefs.kinds?.[museum], said = !!url.get('type'), old = !said && ['open', 'do', 'q', 'room', 'state', 'empty', 'sort'].some((k) => url.get(k))
  const full = useBeginning(museum, m, types, last, !said && !old), first = old ? types[0] : full
  // the address says which kind is shown, or a reload and a copied link would show another one
  const write = !said && !old && first && first !== types[0] ? first.id : null
  // what the program chose itself is not yet used; opening something in it is
  const own = useRef<string | null>(null), used = (asked && types.some((t) => t.id === asked) && (asked !== own.current || url.get('open')) ? asked : null) ?? (!said && url.get('open') ? types[0].id : null)
  useEffect(() => { if (write) { own.current = write; router.replace('?type=' + encodeURIComponent(write), { scroll: false }) } }, [write, router])
  // where it cannot be kept, the next visit begins as the first one did
  useEffect(() => { if (used && used !== last) void api<Me>('/me', { method: 'PATCH', body: { prefs: { kinds: { [museum]: used } } } }).then((x) => know('/me', x), () => {}) }, [used, last, museum])
  return first ? <Inside museum={museum} m={m} about={about} first={first} /> : <Wait what="Reading the museum" />
}
function Inside({ museum, m, about, first }: { museum: string; m: Manifest; about: Museum | undefined; first: ContentType }) {
  const me = useMe()
  const toast = useToast()
  const router = useRouter()
  const url = useSearchParams()
  const types = kinds(m)
  const type = (url.get('type') && typeOf(m, url.get('type') as string)) || first
  const [q, setQ] = useState(url.get('q') ?? '')
  const late = useLate(q.trim())
  const room = url.get('room') ?? ''
  const state = url.get('state') ?? ''
  const exhibition = url.get('exhibition') ?? ''
  const empty = url.get('empty') ?? ''
  const by = url.get('by') ?? ''
  // the order is kept with the person, for each kind; what the address says goes first
  const listed = `content.${museum}.${type.id}`.toLowerCase().replace(/[^a-z0-9.-]/g, '-').slice(0, 80)
  const [orders, setOrders] = useState<Record<string, string>>({})
  const { sort = '', down = '' } = saidIn(new URLSearchParams(url), ['sort', 'down']) ?? saidIn(new URLSearchParams(orders[listed] ?? me.prefs.lists?.[listed] ?? ''), ['sort', 'down']) ?? {}
  const close = useClose()
  const [asked, setAsked] = useState<View | null>(() => (url.get('col') ? 'table' : readView(museum)))
  const views3 = VIEWS.filter((v) => (v.value !== 'pictures' || type.picturePath) && (v.value !== 'plan' || (type.standPath && m.rooms.length)))
  const view = views3.find((v) => v.value === asked)?.value ?? views3[0].value
  const seeAs = (v: View) => {
    setAsked(v)
    try {
      localStorage.setItem(viewKey(museum), v)
    } catch {
      /* for this visit only */
    }
  }
  // no picture, but a place in a room
  const placed = !type.picturePath && !!type.roomPath && type.fields.some((f) => f.control === 'point' && !f.path.includes('[]'))
  const [chosen, setChosen] = useState<{ type: string; rows: Map<string, RecordRow> }>({ type: type.id, rows: new Map() })
  type Box = 'new' | 'import' | 'view' | 'trash'
  const [box, setBox] = useState<Box | null>(null)
  // "New artwork" and "Import" can also be asked for from the field above, on any page
  const asks = url.get('do')
  const open: Box | null = box ?? (asks === 'new' || asks === 'import' ? asks : null)
  const [turn, setTurn] = useState(0)
  const [cols, setCols] = useState<{ type: string; list: string[] | null }>(() => ({ type: '', list: null }))
  // typing in the table itself
  const [write, setWrite] = useState(false)
  const drafts = useOpenDrafts(museum)
  // one column more, asked for by who led here
  const col = url.get('col') ?? ''
  const kept = (cols.type === type.id ? cols.list : typeof window === 'undefined' ? null : readCols(colKey(museum, type.id))) ?? usual(type)
  const shown = col && !kept.includes(col) ? [...kept, col] : kept
  const l = usePages<Records['items'][number]>(path(['museums', museum, 'records'], { type: type.id, q: late, room, state, exhibition, empty, by, sort, down }), turn + '/' + (drafts.data?.total ?? drafts.data?.items.length ?? 0))
  const again = useCallback(() => setTurn((n) => n + 1), [])
  const edits = may(me, museum, needs(m, type))

  const set = (p: Record<string, string>) => {
    const n = new URLSearchParams(url)
    for (const [k, v] of Object.entries(p)) if (v) n.set(k, v)
      else n.delete(k)
    router.replace('?' + n.toString(), { scroll: false })
  }
  const sorted = (p: Record<string, string>, more: Record<string, string> = {}) => {
    const line = lineFor({ sort: p.sort ?? '', down: p.down ?? '' })
    set({ ...more, sort: p.sort ?? '', down: p.down ?? '' })
    setOrders((o) => ({ ...o, [listed]: line }))
    // where it cannot be kept, it holds for this visit
    void api<Me>('/me', { method: 'PATCH', body: { prefs: { lists: { [listed]: line } } } }).then((x) => know('/me', x), () => {})
  }
  const setOpen = (b: Box | null) => {
    setBox(b)
    if (!b && asks) set({ do: '' })
  }
  const key = (r: RecordRow) => `${r.exhibition ?? ''}/${r.id}`
  const picked = chosen.type === type.id ? chosen.rows : new Map<string, RecordRow>()
  // an edit needs the newest stamp, so a chosen row is always read from the list when it is there
  const pickedRows = [...picked].map(([k, r]) => l.data?.find((x) => key(x) === k) ?? r)
  const choose = (s: Set<string>) => setChosen({ type: type.id, rows: new Map([...s].flatMap((k) => { const r = l.data?.find((x) => key(x) === k) ?? picked.get(k); return r ? [[k, r] as const] : [] })) })

  const everyRow = async (all: boolean) => {
    const out: RecordRow[] = []
    let cursor: string | null = null
    do {
      const p: Records = await api<Records>(path(['museums', museum, 'records'], { type: type.id, ...(all ? {} : { q: late, room, state, empty, by, sort, down }), exhibition, cursor, limit: 200 }))
      out.push(...p.items)
      cursor = p.next
    } while (cursor)
    return out
  }
  const [busy, setBusy] = useState(false)
  const exports = async () => {
    setBusy(true)
    try {
      const rows = await everyRow(false)
      download(`${museum}-${type.id}.csv`, toCsv(sheetOf(type, rows)))
      toast(`${rows.length} exported.`)
    } catch (e) {
      toast({ text: wordsOf(e), bad: true })
    }
    setBusy(false)
  }
  // what is missing: the title in a language, a licence, a picture
  const words = type.fields.find((f) => f.path === type.titlePath)?.translations
  const missing = [...(words?.languages ?? []).map((l) => ({ value: 'no:' + inLanguage(words!.path, l), label: `No ${m.languages.find((x) => x.id === l)?.name ?? l} title yet` })), ...once(type.fields).filter((f) => !f.required && (/licen[cs]e$/i.test(f.path) || f.path === type.picturePath)).map((f) => ({ value: 'no:' + f.path, label: `Without: ${f.label.toLowerCase()}` }))]
  const views = me.prefs.views.filter((v) => v.museum === museum && v.type === type.id)
  const query = { q: late, room, state, exhibition, empty }
  const putCols = (list: string[]) => {
    setCols({ type: type.id, list })
    try {
      localStorage.setItem(colKey(museum, type.id), JSON.stringify(list))
    } catch {
      /* for this visit only */
    }
  }
  // widths drawn by hand, kept in this browser as the columns are
  const [drawn, setDrawn] = useState<{ type: string; list: Record<string, number> }>({ type: '', list: {} })
  const widths = drawn.type === type.id ? drawn.list : typeof window === 'undefined' ? {} : readWidths(colKey(museum, type.id) + ':widths')
  const putWidths = (list: Record<string, number>) => {
    setDrawn({ type: type.id, list })
    try {
      localStorage.setItem(colKey(museum, type.id) + ':widths', JSON.stringify(list))
    } catch {
      /* for this visit only */
    }
  }
  // how it is looked at belongs to a view too; a view kept before these were says nothing about them
  const looks: Record<string, string> = { sort, down, as: view, cols: shown.join(' ') }
  const now = views.find((v) => (Object.keys(query) as (keyof typeof query)[]).every((k) => (v.query[k] ?? '') === query[k]) && Object.keys(looks).every((k) => !('as' in v.query) || (v.query[k] ?? '') === looks[k]))
  const saveViews = async (next: SavedView[]) => {
    try {
      know('/me', await api('/me', { method: 'PATCH', body: { prefs: { views: next } } }))
    } catch (e) {
      toast({ text: wordsOf(e), bad: true })
    }
  }
  const use = ({ as, cols: c, ...v }: Record<string, string>) => {
    setQ(v.q ?? '')
    if (as) {
      const to = VIEWS.find((x) => x.value === as)
      if (to) seeAs(to.value)
      putCols((c ?? '').split(' ').filter(Boolean))
    }
    set({ room: '', state: '', by: '', exhibition: '', empty: '', ...(as ? { sort: '', down: '', col: '' } : {}), ...v, q: '' })
  }

  const field = (f: Field): Column<RecordRow> => ({ key: 'f:' + f.path, head: f.label + (f.unit ? ` (${f.unit})` : ''), sorts: true, number: f.control === 'number' || f.control === 'slider', cell: (r) => { const v = at(r.item, f.path); return v === undefined || v === null || v === '' ? <span className="mute">{f.inherited?.says ?? 'Empty'}</span> : say(v, { ...(fieldAt(type, f.path, r.item) ?? f), unit: undefined }) } })
  const order: Order = sort ? { key: ['title', 'room', 'stand', 'state', 'changed', 'changedBy'].includes(sort) && sort !== type.titlePath ? sort : sort === type.titlePath ? 'title' : 'f:' + sort, down: !!down } : null
  const rooms = !!type.roomPath || !!type.standPath
  const called = type.fields.find((f) => f.path === type.titlePath)
  const columns = useMemo<Column<RecordRow>[]>(
    () => [
      { key: 'title', head: 'Title', sorts: true, ...(write && called && typed(called) && may(me, museum, needs(m, type, called.path)) ? writable(type, called) : {}), width: type.picturePath ? '30%' : '32%', cell: (r) => <span className="named">{type.picturePath ? <Thumb src={r.picture} m={m} /> : placed ? <Whereabouts m={m} t={type} r={r} /> : null}<span className="t">{r.title || r.id}</span>{r.twin ? <span className="s num whole"> {r.twin.at} of {r.twin.of}</span> : null}{r.built ? <span className="s">From the museum’s build</span> : null}</span> },
      ...(rooms && !(type.standPath && type.picturePath) ? [{ key: 'room', head: 'Room', sorts: true, cell: (r: RecordRow) => roomName(m, r.room) || <span className="mute">None</span> }] : []),
      ...(type.standPath ? [{ key: 'stand', head: 'Stand', sorts: true, width: type.picturePath ? '23%' : undefined, cell: (r: RecordRow) => { const words = r.stand ? (m.stands.find((s) => s.id === r.stand)?.name ?? r.stand) : roomName(m, r.room) || 'None'; return <span className="mute">{words}</span> } }] : []),
      ...shown.flatMap((p) => once(type.fields).find((f) => f.path === p) ?? []).map((f) => (write && typed(f) && inCell(f) && may(me, museum, needs(m, type, f.path)) ? { ...field(f), ...writable(type, f) } : field(f))),
      ...(sort === 'changed' || sort === 'changedBy' || by ? [{ key: 'changed', head: 'Last changed', sorts: true, cell: (r: RecordRow) => <span className="mute">{r.changedAt ? dayOf(r.changedAt) : 'No change known'}{r.changedBy ? `, ${r.changedBy}` : ''}</span> }] : []),
      { key: 'state', head: 'State', sorts: true, width: type.picturePath ? 150 : undefined, cell: (r) => <StateChip state={r.state} proposals={r.proposals} always /> },
    ],
    // `shown` is a new list each time; its words are what counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [museum, m, type, rooms, shown.join('|'), write, sort, by],
  )
  const finds = !!(late || room || state || empty || by)
  const ways: Way[] = [{ key: 'own', name: 'As the museum has them' }, { key: 'title', name: 'Name', ...NAME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'changedBy', name: 'By whom', ...NAME }, ...(rooms ? [{ key: 'room', name: 'Room' }] : []), { key: 'state', name: 'State' }]
  const other = type.fields.find((f) => f.path === sort && f.path !== type.titlePath)
  // ---- the record beside the list
  const cells = useCells({ museum, type, rows: l.data, again, name: key })
  const rows = cells.rows
  const openKey = url.get('open') ?? ''
  const [ex, openId] = [openKey.slice(0, Math.max(0, openKey.indexOf('/'))), openKey.slice(openKey.indexOf('/') + 1)]
  // an address written by hand, or by a page that does not know the exhibition, names only the work
  const exact = rows?.findIndex((r) => key(r) === openKey) ?? -1
  const at1 = exact < 0 && !ex && openId ? (rows?.findIndex((r) => r.id === openId) ?? -1) : exact
  const openRow = at1 >= 0 && rows ? key(rows[at1]) : openKey
  const field1 = useRef<HTMLDivElement>(null)
  const put = (k: string, how: 'push' | 'replace') => {
    const n = new URLSearchParams(window.location.search)
    if (k) n.set('open', k)
    else n.delete('open')
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', '?' + n.toString())
  }
  /** With the keyboard, Enter goes on into what it opened: from the list one would come there only behind all other works. Escape goes back to the line. */
  const toPanel = () => { let n = 0; const go = () => { const h = document.querySelector<HTMLElement>('.sidepanel h2'); if (h) h.focus(); else if (n++ < 30) requestAnimationFrame(go) }; requestAnimationFrame(go) }
  // the same for a work that a link on another page has opened
  const came = useRef(!!openKey)
  useEffect(() => { if (came.current) toPanel(); came.current = false }, [])
  const show = (r: RecordRow) => put(key(r), openKey ? 'replace' : 'push')
  /** Its card, its line on the plan, or its row in the table. */
  const lineOf = (k: string) => {
    const all = [...(field1.current?.querySelectorAll<HTMLElement>('[data-key]') ?? [])]
    return all.find((x) => x.dataset.key === k) ?? field1.current?.querySelector<HTMLElement>(`tr[data-row="${rows?.findIndex((r) => key(r) === k) ?? -1}"]`)
  }
  const focusRow = (k: string) => requestAnimationFrame(() => {
    const el = lineOf(k)
    ;(el?.matches('a, button') ? el : el?.querySelector<HTMLElement>('.go, a, button'))?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'nearest' })
  })
  const shut = () => {
    put('', 'replace')
    focusRow(openRow)
  }
  const step = (by: 1 | -1) => {
    const n = rows?.[at1 + by]
    if (!n) return
    put(key(n), 'replace')
    if (rows && at1 + by >= rows.length - 5) l.more()
    lineOf(key(n))?.scrollIntoView({ block: 'nearest' })
  }
  /** A second press on what is open is the way into the whole editor. */
  const press = (r: RecordRow, e?: { type: string; detail?: number }) => {
    if (key(r) === openRow) return router.push(recordHref(museum, r.type, r.id, r.exhibition))
    show(r)
    if (e?.type === 'click' && e.detail === 0) toPanel()
  }
  const away = async (r: RecordRow) => {
    try {
      const o = await change(museum, [{ type: r.type, id: r.id, base: r.base, op: 'delete', path: '', ...(r.exhibition ? { exhibition: r.exhibition } : {}) }])
      toast({ text: o.kept.length ? `“${r.title || r.id}” goes when you publish.` : told(o), bad: !o.kept.length, undo: o.kept.length ? () => void takeBack(museum, o.kept).then(again, (e: unknown) => toast({ text: wordsOf(e), bad: true })) : undefined })
    } catch (e) {
      toast({ text: wordsOf(e), bad: true })
    }
    again()
  }
  const acts = (r: RecordRow) => (
    <>
      <IconButton icon="agents" label={'Ask the agent about ' + (r.title || r.id)} onClick={() => { show(r); sayAbout({ museum, type: r.type, id: r.id, title: r.title || r.id, exhibition: r.exhibition }); setAgent(true) }} size={18} />
      <IconButton icon="expand" label={'The whole editor of ' + (r.title || r.id)} onClick={() => router.push(recordHref(museum, r.type, r.id, r.exhibition))} size={18} />
      {edits && type.many && r.state !== 'leaving' ? <IconButton icon="bin" label={'Take away ' + (r.title || r.id)} onClick={() => void away(r)} size={18} /> : null}
    </>
  )
  // what tells one “Fragment” from the next: the first thing the label says of it, then where it is
  const tells = usual(type)[0], tell = type.fields.find((f) => f.path === tells)
  const under = (r: RecordRow) => { const v = type.picturePath && tells ? at(r.item, tells) : null; return [sort === 'changed' ? (r.changedAt ? dayOf(r.changedAt) : 'No change known') : '', sort === 'changedBy' ? (r.changedBy ?? '') : '', v ? say(v, tell) : '', r.stand ? (m.stands.find((s) => s.id === r.stand)?.name ?? '') : roomName(m, r.room)].filter(Boolean).join(', ') || 'In no room' }
  // the first filled button belongs to the tray as soon as there is something to publish
  const waits = drafts.data?.total ?? drafts.data?.items.length ?? 0
  const none = finds ? (
    <Beginning title="Nothing fits" act={<button type="button" className="btn" onClick={() => use({})}>Show everything</button>}>{late ? <Elsewhere museum={museum} types={types.filter((t) => t !== type)} q={late} onPick={(t) => set({ type: t.id, q: late, state: '', room: '', empty: '', sort: '', down: '', open: '' })} /> : null}Another word, room or state may.</Beginning>
  ) : (
    <Beginning title={`No ${type.plural.toLowerCase()} yet`} act={edits && type.many ? <button type="button" className="btn main" onClick={() => setOpen('new')}>New {type.name.toLowerCase()}</button> : undefined}>
      {edits ? 'Begin with one: its title is enough. The rest can follow.' : 'Who may change this museum adds the first one.'}
    </Beginning>
  )
  const viewNow = now?.id ?? (state === 'changed' && !late && !room && !exhibition && !empty ? 'changed' : empty && !late && !room && !state && !exhibition && missing.some((x) => x.value === 'no:' + empty) ? 'no:' + empty : '')
  const spoken = l.total !== undefined ? l.total : rows && !l.next ? rows.length : undefined
  return (
    <>
      <LookOnly museum={museum} />
      <div className="title content-title">
        <h1>
          {type.plural}
          {spoken !== undefined ? <span className="n num" role="status">{spoken.toLocaleString('en-IN')}<span className="hide"> shown here</span></span> : null}
        </h1>
        <Menu
          label="More to do"
          icon="more"
          items={[
            ...(edits ? [{ label: 'Import a table (CSV)', onPick: () => setOpen('import') }] : []),
            { label: busy ? 'Exporting' : 'Export what is shown (CSV)', onPick: () => void exports(), not: busy ? 'One moment' : undefined },
            { label: close ? 'Comfortable lines' : 'Closer lines', onPick: () => setClose(!close) },
            { label: 'Taken away', onPick: () => setOpen('trash') },
          ]}
        />
        {edits && type.many ? (
          <button type="button" className={'btn new' + (waits ? '' : ' main')} aria-keyshortcuts="n" aria-label={'New ' + type.name.toLowerCase()} onClick={() => setOpen('new')}>
            <Icon name="plus" size={18} />
            <span className="wide">New {type.name.toLowerCase()}</span>
          </button>
        ) : null}
      </div>
      <div className="filters">
        <Seek label={'Find: ' + type.plural.toLowerCase()} hint="Title or stand" value={q} onText={setQ} />
        {types.length > 1 ? <Select aria-label="Kind" className="kind" value={type.id} options={types.map((t) => ({ value: t.id, label: t.plural }))} onPick={(v) => set({ type: v, state: '', room: '', by: '', empty: '', sort: '', down: '', open: '' })} /> : null}
        {rooms ? <Pill label="Room" empty="Every room" value={room} options={m.rooms.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => set({ room: v })} /> : null}
        <Pill label="State" empty="Any state" value={state} options={Object.entries(RECORD_STATE).map(([value, label]) => ({ value, label }))} onPick={(v) => set({ state: v })} />
        {l.data?.length || by ? <Pill label="By whom" empty="Everybody" value={by} options={[...new Set([...(l.people ?? []), ...(by ? [by] : [])])].map((x) => ({ value: x, label: x }))} onPick={(v) => set({ by: v })} /> : null}
        <Sort ways={other ? [...ways, { key: other.path, name: other.label, up: 'upwards', down: 'downwards' }] : ways} begin="own" list={{ said: { sort: sort === type.titlePath ? 'title' : sort, down }, put: sorted }} />
        <Usual list={{ other: finds || !!sort || !!exhibition, usual: () => { setQ(''); sorted({}, { q: '', room: '', state: '', exhibition: '', empty: '', by: '' }) } }} />
        {about && about.exhibitions.length > 1 && type.of === 'exhibition' ? <Pill label="Exhibition" empty="The one on show" value={exhibition} options={about.exhibitions.map((e) => ({ value: e.id, label: e.title }))} onPick={(v) => set({ exhibition: v })} /> : null}
        <Pill
          label="View"
          empty="Everything"
          value={viewNow}
          options={[{ value: 'changed', label: 'What was changed' }, ...missing, ...views.map((v) => ({ value: v.id, label: v.name })), { value: 'edit', label: 'Save or remove a view' }]}
          onPick={(v) => (v === 'edit' ? setOpen('view') : !v ? use(now?.query.as ? { as: view, cols: usual(type).join(' ') } : {}) : v === 'changed' ? use({ state: 'changed' }) : v.startsWith('no:') ? use({ empty: v.slice(3) }) : use(views.find((x) => x.id === v)?.query ?? {}))}
        />
        {view === 'table' ? <Columns all={once(type.fields).filter((f) => inCell(f) && f.path !== type.titlePath).map((f) => ({ key: f.path, label: f.label }))} shown={shown} usual={usual(type)} onShown={putCols} /> : null}
        {view === 'table' && edits ? <button type="button" className="btn" aria-pressed={write} onClick={() => setWrite(!write)}><Icon name="pencil" size={18} />Type in the table</button> : null}
        {views3.length > 1 ? (
          <div role="group" aria-label="See as" className="switch">
            {views3.map((v) => (
              <button key={v.value} type="button" aria-pressed={view === v.value} aria-label={v.label} onClick={() => seeAs(v.value)}>
                <Icon name={v.icon} size={18} />
                <span className="wide">{v.label}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {edits && pickedRows.length ? <Bulk key={type.id} begin={col} museum={museum} manifest={m} type={type} rows={pickedRows} onClear={() => setChosen({ type: type.id, rows: new Map() })} onChanged={again} /> : null}
      <div ref={field1} className="list-field" onKeyDown={cells.onKeyDown}>
        {rows ? (
          <>
            {!rows.length ? none : view === 'table' ? (
              <Table label={type.plural} rows={rows} columns={columns} id={key} title={calls} oneLine chosen={edits ? new Set(picked.keys()) : undefined} onChosen={edits ? choose : undefined} onEnd={l.more} minWidth={300 + columns.length * 110} order={order} onOrder={(o) => sorted({ sort: o ? o.key.replace(/^f:/, '') : '', down: o?.down ? '1' : '' })} onOpen={press} open={openRow || null} href={(r) => recordHref(museum, r.type, r.id, r.exhibition)} acts={acts} widths={widths} onWidths={putWidths} {...(write && edits ? { onCells: cells.give, onLeftOut: cells.leftOut } : {})} />
            ) : view === 'plan' ? (
              <OnPlan museum={museum} m={m} type={type} rows={rows} next={l.next} more={l.more} open={at1 >= 0 ? rows[at1] : undefined} onOpen={show} />
            ) : (
              <Pictures museum={museum} m={m} rows={rows} name={key} open={openRow} onOpen={press} acts={acts} chosen={edits ? picked : null} onChosen={choose} onEnd={l.more} under={under} />
            )}
            {l.error ? <Refused error={l.error} again={l.again} /> : null}
            {l.next && view !== 'plan' ? (
              <button type="button" className="btn more" disabled={l.busy} onClick={l.more}>
                {l.busy ? 'One moment' : 'Show more'}
              </button>
            ) : null}
          </>
        ) : l.error ? <Refused error={l.error} again={l.again} /> : <Bones as={view === 'table' ? 'table' : 'pictures'} what={'Reading ' + type.plural.toLowerCase()} />}
      </div>
      {openId ? <RecordPanel key={type.id} museum={museum} m={m} t={type} id={openId} exhibition={(at1 >= 0 ? rows?.[at1].exhibition : ex) || null} twin={at1 >= 0 ? rows?.[at1].twin : undefined} alone={!!rows && at1 < 0} place={at1 >= 0 ? { at: at1 + 1, of: l.total ?? rows?.length ?? 0 } : undefined} onStep={at1 >= 0 ? step : undefined} onClose={shut} onChanged={again} /> : null}
      {open === 'new' && edits && type.many ? <NewRecord museum={museum} manifest={m} type={type} exhibition={exhibition || undefined} onClose={() => setOpen(null)} /> : null}
      {open === 'import' && edits ? (
        <Import museum={museum} type={type} exhibition={exhibition || undefined} read={() => everyRow(true)} onClose={() => setOpen(null)} onDone={(o) => { toast({ text: told(o), bad: !o.kept.length }); setTurn((n) => n + 1) }} />
      ) : null}
      {open === 'trash' ? <Trash museum={museum} manifest={m} onClose={() => setOpen(null)} onBack={() => setTurn((n) => n + 1)} /> : null}
      {open === 'view' ? <Views views={views} onClose={() => setOpen(null)} onSave={(name) => void saveViews([...me.prefs.views, { id: crypto.randomUUID(), name, museum, type: type.id, query: { ...Object.fromEntries(Object.entries({ ...query, ...looks }).filter(([, v]) => v)), as: view } }])} onRemove={(id) => void saveViews(me.prefs.views.filter((v) => v.id !== id))} /> : null}
    </>
  )
}
/** The same words among the other kinds: who looks for a lamp does not know that it is kept under Objects. */
function Elsewhere({ museum, types, q, onPick }: { museum: string; types: ContentType[]; q: string; onPick: (t: ContentType) => void }) {
  const [found, setFound] = useState<{ t: ContentType; n: number }[]>([])
  const ids = types.map((t) => t.id).join()
  useEffect(() => {
    let gone = false
    void Promise.all(types.map(async (t) => { const r = await api<Records>(path(['museums', museum, 'records'], { type: t.id, q, limit: 1 })).catch(() => null); return { t, n: r?.total ?? r?.items.length ?? 0 } })).then((l) => !gone && setFound(l.filter((x) => x.n)))
    return () => { gone = true }
    // `types` is a new list each time; its names are what counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [museum, ids, q])
  return found.length ? <span role="status" className="line" style={{ justifyContent: 'center', marginBottom: 12 }}>{found.map(({ t, n }) => <button key={t.id} type="button" className="btn main" onClick={() => onPick(t)}>{n} in {t.plural}</button>)}</span> : null
}
/** Works as pictures. The arrows go through them as they lie on the page. */
function Pictures({ museum, m, rows, name, open, onOpen, acts, chosen, onChosen, onEnd, under }: { /** The line below the title. */ under: (r: RecordRow) => string;  museum: string; m: Manifest; rows: RecordRow[]; name: (r: RecordRow) => string; open: string; onOpen: (r: RecordRow, e?: MouseEvent) => void; acts: (r: RecordRow) => ReactNode; chosen: ReadonlyMap<string, RecordRow> | null; onChosen: (s: Set<string>) => void; onEnd: () => void }) {
  const end = useRef<HTMLLIElement>(null)
  useEffect(() => {
    const el = end.current
    if (!el) return
    const o = new IntersectionObserver((l) => l.some((x) => x.isIntersecting) && onEnd(), { rootMargin: '900px' })
    o.observe(el)
    return () => o.disconnect()
  }, [onEnd, rows.length])
  const move = (e: KeyboardEvent<HTMLUListElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) || !(e.target as HTMLElement).matches('.cover')) return
    e.preventDefault()
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('.cover')], i = all.indexOf(e.target as HTMLElement), y = all[0].getBoundingClientRect().top
    const across = all.findIndex((x) => x.getBoundingClientRect().top > y + 4), by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : (e.key === 'ArrowDown' ? 1 : -1) * (across < 0 ? all.length : across)
    all[i + by]?.focus()
    if (open && rows[i + by]) onOpen(rows[i + by])
  }
  return (
    <ul className={'pictures' + (chosen?.size ? ' choosing' : '')} onKeyDown={move}>
      {rows.map((r) => {
        const k = name(r), src = safeUrl(r.picture ? smallPictureOf(m, r.picture) : null, 'image', m.address), called = calls(r)
        return (
          <li key={k} data-key={k} data-open={k === open || undefined} className={'work' + (k === open ? ' open' : '') + (chosen?.has(k) ? ' chosen' : '')}>
            <a className="cover go-work" href={recordHref(museum, r.type, r.id, r.exhibition)} aria-current={k === open ? 'true' : undefined} onClick={(e: MouseEvent) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); onOpen(r, e) }}>
              <span className="shot">{src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <span className="s">No picture yet</span>}</span>
              <span className="t">{r.title || r.id}{r.twin ? <span className="s num"> {r.twin.at} of {r.twin.of}</span> : null}</span>
              <span className="s">{under(r)}</span>
              {r.built ? <span className="s">From the museum’s build</span> : null}
            </a>
            <StateChip state={r.state} proposals={r.proposals} />
            {chosen ? <div className="pickone"><Tick bare label={'Choose ' + called} checked={chosen.has(k)} onFlip={(on) => { const s = new Set(chosen.keys()); if (on) s.add(k); else s.delete(k); onChosen(s) }} /></div> : null}
            <span className="workacts">{acts(r)}</span>
          </li>
        )
      })}
      <li ref={end} aria-hidden="true" className="end" />
    </ul>
  )
}
function Views({ views, onSave, onRemove, onClose }: { views: SavedView[]; onSave: (name: string) => void; onRemove: (id: string) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  return (
    <Dialog title="Saved views" onClose={onClose}>
      <p>A view keeps what is found, the order, the columns, and whether it is pictures, a table or a plan.</p>
      <form
        className="line end"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          onSave(name.trim())
          onClose()
        }}
      >
        <TextField className="grow" label="Keep what is chosen now as" value={name} maxLength={60} onText={setName} data-first />
        <button type="submit" className="btn main" disabled={!name.trim()}>
          Save the view
        </button>
      </form>
      {views.map((v) => (
        <div key={v.id} className="line">
          <span className="grow wrap">{v.name}</span>
          <button type="button" className="btn small" aria-label={'Remove the view ' + v.name} onClick={() => onRemove(v.id)}>
            Remove
          </button>
        </div>
      ))}
    </Dialog>
  )
}
