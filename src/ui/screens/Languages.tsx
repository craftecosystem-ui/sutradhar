'use client'
import { Icon } from '../controls/icons'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import type { Language, Manifest } from '../../shared/manifest'
import type { Readings, RecordAnswer, RecordRow, Records } from '../../shared/types'
import { Combobox, type Entry } from '../controls/Combobox'
import { Dialog } from '../controls/Dialog'
import { LongField, SelectField, TextField, Tick } from '../controls/Field'
import { FileDrop } from '../controls/FileDrop'
import { Empty, Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { download, fromCsv, toCsv } from '../lib/csv'
import { change } from '../lib/edits'
import { may, useKeep, useMe, useOutbox } from '../lib/me'
import { href } from '../lib/pages'
import { recordHref, roomName, useManifest, useMuseumId } from '../lib/museum'
import { editOf, laidOver, ofRecord } from '../lib/record'
import { cssUrl } from '../lib/safeUrl'
import { speak } from '../lib/speech'
import { firstLang, hasWords, HEAD, worded, wordsIn, wordsOut, type Word } from '../lib/translate'
import { refresh, useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { at, inLanguage } from '../lib/value'
import { count, when } from '../lib/when'
import { Title } from '../shell/Title'
import { madeHere } from '../lib/shape'
import { useShape } from '../lib/useShape'
import { LanguageForm } from './shape-forms'
import { Make, MakeButton } from './guide/Make'
import { House } from './House'
import { told } from './content/Bulk'

export function Languages() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the museum">
      {(m) => {
        const langs = m.languages.filter((l) => l.id !== 'en')
        if (langs.length && !hasWords(m).length)
          return (
            <>
              <Title right={madeHere(m) ? <Add museum={museum} m={m} /> : null}>Languages</Title>
              <Empty title={`This museum speaks ${count(m.languages.length, 'language')}`}>
                <p>{m.languages.map((l) => l.name).join(', ')}. Their words lie under Everything, below the heading Languages.</p>
                <Link className="btn main" href={href(museum, 'everything') + '?area=languages'}>To the words</Link>
              </Empty>
            </>
          )
        if (!langs.length)
          return (
            <>
              <Title right={madeHere(m) ? <Add museum={museum} m={m} /> : null}>Languages</Title>
              <Empty title="This museum keeps no translations yet">
                <p>{madeHere(m) ? 'It speaks only English so far.' : 'Its manifest names no language besides English.'}</p>
              </Empty>
            </>
          )
        return <Inside key={museum} museum={museum} m={m} langs={langs} />
      }}
    </Loaded>
  )
}
function Add({ museum, m }: { museum: string; m: Manifest }) {
  const shape = useShape(museum, m)
  const [open, setOpen] = useState(false)
  if (!may(useMe(), museum, 'types')) return null
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        <Icon name="plus" size={18} />
        Add a language
      </button>
      {open ? <LanguageForm shape={shape} m={m} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
function Inside({ museum, m, langs }: { museum: string; m: Manifest; langs: Language[] }) {
  const url = useSearchParams()
  const router = useRouter()
  const types = hasWords(m)
  const type = types.find((t) => t.id === url.get('type')) ?? types[0]
  const exhibition = url.get('exhibition')
  const lang = langs.find((l) => l.id === url.get('lang')) ?? firstLang(langs)
  const first = usePages<RecordRow>(path(['museums', museum, 'records'], { type: type.id, exhibition, limit: 1 }))
  const id = url.get('id') ?? (first.data?.[0]?.type === type.id ? first.data[0].id : null)
  const [open, setOpen] = useState<'out' | 'in' | 'many' | 'house' | null>(null)
  const me = useMe()
  const go = (p: Record<string, string | null>) => {
    const n = new URLSearchParams(url)
    for (const [k, v] of Object.entries(p)) if (v) n.set(k, v)
      else n.delete(k)
    router.replace('?' + n.toString(), { scroll: false })
  }
  const load = useCallback(async (q: string, signal: AbortSignal): Promise<Entry[]> => (await api<Records>(path(['museums', museum, 'records'], { type: type.id, q, exhibition, limit: 50 }), { signal })).items.map((r) => ({ value: r.id, label: r.title || r.id, more: roomName(m, r.room) || undefined })), [museum, type.id, exhibition, m])
  const rec = useGet<RecordAnswer>(id ? path(['museums', museum, 'records', type.id, id], { exhibition }) : null)
  const { state } = useOutbox(museum)
  const edits = id ? ofRecord(state.edits, museum, type.id, id, exhibition) : []
  const item = rec.data ? laidOver(rec.data.draft ?? rec.data.published, edits) : null
  const done = (l: string) => {
    const f = worded(type).filter((x) => x.translations?.languages.includes(l) && at(item, x.path))
    return { of: f.length, has: f.filter((x) => at(item, inLanguage(x.translations!.path, l))).length }
  }
  const say = (l: Language) => {
    if (!item) return ''
    const d = done(l.id)
    return d.of === 0 ? '' : d.has === 0 ? ', English shown' : d.has < d.of ? `, ${d.has} of ${d.of}` : ', written'
  }
  const reads = useGet<Readings>(id ? path(['museums', museum, 'readings'], { type: type.id, id, exhibition }) : null).data
  const mark = (l: Language) => (!item || !reads || !done(l.id).has ? '' : reads.items.some((x) => x.lang === l.id && x.holds) ? 'Read and right' : 'Not read yet')
  const [find, setFind] = useState('')
  const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const seen = langs.filter((l) => plain(`${l.name} ${l.native} ${l.id}`).includes(plain(find.trim())))
  const many = langs.length > 6
  const next = langs[(langs.indexOf(lang) + 1) % langs.length]
  return (
    <>
      <Title
        right={
          <>
            {madeHere(m) ? <Add museum={museum} m={m} /> : null}
            <button type="button" className="btn" onClick={() => setOpen('house')}><Icon name="pencil" size={18} />How this museum writes</button>
            <MakeButton quiet brief small={false} museum={museum} kind="translate" onClick={() => setOpen('many')}>Translate many</MakeButton>
            {may(me, museum, 'words') ? <button type="button" className="btn" onClick={() => setOpen('in')}><Icon name="bring" size={18} />Import a translation</button> : null}
            <button type="button" className="btn" onClick={() => setOpen('out')}>
              <Icon name="take" size={18} />
              Export for a translator
            </button>
          </>
        }
      >
        Languages
      </Title>
      <div className={many ? 'cols' : 'stack'}>
        <div className="stack" style={many ? { flex: '1 1 300px', maxWidth: 460, gap: 10 } : undefined}>
        {many ? <TextField label="Find a language" value={find} onText={setFind} placeholder="Its name, in English or its own" /> : null}
        {many && item && reads ? <p className="mute small" role="status">{find.trim() ? `${seen.length} of ${langs.length} languages` : `${langs.length} languages. Of this ${type.name.toLowerCase()}: ${langs.filter((l) => done(l.id).has).length} have words, ${langs.filter((l) => mark(l) === 'Not read yet').length} not read yet.`}</p> : null}
        <div role="group" aria-label="Language" className={many ? 'langs many' : 'langs'}>
          {seen.map((l) => (
            <button key={l.id} type="button" aria-pressed={l === lang} onClick={() => go({ lang: l.id })}>
              <span className="t" lang={l.id} dir={l.dir}>
                {l.native}
              </span>
              <span className="s">
                {l.name}
                {say(l)}
              </span>
              {mark(l) ? <span className={mark(l) === 'Not read yet' ? 's toread' : 's'}>{mark(l)}</span> : null}
            </button>
          ))}
        </div>
        {!seen.length ? <p>No language of this museum is called that.</p> : null}
        </div>
        <section aria-label="Words" className="stack" style={{ flex: '2 1 440px', gap: 20 }}>
          <div className="pair" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))' }}>
            {types.length > 1 ? <SelectField label="Kind" value={type.id} options={types.map((t) => ({ value: t.id, label: t.plural }))} onPick={(v) => go({ type: v, id: null })} /> : null}
            {type.many ? <Combobox label={type.name} value={id ?? ''} said={rec.data?.title ?? id ?? ''} load={load} onPick={(v) => go({ id: v })} /> : null}
          </div>
          {!id ? (
            first.data ? <p>There are no {type.plural.toLowerCase()} yet.</p> : null
          ) : (
            <Loaded got={rec} what="Reading the words">
              {(r) => r.draft === null && r.published ? <p>“{r.title}” is marked to be taken away, so its words cannot be changed. <Link className="btn small" prefetch={false} href={recordHref(museum, type.id, id, exhibition)}>Open it</Link> to keep it after all.</p> : <Words key={id + lang.id + type.id} {...{ museum, m, lang, r, edits, exhibition }} type={type} next={next} onNext={() => go({ lang: next.id })} />}
            </Loaded>
          )}
        </section>
      </div>
      {open === 'house' ? <House museum={museum} m={m} lang={lang.id} onClose={() => setOpen(null)} /> : null}
      {open === 'many' ? <Many museum={museum} m={m} lang={lang} exhibition={exhibition} first={type.id} onClose={() => setOpen(null)} /> : null}
      {open === 'out' ? <Out museum={museum} m={m} lang={lang} exhibition={exhibition} onClose={() => setOpen(null)} /> : null}
      {open === 'in' ? <In museum={museum} m={m} lang={lang} exhibition={exhibition} onClose={() => setOpen(null)} /> : null}
    </>
  )
}
function Words({ museum, m, type, lang, r, edits, exhibition, next, onNext }: { museum: string; m: Manifest; type: Manifest['types'][number]; lang: Language; r: RecordAnswer; edits: ReturnType<typeof ofRecord>; exhibition: string | null; next: Language; onNext: () => void }) {
  const me = useMe()
  const toast = useToast()
  const keep = useKeep(museum)
  const item = laidOver(r.draft ?? r.published, edits)
  const pic = type.picturePath ? cssUrl(at(item, type.picturePath), m.address) : undefined
  const held = type.standPath ? String(at(item, type.standPath) ?? '') : ''
  const its = m.stands.find((s) => s.id === held), stand = its?.name ?? held
  const room = roomName(m, its?.room)
  const fields = worded(type).filter((f) => f.translations?.languages.includes(lang.id))
  const text = (p: string) => String(at(item, p) ?? '')
  const all = fields.map((f) => text(inLanguage(f.translations!.path, lang.id))).filter(Boolean).join('. ')
  const writes = may(me, museum, 'words')
  const marked = useGet<Readings>(path(['museums', museum, 'readings'], { type: type.id, id: r.id, exhibition }))
  const old = marked.data?.items.find((x) => x.lang === lang.id)
  const read = old?.holds ? old : undefined
  const [marks, setMarks] = useState(false)
  const [make, setMake] = useState(false)
  const mark = async () => {
    setMarks(true)
    try {
      await api(path(['museums', museum, 'readings', type.id, r.id, lang.id], { exhibition }), { method: read ? 'DELETE' : 'PUT', ...(read ? {} : { body: {} }) })
      refresh(path(['museums', museum, 'readings']))
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setMarks(false)
  }
  return (
    <>
      <div className="line" style={{ flexWrap: 'nowrap' }}>
        {pic ? <div className="pic" aria-hidden="true" style={{ width: 84, height: 84, flex: 'none', borderRadius: 6, backgroundImage: pic }} /> : null}
        <div className="grow">
          <h2 style={{ fontSize: 'var(--t4)' }}>{r.title}</h2>
          <div className="mute">{[room, stand && 'stand ' + stand].filter(Boolean).join(', ')}</div>
        </div>
      </div>
      {fields.map((f) => {
        const p = inLanguage(f.translations!.path, lang.id)
        const edit = edits.find((e) => e.path === p)
        const props = { label: `${f.label}, ${lang.name}`, value: text(p), lang: lang.id, dir: lang.dir, maxLength: f.maxLength, readOnly: !writes, wrong: edit?.state === 'refused' ? edit.message : undefined, onText: (v: string) => keep({ type: type.id, id: r.id, path: p, base: r.base, ...(exhibition ? { exhibition } : {}), ...editOf(v) }) }
        return (
          <div key={f.path} className="words-row">
            <div>
              <div className="name">{f.label}, English</div>
              <div className="wrap" style={{ paddingTop: 8, whiteSpace: 'pre-wrap' }}>
                {text(f.path) || <span className="mute">Empty in English too</span>}
              </div>
            </div>
            {f.control === 'longtext' ? <LongField {...props} rows={4} /> : <TextField {...props} />}
          </div>
        )
      })}
      {!fields.length ? <p>The museum has no place for {lang.name} here.</p> : null}
      <div className="line">
        <button type="button" className="btn" aria-pressed={!!read} disabled={!writes || !all || marks || edits.length > 0 || !marked.data} onClick={() => void mark()}>
          <Icon name="check" size={18} />
          {read ? 'Read and right' : 'Mark as read and right'}
        </button>
        <button type="button" className="btn" disabled={!all} onClick={() => void speak(all, lang.id).then((ok) => ok || toast(`This computer has no voice for ${lang.name}.`))}>
          <Icon name="sound" size={18} />
          Listen
        </button>
        <MakeButton quiet told={!r.published} small={false} museum={museum} kind="translate" onClick={() => setMake(true)}>Have it translated</MakeButton>
        {make ? <Make museum={museum} m={m} kind="translate" begin={[lang.id]} records={[{ type: type.id, id: r.id, exhibition }]} onClose={() => setMake(false)} /> : null}
        {next.id === lang.id ? null : <button type="button" className="btn" onClick={onNext}>
          Next language: {next.name}
          <Icon name="next" size={18} />
        </button>}
        <div role="status" className="mute">
          {read ? `${read.by}, ${when(read.at)}. ` : old ? `${old.by} had read it, but words have changed since. ` : ''}
          {marked.error?.message}
        </div>
        {lang.draft ? <div className="mute">The museum tells visitors that no fluent reader has been through its {lang.name} yet.</div> : null}
        {!lang.shown ? <div className="mute">Visitors cannot choose {lang.name} yet.</div> : null}
      </div>
    </>
  )
}
async function everyRow(museum: string, types: string[], exhibition: string | null): Promise<RecordRow[]> {
  const out: RecordRow[] = []
  for (const type of types) {
    let cursor: string | null = null
    do {
      const p: Records = await api<Records>(path(['museums', museum, 'records'], { type, exhibition, cursor, limit: 200 }))
      out.push(...p.items)
      cursor = p.next
    } while (cursor)
  }
  return out
}
/** The server takes so many records at once. */
const MOST = 100
function Many({ museum, m, lang, exhibition, first, onClose }: Part & { first: string }) {
  const types = hasWords(m)
  const [type, setType] = useState(first)
  const [read, setRead] = useState<{ of: string; rows?: RecordRow[]; wrong?: string } | null>(null)
  useEffect(() => {
    let gone = false
    everyRow(museum, [type], exhibition).then((rows) => !gone && setRead({ of: type, rows }), (e: unknown) => !gone && setRead({ of: type, wrong: words(e) }))
    return () => { gone = true }
  }, [museum, type, exhibition])
  const now = read?.of === type ? read : null, t = types.find((x) => x.id === type)
  const lacks = (langs: string[], again: boolean) => (!t ? [] : (now?.rows ?? []).filter((r) => langs.some((l) => wordsOut(t, [r], l, !again).length)))
  const refs = (rows: RecordRow[]) => rows.map((r) => ({ type: r.type, id: r.id, exhibition: r.exhibition }))
  return (
    <Make
      key={type} museum={museum} m={m} kind="translate" begin={[lang.id]} onClose={onClose}
      records={now?.wrong ? [] : now?.rows ? refs(now.rows) : null}
      pick={(langs, again) => refs(lacks(langs, again).slice(0, MOST))}
      head={(langs, again) => {
        const n = lacks(langs, again).length, into = langs.map((l) => m.languages.find((x) => x.id === l)?.name ?? l).join(' or ')
        return (
          <>
            {types.length > 1 ? <SelectField label="Kind" value={type} options={types.map((x) => ({ value: x.id, label: x.plural }))} onPick={(v) => setType(v || type)} /> : null}
            {now?.wrong ? <p role="alert" className="bad bold">{now.wrong}</p> : null}
            {n ? <p>{count(n, 'record')} {again ? (n === 1 ? 'has words' : 'have words') : `${n === 1 ? 'lacks' : 'lack'} something in ${into}`}.{n > MOST ? ` These are the first ${MOST}; the others can follow when these are taken.` : ''}</p> : null}
          </>
        )
      }}
    />
  )
}
type Part = { museum: string; m: Manifest; lang: Language; exhibition: string | null; onClose: () => void }
function Out({ museum, m, lang, exhibition, onClose }: Part) {
  const toast = useToast()
  const [missing, setMissing] = useState(true)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const go = async () => {
    setBusy(true)
    try {
      const types = hasWords(m)
      const rows = await everyRow(museum, types.map((t) => t.id), exhibition)
      const lines = types.flatMap((t) => wordsOut(t, rows.filter((r) => r.type === t.id), lang.id, missing))
      if (!lines.length) throw new Error(missing ? `Nothing is missing in ${lang.name}.` : 'There are no words to translate.')
      download(`${museum}-${lang.id}.csv`, toCsv([HEAD, ...lines]))
      toast(`${count(lines.length, 'text')} exported for ${lang.name}.`)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={`Export for a translator: ${lang.name}`} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void go()}>{busy ? 'Reading the words' : 'Export'}</button>}>
      <p>A table for Excel: the English beside an empty place for {lang.name}. The translator fills the last column; “Import a translation” takes it back.</p>
      <Tick label={`Only what has no ${lang.name} yet`} checked={missing} onFlip={setMissing} />
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
function In({ museum, m, lang, exhibition, onClose }: Part) {
  const toast = useToast()
  const [found, setFound] = useState<{ found: Word[]; wrong: string[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    setWrong('')
    try {
      await f()
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  const take = () =>
    run(async () => {
      const o = await change(museum, (found?.found ?? []).map((w) => ({ type: w.row.type, id: w.row.id, path: w.path, value: w.after, base: w.row.base, ...(w.row.exhibition ? { exhibition: w.row.exhibition } : {}) })))
      toast({ text: told(o), bad: !o.kept.length })
      onClose()
    })
  return (
    <Dialog title={`Import a translation: ${lang.name}`} wide={!!found} fixed={busy} onClose={onClose} foot={found?.found.length ? <button type="button" className="btn main" disabled={busy} onClick={() => void take()}>{busy ? 'One moment' : `Take ${count(found.found.length, 'text')} into my draft`}</button> : null}>
      <FileDrop label="Drop the table here" hint="A CSV file, as it was taken out here" accept=".csv,text/csv" disabled={busy} onFiles={([f]) => void run(async () => setFound(wordsIn(m, fromCsv(await f.text()), await everyRow(museum, hasWords(m).map((t) => t.id), exhibition), lang.id)))} />
      {busy ? <div role="status">One moment</div> : null}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      {found ? (
        <>
          <div role="status" className="bold">
            {found.found.length ? `${count(found.found.length, 'text')} new or changed` : 'Nothing is different.'}
          </div>
          {found.wrong.length ? <ul className="bad">{found.wrong.slice(0, 100).map((w) => <li key={w}>{w}</li>)}</ul> : null}
          {found.found.slice(0, 100).map((w) => (
            <div key={w.row.type + w.row.id + w.path} className="words-row">
              <div>
                <div className="small mute">
                  {w.row.title}: {w.field.label}
                </div>
                <div className="wrap">{String(at(w.row.item, w.field.path) ?? '')}</div>
              </div>
              <div className="wrap" lang={lang.id} dir={lang.dir}>
                {w.after}
              </div>
            </div>
          ))}
          {found.found.length > 100 ? <p className="mute">And {found.found.length - 100} more.</p> : null}
        </>
      ) : null}
    </Dialog>
  )
}
