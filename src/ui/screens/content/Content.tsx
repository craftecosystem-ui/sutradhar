'use client'
import { LookOnly } from '../../shell/LookOnly'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { typeOf, type ContentType, type Field, type Manifest } from '../../../shared/manifest'
import type { Museum, RecordRow, Records, RecordState, SavedView } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { SelectField, TextField, Tick } from '../../controls/Field'
import { Empty, Loaded, Refused, Wait } from '../../controls/State'
import { Table, type Column, type Order } from '../../controls/Table'
import { Tabs, tabId } from '../../controls/Tabs'
import { useToast } from '../../controls/Toast'
import { api, path, words as wordsOf } from '../../lib/api'
import { download, toCsv } from '../../lib/csv'
import { needs, fieldAt, once } from '../../lib/fields'
import { may, useDrafts, useMe } from '../../lib/me'
import { kinds, recordHref, roomName, useManifest, useMuseum, useMuseumId } from '../../lib/museum'
import { inCell, sheetOf } from '../../lib/sheet'
import { know, useLate } from '../../lib/useGet'
import { usePages } from '../../lib/usePages'
import { at, inLanguage, say } from '../../lib/value'
import { Thumb } from '../../controls/Thumb'
import { SaveState, Title } from '../../shell/Title'
import { Bulk, told } from './Bulk'
import { Import } from './Import'
import { NewRecord } from './NewRecord'
import { Trash } from './Trash'
import { href } from '../../lib/pages'

export const RECORD_STATE: Record<RecordState, string> = { live: 'Live', changed: 'Changed', new: 'New', leaving: 'Will go', hidden: 'Hidden' }
const PANEL = 'records'

export function Content() {
  const museum = useMuseumId()
  const manifest = useManifest(museum)
  const about = useMuseum(museum)
  return (
    <Loaded got={manifest} what="Reading the museum">
      {(m) => (kinds(m).length ? <Inside key={museum} museum={museum} m={m} about={about.data} /> : (
        <>
          <Title>Content</Title>
          <LookOnly museum={museum} />
          <Empty title="No kinds of content yet">
            <p>Say first what this museum holds: sculptures, cloths, panels.</p>
            <Link className="btn main" href={href(museum, 'types')}>
              Content types
            </Link>
          </Empty>
        </>
      ))}
    </Loaded>
  )
}
/** Two numbers of the place or the light: what a curator compares most. */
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

function Inside({ museum, m, about }: { museum: string; m: Manifest; about: Museum | undefined }) {
  const me = useMe()
  const toast = useToast()
  const router = useRouter()
  const url = useSearchParams()
  const types = kinds(m)
  const type = (url.get('type') && typeOf(m, url.get('type') as string)) || types[0]
  const [q, setQ] = useState(url.get('q') ?? '')
  const late = useLate(q.trim())
  const room = url.get('room') ?? ''
  const state = url.get('state') ?? ''
  const exhibition = url.get('exhibition') ?? ''
  const empty = url.get('empty') ?? ''
  const sort = url.get('sort') ?? ''
  const down = url.get('down') ?? ''
  const [tight, setTight] = useState(false)
  const [chosen, setChosen] = useState<{ type: string; rows: Map<string, RecordRow> }>({ type: type.id, rows: new Map() })
  const [open, setOpen] = useState<'new' | 'import' | 'columns' | 'view' | 'trash' | null>(null)
  const [turn, setTurn] = useState(0)
  const [cols, setCols] = useState<{ type: string; list: string[] | null }>(() => ({ type: '', list: null }))
  const drafts = useDrafts(museum)
  const shown = (cols.type === type.id ? cols.list : typeof window === 'undefined' ? null : readCols(colKey(museum, type.id))) ?? usual(type)
  const l = usePages<Records['items'][number]>(path(['museums', museum, 'records'], { type: type.id, q: late, room, state, exhibition, empty, sort, down }), turn + '/' + (drafts.data?.total ?? drafts.data?.items.length ?? 0))
  const edits = may(me, museum, needs(m, type))

  const set = (p: Record<string, string>) => {
    const n = new URLSearchParams(url)
    for (const [k, v] of Object.entries(p)) if (v) n.set(k, v)
      else n.delete(k)
    router.replace('?' + n.toString(), { scroll: false })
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
      const p: Records = await api<Records>(path(['museums', museum, 'records'], { type: type.id, ...(all ? {} : { q: late, room, state, empty, sort, down }), exhibition, cursor, limit: 200 }))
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
  const now = views.find((v) => (Object.keys(query) as (keyof typeof query)[]).every((k) => (v.query[k] ?? '') === query[k]))
  const saveViews = async (next: SavedView[]) => {
    try {
      know('/me', await api('/me', { method: 'PATCH', body: { prefs: { views: next } } }))
    } catch (e) {
      toast({ text: wordsOf(e), bad: true })
    }
  }
  const use = (v: Record<string, string>) => {
    setQ(v.q ?? '')
    set({ room: '', state: '', exhibition: '', empty: '', ...v, q: '' })
  }

  const field = (f: Field): Column<RecordRow> => ({ key: 'f:' + f.path, head: f.label + (f.unit ? ` (${f.unit})` : ''), sorts: true, number: f.control === 'number' || f.control === 'slider', cell: (r) => { const v = at(r.item, f.path); return v === undefined || v === null || v === '' ? <span className="mute">{f.inherited?.says ?? 'Empty'}</span> : say(v, { ...(fieldAt(type, f.path, r.item) ?? f), unit: undefined }) } })
  const order: Order = sort ? { key: ['title', 'room', 'stand', 'state'].includes(sort) && sort !== type.titlePath ? sort : sort === type.titlePath ? 'title' : 'f:' + sort, down: !!down } : null
  const rooms = !!type.roomPath || !!type.standPath
  const columns = useMemo<Column<RecordRow>[]>(
    () => [
      { key: 'title', head: 'Title', sorts: true, width: type.picturePath ? '27%' : '32%', cell: (r) => <span className="line named">{type.picturePath ? <Thumb src={r.picture} m={m} /> : null}<Link href={recordHref(museum, r.type, r.id, r.exhibition)} prefetch={false} className="bold">{r.title || r.id}</Link></span> },
      ...(rooms && !(type.standPath && type.picturePath) ? [{ key: 'room', head: 'Room', sorts: true, cell: (r: RecordRow) => roomName(m, r.room) || <span className="mute">None</span> }] : []),
      ...(type.standPath ? [{ key: 'stand', head: 'Stand', sorts: true, width: type.picturePath ? '23%' : undefined, cell: (r: RecordRow) => { const words = r.stand ? (m.stands.find((s) => s.id === r.stand)?.name ?? r.stand) : roomName(m, r.room) || 'None'; return <span className="mute" title={[roomName(m, r.room), words].filter(Boolean).join(', ')}>{words}</span> } }] : []),
      ...once(type.fields).filter((f) => shown.includes(f.path)).map(field),
      { key: 'state', head: 'State', sorts: true, width: type.picturePath ? 150 : undefined, cell: (r) => RECORD_STATE[r.state] + (r.proposals ? `, ${r.proposals} proposed` : '') },
    ],
    // `shown` is a new list each time; its words are what counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [museum, m, type, rooms, shown.join('|')],
  )
  const finds = !!(late || room || state || empty)
  const none = finds ? 'Nothing fits. Change the search, the room or the state.' : `No ${type.plural.toLowerCase()} yet.`
  return (
    <>
      <Title
        right={
          <>
            <SaveState museum={museum} />
            {edits ? <button type="button" className="btn" onClick={() => setOpen('import')}>Import</button> : null}
            <button type="button" className="btn" disabled={busy} onClick={() => void exports()}>
              {busy ? 'One moment' : 'Export'}
            </button>
            {edits && type.many ? <button type="button" className="btn main" onClick={() => setOpen('new')}>New: {type.name}</button> : null}
          </>
        }
      >
        Content
      </Title>
      <LookOnly museum={museum} />
      <Tabs label="Kind of content" panelId={PANEL} tabs={types.map((t) => ({ value: t.id, label: t.plural }))} value={type.id} onPick={(v) => set({ type: v, state: '', room: '', empty: '', sort: '', down: '' })} />
      <div id={PANEL} role="tabpanel" aria-labelledby={tabId(PANEL, type.id)} className="stack wide">
        <div className="line end">
          <div style={{ flex: '2 1 220px' }}>
            <TextField label="Search" type="search" value={q} onText={setQ} placeholder="Title or stand" />
          </div>
          {rooms ? (
            <div style={{ flex: '1 1 170px' }}>
              <SelectField label="Room" value={room} empty="Every room" options={m.rooms.map((r) => ({ value: r.id, label: r.name }))} onPick={(v) => set({ room: v })} />
            </div>
          ) : null}
          <div style={{ flex: '1 1 150px' }}>
            <SelectField label="State" value={state} empty="Any state" options={Object.entries(RECORD_STATE).map(([value, label]) => ({ value, label }))} onPick={(v) => set({ state: v })} />
          </div>
          {about && about.exhibitions.length > 1 && type.of === 'exhibition' ? (
            <div style={{ flex: '1 1 170px' }}>
              <SelectField label="Exhibition" value={exhibition} empty="The one on show" options={about.exhibitions.map((e) => ({ value: e.id, label: e.title }))} onPick={(v) => set({ exhibition: v })} />
            </div>
          ) : null}
          <div style={{ flex: '1 1 170px' }}>
            <SelectField
              label="Saved view"
              value={now?.id ?? (state === 'changed' && !late && !room && !exhibition && !empty ? 'changed' : empty && !late && !room && !state && !exhibition && missing.some((x) => x.value === 'no:' + empty) ? 'no:' + empty : finds || exhibition ? 'now' : 'all')}
              options={[{ value: 'all', label: 'Everything' }, ...(finds || exhibition ? [{ value: 'now', label: 'As chosen here' }] : []), { value: 'changed', label: 'What was changed' }, ...missing, ...views.map((v) => ({ value: v.id, label: v.name })), { value: 'edit', label: 'Save or remove a view' }]}
              onPick={(v) => (v === 'edit' ? setOpen('view') : v === 'all' ? use({}) : v === 'changed' ? use({ state: 'changed' }) : v.startsWith('no:') ? use({ empty: v.slice(3) }) : use(views.find((x) => x.id === v)?.query ?? {}))}
            />
          </div>
          <button type="button" className="btn" aria-pressed={tight} onClick={() => setTight(!tight)}>
            Closer rows
          </button>
          <button type="button" className="btn" onClick={() => setOpen('columns')}>
            Columns
          </button>
          <button type="button" className="btn" onClick={() => setOpen('trash')}>
            Taken away
          </button>
        </div>
        {edits && pickedRows.length ? <Bulk key={type.id} museum={museum} manifest={m} type={type} rows={pickedRows} onClear={() => setChosen({ type: type.id, rows: new Map() })} onChanged={() => setTurn((n) => n + 1)} /> : null}
        {l.data ? (
          <>
            <Table label={type.plural} rows={l.data} columns={columns} id={key} title={(r) => r.title || r.id} tight={tight} oneLine chosen={edits ? new Set(picked.keys()) : undefined} onChosen={edits ? choose : undefined} onEnd={l.more} minWidth={300 + columns.length * 110} empty={none} order={order} onOrder={(o) => set({ sort: o ? o.key.replace(/^f:/, '') : '', down: o?.down ? '1' : '' })} />
            {l.error ? <Refused error={l.error} again={l.again} /> : null}
            <div role="status" className="mute">
              {l.busy ? 'Loading. ' : ''}
              {l.total !== undefined ? `${l.data.length} of ${l.total} shown.` : `${l.data.length} shown${l.next ? ', more as you scroll' : ''}.`}
              {l.next ? (
                <button type="button" className="word" disabled={l.busy} onClick={l.more}>
                  Show more
                </button>
              ) : null}
            </div>
          </>
        ) : l.error ? (
          <Refused error={l.error} again={l.again} />
        ) : (
          <Wait what={'Reading ' + type.plural.toLowerCase()} />
        )}
      </div>
      {open === 'new' ? <NewRecord museum={museum} manifest={m} type={type} exhibition={exhibition || undefined} onClose={() => setOpen(null)} /> : null}
      {open === 'import' ? (
        <Import museum={museum} type={type} read={() => everyRow(true)} onClose={() => setOpen(null)} onDone={(o) => { toast({ text: told(o), bad: !o.kept.length }); setTurn((n) => n + 1) }} />
      ) : null}
      {open === 'trash' ? <Trash museum={museum} manifest={m} onClose={() => setOpen(null)} onBack={() => setTurn((n) => n + 1)} /> : null}
      {open === 'columns' ? (
        <Dialog title="Columns" onClose={() => setOpen(null)}>
          <div>
            {once(type.fields).filter((f) => inCell(f) && f.path !== type.titlePath).map((f) => (
              <Tick
                key={f.path}
                label={f.label}
                checked={shown.includes(f.path)}
                onFlip={(on) => {
                  const list = on ? [...shown, f.path] : shown.filter((x) => x !== f.path)
                  setCols({ type: type.id, list })
                  try {
                    localStorage.setItem(colKey(museum, type.id), JSON.stringify(list))
                  } catch {
                    /* for this visit only */
                  }
                }}
              />
            ))}
          </div>
        </Dialog>
      ) : null}
      {open === 'view' ? <Views views={views} canSave={finds || !!exhibition} onClose={() => setOpen(null)} onSave={(name) => void saveViews([...me.prefs.views, { id: crypto.randomUUID(), name, museum, type: type.id, query: Object.fromEntries(Object.entries(query).filter(([, v]) => v)) }])} onRemove={(id) => void saveViews(me.prefs.views.filter((v) => v.id !== id))} /> : null}
    </>
  )
}
function Views({ views, canSave, onSave, onRemove, onClose }: { views: SavedView[]; canSave: boolean; onSave: (name: string) => void; onRemove: (id: string) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  return (
    <Dialog title="Saved views" onClose={onClose}>
      {canSave ? (
        <form
          className="line end"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) {
              onSave(name.trim())
              onClose()
            }
          }}
        >
          <TextField className="grow" label="Keep what is chosen now as" value={name} maxLength={60} onText={setName} data-first />
          <button type="submit" className="btn main" disabled={!name.trim()}>
            Save the view
          </button>
        </form>
      ) : (
        <p>Search, or choose a room or a state first. Then it can be kept here under a name.</p>
      )}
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
