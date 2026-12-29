'use client'
/** How a museum writes, and its words that stay as they are or are always said the same way. Every agent and every translation here is told of it. */
import { useEffect, useState } from 'react'
import type { Manifest } from '../../shared/manifest'
import type { House as Kept, Term } from '../../shared/types'
import { IconButton } from '../controls/Button'
import { Dialog } from '../controls/Dialog'
import { LongField, SelectField, TextField, Tick } from '../controls/Field'
import { Icon } from '../controls/icons'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { firstLang } from '../lib/translate'
import { know, useGet } from '../lib/useGet'
import { endPrepared, PreparedPart } from './PreparedPart'
import { when } from '../lib/when'

interface Draft { style: string; glossary: Term[]; base: string }
const key = (museum: string) => 'sutradhar.house:' + museum
function readDraft(museum: string): Draft | null {
  try {
    const v = JSON.parse(localStorage.getItem(key(museum)) ?? 'null') as Draft | null
    return v && typeof v.style === 'string' && Array.isArray(v.glossary) && typeof v.base === 'string' ? v : null
  } catch {
    return null
  }
}
/** What is not saved yet lies in this browser, so that closing or a dropped line loses nothing. */
function keepDraft(museum: string, d: Draft | null) {
  try {
    if (d) localStorage.setItem(key(museum), JSON.stringify(d))
    else localStorage.removeItem(key(museum))
  } catch {
    /* for this visit only */
  }
}
export function House({ museum, m, lang, onClose }: { museum: string; m: Manifest; lang: string; onClose: () => void }) {
  const at = path(['museums', museum, 'house']), got = useGet<Kept>(at)
  return (
    <Loaded got={got} what="Reading how this museum writes">
      {(h) => <Inside key={h.base} museum={museum} m={m} h={h} lang={lang} onClose={onClose} onSaved={(n) => know(at, n)} again={got.again} />}
    </Loaded>
  )
}
const FEW = 50
function Inside({ museum, m, h, lang: first, onClose, onSaved, again }: { museum: string; m: Manifest; h: Kept; lang: string; onClose: () => void; onSaved: (h: Kept) => void; again: () => void }) {
  const toast = useToast()
  const writes = may(useMe(), museum, 'words')
  const [had] = useState(() => (writes ? readDraft(museum) : null))
  const [d, setD] = useState<Draft>(had ?? { style: h.style, glossary: h.glossary, base: h.base })
  const [lang, setLang] = useState(first)
  const [find, setFind] = useState('')
  const [most, setMost] = useState(FEW)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  // a wish that was taken into the fields: it is done with when this is saved
  const [taken, setTaken] = useState<string | null>(null)
  const changed = JSON.stringify([d.style, d.glossary]) !== JSON.stringify([h.style, h.glossary]), late = d.base !== h.base
  useEffect(() => { if (writes) keepDraft(museum, changed ? d : null) }, [writes, museum, changed, d])
  const langs = m.languages.filter((l) => l.id !== 'en'), l = langs.find((x) => x.id === lang) ?? firstLang(langs)
  const put = (i: number, t: Partial<Term>) => setD({ ...d, glossary: d.glossary.map((x, k) => (k === i ? { ...x, ...t } : x)) })
  const q = find.trim().toLowerCase()
  const shown = d.glossary.map((t, i) => ({ t, i })).filter(({ t }) => !q || [t.word, t.about, ...Object.values(t.in)].some((x) => x.toLowerCase().includes(q)))
  const save = async () => {
    setBusy(true)
    setWrong('')
    try {
      const n = await api<Kept>(path(['museums', museum, 'house']), { method: 'PUT', body: { ...d, glossary: d.glossary.filter((t) => t.word.trim() || t.about.trim() || Object.values(t.in).some((x) => x.trim())) } })
      keepDraft(museum, null)
      if (taken) await endPrepared(museum, taken, 'done').catch(() => undefined)
      onSaved(n)
      toast('Saved. Agents and translations follow it from now on.')
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
      // somebody was faster: theirs is read, and what was written here stays
      again()
    }
  }
  return (
    <Dialog title="How this museum writes" wide fixed={busy} onClose={onClose} foot={writes ? <button type="button" className="btn main" disabled={busy || !changed || late} onClick={() => void save()}>{busy ? 'Saving' : 'Save'}</button> : null}>
      <p>Every agent and every translation here is told of this.{h.at ? ` Last changed ${when(h.at)}${h.by ? ` by ${h.by}` : ''}.` : ''}</p>
      {had && changed && !late ? <p className="notice">This is what you had written and not saved yet.</p> : null}
      {late ? (
        <div className="notice line" role="status">
          <span className="grow">Somebody saved another version meanwhile. What you wrote is still here.</span>
          <button type="button" className="btn small" onClick={() => setD({ style: h.style, glossary: h.glossary, base: h.base })}>Take theirs</button>
          <button type="button" className="btn small" onClick={() => setD({ ...d, base: h.base })}>Keep mine</button>
        </div>
      ) : null}
      <PreparedPart museum={museum} kind="house" opens={writes ? 'Take it into the fields' : null} onOpen={(p) => { if (p.house) { setD({ ...p.house, base: h.base }); setTaken(p.id) } }} />
      <LongField label="Its manner" note="For example: short sentences, no praise, a maker’s name before the work." rows={5} maxLength={5000} readOnly={!writes} value={d.style} onText={(style) => setD({ ...d, style })} />
      <div className="line">
        <h3 className="grow">Its words</h3>
        {l ? <SelectField label="Language" value={l.id} options={langs.map((x) => ({ value: x.id, label: x.name }))} onPick={(v) => setLang(v || lang)} /> : null}
        {d.glossary.length > 10 ? <TextField label="Find a word" value={find} onText={(v) => { setFind(v); setMost(FEW) }} /> : null}
      </div>
      {!d.glossary.length ? <p className="s">No words yet. Names of a craft, a tool or a place are good ones to begin with.</p> : !shown.length ? <p>No word fits.</p> : null}
      <ul className="plain stack terms">
        {shown.slice(0, most).map(({ t, i }) => (
          <li key={i}>
            <TextField grows label="Word" value={t.word} maxLength={100} readOnly={!writes} onText={(word) => put(i, { word })} />
            {l ? <TextField grows label={`In ${l.name}`} lang={l.id} dir={l.dir} value={t.never ? t.word : (t.in[l.id] ?? '')} maxLength={100} readOnly={!writes || t.never} onText={(v) => { const { [l.id]: _, ...rest } = t.in; put(i, { in: v ? { ...rest, [l.id]: v } : rest }) }} /> : null}
            <TextField grows label="What it means" value={t.about} maxLength={300} readOnly={!writes} onText={(about) => put(i, { about })} />
            <Tick label="The same in every language" checked={t.never} disabled={!writes} onFlip={(never) => put(i, never ? { never, in: {} } : { never })} />
            {writes ? <IconButton icon="bin" label={`Take away ${t.word || 'this word'}`} onClick={() => setD({ ...d, glossary: d.glossary.filter((_, k) => k !== i) })} /> : null}
          </li>
        ))}
      </ul>
      {shown.length > most ? <div><button type="button" className="btn" onClick={() => setMost(most + FEW)}>Show more</button></div> : null}
      {writes ? <div><button type="button" className="btn" disabled={d.glossary.length >= 500} onClick={() => { setFind(''); setMost(Math.max(most, d.glossary.length + 1)); setD({ ...d, glossary: [...d.glossary, { word: '', about: '', never: false, in: {} }] }) }}><Icon name="plus" size={18} />Add a word</button></div> : null}
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
