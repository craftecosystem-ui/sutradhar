'use client'
import { href } from '../lib/pages'
import { Beginning } from './content/look'
import { LookOnly, useLookOnly } from '../shell/LookOnly'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Bin } from './Bin'
import { isScope } from '../../shared/reach'
import type { Controls, FileAnswer, FileNote, FileRow } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { LongField, TextField } from '../controls/Field'
import { Pill } from '../controls/Select'
import { SpotPicture, SpotSliders, spotOf, type Spot } from '../controls/Spot'
import { SidePanel } from '../controls/SidePanel'
import { Film } from '../controls/Film'
import { Sound } from '../controls/Sound'
import { Icon } from '../controls/icons'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { FileGrid, kindOf } from '../fields/FileGrid'
import { Uploads, useFileOptions } from '../fields/Uploads'
import { api, path, words } from '../lib/api'
import { change } from '../lib/edits'
import { MakeSound } from './files/MakeSound'
import { may, useMe } from '../lib/me'
import { recordHref, useMuseumId } from '../lib/museum'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { refresh, useGet } from '../lib/useGet'
import { size, when } from '../lib/when'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual, type Way } from '../shell/Order'
import { useSide } from '../shell/side'
import { Title } from '../shell/Title'

const KINDS = [{ value: 'model', label: '3D model' }, { value: 'image', label: 'Picture' }, { value: 'video', label: 'Video' }, { value: 'audio', label: 'Sound' }, { value: 'other', label: 'Other' }]
const WAYS: Way[] = [{ key: 'made', name: 'Added', ...TIME }, { key: 'name', name: 'Name', ...NAME }, { key: 'size', name: 'Size', down: 'largest first', up: 'smallest first' }, { key: 'kind', name: 'Kind' }]
export function Files() {
  const museum = useMuseumId()
  return <Inside key={museum} museum={museum} />
}
function Inside({ museum }: { museum: string }) {
  const me = useMe()
  const url = useSearchParams()
  const list = useList('files.' + museum, 'kind folder use'), { q = '', kind = '', folder = '', use = '', sort = '', down = '' } = list.said, setFolder = (v: string) => list.put({ folder: v }), idle = use === 'idle'
  const [made, setMade] = useState<string[]>([])
  const [on, setOn] = useState<string | null>(url.get('id'))
  const [turn, setTurn] = useState(0)
  const [asks, setAsks] = useState(false)
  const [sounds, setSounds] = useState(false)
  const o = useFileOptions(museum)
  const into = useSide()
  const writes = may(me, museum, 'works')
  const look = useLookOnly(museum)
  const folders = [...new Set([...(o.data?.folders ?? []), ...made])].filter(Boolean).sort()
  const sent = (f: FileRow) => {
    setTurn((n) => n + 1)
    setOn(f.id)
  }
  return (
    <>
      <Title right={writes ? <><Bin museum={museum} kinds={['file']} onBack={() => setTurn((n) => n + 1)} />{look ? null : <><button type="button" className="btn" disabled={!o.data?.ready} onClick={() => setAsks(true)}>New folder</button><button type="button" className="btn" disabled={!o.data?.ready} onClick={() => setSounds(true)}>Make a sound</button><Uploads main drop museum={museum} folder={folder || undefined} onDone={sent} /></>}</> : null}>Files</Title>
      <LookOnly museum={museum} />
      <div className="filters">
        <Seek label="Find a file" hint="Name of the file" value={list.text} onText={list.type} />
        {folders.length ? <Pill label="Folder" empty="Every folder" value={folder} options={folders.map((f) => ({ value: f, label: f }))} onPick={setFolder} /> : null}
        <Pill label="Kind" empty="Every kind" value={kind} options={KINDS} onPick={(v) => list.put({ kind: v })} />
        <Pill label="Use" empty="Used or not" value={idle ? 'idle' : ''} options={[{ value: 'idle', label: 'Only what nobody uses' }]} onPick={(v) => list.put({ use: v })} />
        <Order ways={WAYS} begin="made.down" list={list} />
        <Usual list={list} />
      </div>
      <FileGrid museum={museum} query={{ q, kind, folder, sort, down, ...(idle ? { unused: '1' } : {}) }} chosen={on ?? ''} onPick={(f) => setOn(f.id)} turn={turn} begin={<Beginning title="No files yet" act={<div className="line" style={{ justifyContent: 'center' }}>{writes && !look ? <Uploads museum={museum} onDone={sent} /> : null}<Link className="btn" href={href(museum, 'content')}>See the works and their pictures</Link></div>}>{writes && !look ? 'Drop pictures, sounds or models anywhere on this page, or choose them from this computer. ' : ''}The pictures the museum came with stand with its works.</Beginning>} />
      {on ? (
        <SidePanel into={into} title="File" onClose={() => setOn(null)}>
          <div className="side-body">
            <One key={on} museum={museum} id={on} mayWrite={writes} mayDelete={writes && !look} onGone={() => { setOn(null); setTurn((n) => n + 1) }} />
          </div>
        </SidePanel>
      ) : null}
      {sounds ? <MakeSound museum={museum} onClose={() => setSounds(false)} onMade={(id) => { setSounds(false); setTurn((n) => n + 1); setOn(id) }} /> : null}
      {asks ? <Folder has={folders} onClose={() => setAsks(false)} onMake={(f) => { setMade([...made, f]); setFolder(f); setAsks(false) }} /> : null}
    </>
  )
}
function Folder({ has, onMake, onClose }: { has: string[]; onMake: (f: string) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  const n = name.trim()
  const wrong = !n ? '' : !/^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$/.test(n) ? 'Letters without accents, numbers, “-” and “_”.' : has.includes(n) ? 'There is one with this name.' : ''
  return (
    <Dialog title="New folder" onClose={onClose} foot={<button type="button" className="btn main" disabled={!n || !!wrong} onClick={() => onMake(n)}>Make the folder</button>}>
      <TextField label="Name" data-first value={name} onText={setName} wrong={wrong || undefined} note="It is kept as soon as the first file is in it." />
    </Dialog>
  )
}
const NONE: FileNote = { licence: '', credit: '', description: '', focus: null }
/** What the people who work here know of the file. The words visitors see are fields of the work. */
function Note({ file, at, mayWrite, onKept }: { file: FileAnswer; at: string; mayWrite: boolean; onKept: () => void }) {
  const toast = useToast()
  const was = file.note ?? NONE
  const [n, setN] = useState<FileNote>(was)
  const [busy, setBusy] = useState(false)
  const put = (o: Partial<FileNote>) => setN({ ...n, ...o })
  const changed = JSON.stringify(n) !== JSON.stringify(was)
  const save = async () => {
    setBusy(true)
    try {
      await api(at, { method: 'PATCH', body: n })
      toast('Kept.')
      onKept()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <section className="stack" aria-label="About the file">
      <h3>About the file</h3>
      <p className="mute small">For the people who work here. The licence and credit that visitors read belong to the work.</p>
      <TextField label="Licence" value={n.licence} maxLength={200} readOnly={!mayWrite} placeholder="For example: CC BY 4.0" onText={(licence) => put({ licence })} />
      <TextField label="Credit" value={n.credit} maxLength={300} readOnly={!mayWrite} onText={(credit) => put({ credit })} />
      <LongField label="Description" value={n.description} maxLength={2000} readOnly={!mayWrite} onText={(description) => put({ description })} />
      {mayWrite ? (
        <div>
          <button type="button" className="btn main" disabled={busy || !changed} onClick={() => void save()}>
            {busy ? 'One moment' : 'Save'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
const LINE = 'pictures.focus'
/** The picture, and the place in it that stays in sight when a museum shows only a part. Drafted and published like everything visitors see. */
function Focus({ museum, f, pic, mayWrite }: { museum: string; f: FileAnswer; pic: string; mayWrite: boolean }) {
  const toast = useToast()
  const scope = `work:files/${decodeURIComponent(new URL(f.url, 'https://x.invalid').pathname.split('/').at(-1) ?? '')}`
  const line = useGet<Controls>(isScope(scope) ? path(['museums', museum, 'controls'], { at: scope, q: LINE }) : null).data?.items.find((l) => l.id === LINE && l.offered)
  const kept = line ? spotOf(line.draft ? line.draft.value : line.value) : null, start = kept ?? f.note?.focus ?? null
  const [at, setAt] = useState<Spot | null>(null)
  const [busy, setBusy] = useState(false)
  const now = at ?? start
  const save = async (to: Spot | null) => {
    // a place set before may be finer than a museum takes
    const v = to && (to.map((x) => Math.round(x * 1000) / 1000) as Spot)
    setBusy(true)
    try {
      const r = await change(museum, [{ type: 'value', id: LINE, path: scope, base: line!.base!, ...(v ? { value: v } : { op: 'unset' as const }) }])
      const no = r.refused[0]?.message ?? (r.conflicts.length ? 'Somebody else changed this meanwhile. Please try again.' : '')
      if (no) toast({ text: no, bad: true })
      else { setAt(null); toast('In your draft. Visitors see it when you publish.') }
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  const can = !!line?.can && !!line.base && mayWrite
  return (
    <div className="stack tight">
      <SpotPicture src={pic} label={'The picture ' + f.name} value={line ? now : null} onSpot={can ? setAt : undefined} />
      {line ? (
        <section className="stack tight" aria-label="The most important place">
          <h3>The most important place</h3>
          <p className="mute small">It stays in sight where the museum shows only a part of the picture.{can ? ' Press on the picture, or use the lines.' : ''}</p>
          <SpotSliders label="The most important place" value={now} disabled={!can} onSpot={setAt} />
          {can ? (
            <div className="line">
              <button type="button" className="btn main" disabled={busy || !now || (kept !== null && JSON.stringify(now) === JSON.stringify(kept))} onClick={() => void save(now)}>{busy ? 'One moment' : 'Save'}</button>
              {kept ? <button type="button" className="btn" disabled={busy} onClick={() => void save(null)}>The middle, as before</button> : null}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
function One({ museum, id, mayWrite, mayDelete, onGone }: { museum: string; id: string; mayWrite: boolean; mayDelete: boolean; onGone: () => void }) {
  const toast = useToast()
  const key = path(['museums', museum, 'files', id])
  const got = useGet<FileAnswer>(key)
  const [sure, setSure] = useState(false)
  return (
    <Loaded got={got} what="Reading the file">
      {(f) => {
        const link = safeUrl(f.url, 'link')
        const pic = f.mime.startsWith('image/') ? cssUrl(f.url) : undefined
        return (
          <div className="stack">
            <h2>{f.name}</h2>
            {pic && f.folder !== 'deepzoom' ? <Focus key={'focus ' + f.id} museum={museum} f={f} pic={link!} mayWrite={mayWrite} /> : pic ? <div className="pic" role="img" aria-label={'The picture ' + f.name} style={{ aspectRatio: '4 / 3', backgroundImage: pic, backgroundSize: 'contain', backgroundRepeat: 'no-repeat' }} /> : null}
            {f.mime.startsWith('video/') && link ? <Film key={link} src={link} label={f.name} /> : null}
            {f.mime.startsWith('audio/') && link ? <Sound src={link} label={f.name} /> : null}
            {f.made ? <p className="notice">Made by a machine: {f.made.model}{f.made.voice ? `, the voice ${f.made.voice}` : ''}, {when(f.made.at)}.{f.made.taken ? ` Taken by ${f.made.taken}.` : f.made.how === 'sound' ? '' : ' No person has taken it yet.'}</p> : null}
            <dl className="rows">
              {[['Kind', kindOf(f)], ['Size', size(f.size)], ['Folder', f.folder || 'None'], ['Here since', when(f.at)]].map(([k, v]) => (
                <div key={k} className="line" style={{ padding: '8px 0' }}>
                  <dt className="mute" style={{ minWidth: 90 }}>{k}</dt>
                  <dd className="grow wrap">{v}</dd>
                </div>
              ))}
            </dl>
            <section className="stack tight">
              <h3>Used in</h3>
              {f.uses.length ? (
                <ul>
                  {f.uses.map((u) => (
                    <li key={u.type + u.id + u.exhibition + u.field}>
                      <Link className="btn small" href={recordHref(museum, u.type, u.id, u.exhibition)}>{u.title || u.id}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mute">Nowhere.</p>
              )}
            </section>
            <TextField label="Address" readOnly value={f.url} />
            <div className="line">
              <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(f.url).then(() => toast('The address is copied.'), () => toast('The browser did not allow it. Mark the address and copy it.'))}>
                Copy the address
              </button>
              {link ? (
                <a className="btn" href={link} target="_blank" rel="noreferrer">
                  Open it
                  <Icon name="out" size={18} />
                </a>
              ) : null}
              {mayDelete ? (
                <button type="button" className="btn danger" disabled={f.shown} onClick={() => setSure(true)}>
                  Delete
                </button>
              ) : null}
            </div>
            {f.shown ? <p className="mute small">Visitors are looking at it, so it cannot be deleted.</p> : null}
            <Note key={f.id} file={f} at={key} mayWrite={mayWrite} onKept={got.again} />
            {sure ? (
              <Sure title={`Put “${f.name}” in the bin?`} yes="Put in the bin" danger onClose={() => setSure(false)} onYes={async () => { await api(key, { method: 'DELETE' }); refresh(path(['museums', museum, 'files'])); toast('It is in the bin.'); onGone() }}>
                <p>{f.uses.length ? `It is still named in ${f.uses.length} places, which will have no file then. ` : ''}It can be put back from the bin.</p>
              </Sure>
            ) : null}
          </div>
        )
      }}
    </Loaded>
  )
}
