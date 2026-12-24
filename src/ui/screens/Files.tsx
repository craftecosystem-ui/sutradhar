'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import type { FileAnswer, FileNote, FileRow } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { LongField, Segments, SelectField, TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { FileGrid, kindOf } from '../fields/FileGrid'
import { Uploads, useFileOptions } from '../fields/Uploads'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { recordHref, useMuseumId } from '../lib/museum'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { refresh, useGet, useLate } from '../lib/useGet'
import { size, when } from '../lib/when'
import { Title } from '../shell/Title'

const KINDS = [{ value: '', label: 'All' }, { value: 'model', label: '3D model' }, { value: 'image', label: 'Picture' }, { value: 'video', label: 'Video' }, { value: 'audio', label: 'Sound' }, { value: 'other', label: 'Other' }]
export function Files() {
  const museum = useMuseumId()
  const me = useMe()
  const url = useSearchParams()
  const [q, setQ] = useState('')
  const late = useLate(q.trim())
  const [kind, setKind] = useState('')
  const [folder, setFolder] = useState('')
  const [made, setMade] = useState<string[]>([])
  const [on, setOn] = useState<string | null>(url.get('id'))
  const [turn, setTurn] = useState(0)
  const [asks, setAsks] = useState(false)
  const o = useFileOptions(museum)
  const writes = may(me, museum, 'works')
  const folders = [...new Set([...(o.data?.folders ?? []), ...made])].filter(Boolean).sort()
  const sent = (f: FileRow) => {
    setTurn((n) => n + 1)
    setOn(f.id)
  }
  return (
    <>
      <Title right={writes ? <><button type="button" className="btn" disabled={!o.data?.ready} onClick={() => setAsks(true)}>New folder</button><Uploads main museum={museum} folder={folder || undefined} onDone={sent} /></> : null}>Files</Title>
      <div className="line end">
        <div style={{ flex: '1 1 220px', maxWidth: 340 }}>
          <TextField label="Find a file" type="search" value={q} onText={setQ} placeholder="Name" />
        </div>
        {folders.length ? (
          <div style={{ flex: '0 1 220px' }}>
            <SelectField label="Folder" value={folder} empty="Every folder" options={folders.map((f) => ({ value: f, label: f }))} onPick={setFolder} />
          </div>
        ) : null}
        <Segments label="Kind" options={KINDS} value={kind} onPick={setKind} />
      </div>
      <div className="cols">
        <div className="main">
          <FileGrid museum={museum} query={{ q: late, kind, folder }} chosen={on ?? ''} onPick={(f) => setOn(f.id)} turn={turn} />
        </div>
        {on ? (
          <section aria-label="The chosen file" className="side">
            <One key={on} museum={museum} id={on} mayDelete={writes} onGone={() => { setOn(null); setTurn((n) => n + 1) }} />
          </section>
        ) : null}
      </div>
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
function Note({ file, at, pic, mayWrite, onKept }: { file: FileAnswer; at: string; pic: string | undefined; mayWrite: boolean; onKept: () => void }) {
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
      {pic ? (
        <fieldset>
          <legend className="name">Most important place</legend>
          <div className="pic" aria-hidden="true" style={{ position: 'relative', aspectRatio: '4 / 3', backgroundImage: pic, backgroundPosition: n.focus ? `${n.focus[0] * 100}% ${n.focus[1] * 100}%` : 'center' }} />
          {(['From the left', 'From the top'] as const).map((l, i) => (
            <label key={l} className="line">
              <span style={{ minWidth: 96 }}>{l}</span>
              <input type="range" className="grow" style={{ height: 44 }} min={0} max={100} disabled={!mayWrite} value={Math.round((n.focus?.[i] ?? 0.5) * 100)} onChange={(e) => { const f: [number, number] = [n.focus?.[0] ?? 0.5, n.focus?.[1] ?? 0.5]; f[i] = Number(e.target.value) / 100; put({ focus: f }) }} />
            </label>
          ))}
          <div className="mute small">Cut like this, the picture keeps that place in sight. Not read by the museums yet.</div>
        </fieldset>
      ) : null}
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
function One({ museum, id, mayDelete, onGone }: { museum: string; id: string; mayDelete: boolean; onGone: () => void }) {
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
            {pic ? <div className="pic" role="img" aria-label={'The picture ' + f.name} style={{ aspectRatio: '4 / 3', backgroundImage: pic, backgroundSize: 'contain', backgroundRepeat: 'no-repeat' }} /> : null}
            {f.mime.startsWith('video/') && link ? <video controls preload="metadata" src={link} style={{ width: '100%' }} /> : null}
            {f.mime.startsWith('audio/') && link ? <audio controls preload="none" src={link} style={{ width: '100%' }} /> : null}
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
                      <Link href={recordHref(museum, u.type, u.id, u.exhibition)}>{u.title || u.id}</Link>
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
                </a>
              ) : null}
              {mayDelete ? (
                <button type="button" className="btn danger" disabled={f.shown} onClick={() => setSure(true)}>
                  Delete for good
                </button>
              ) : null}
            </div>
            {f.shown ? <p className="mute small">Visitors are looking at it, so it cannot be deleted.</p> : null}
            <Note key={f.id} file={f} at={key} pic={pic} mayWrite={mayDelete} onKept={got.again} />
            {sure ? (
              <Sure title={`Delete “${f.name}” for good?`} yes="Delete for good" danger onClose={() => setSure(false)} onYes={async () => { await api(key, { method: 'DELETE' }); refresh(path(['museums', museum, 'files'])); toast('Deleted.'); onGone() }}>
                <p>{f.uses.length ? `It is still named in ${f.uses.length} places, which will have no file then. ` : ''}This cannot be undone.</p>
              </Sure>
            ) : null}
          </div>
        )
      }}
    </Loaded>
  )
}
