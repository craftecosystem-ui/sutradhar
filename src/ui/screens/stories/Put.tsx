'use client'
/** The agreed words into a work, letter by letter; or a note that something else there came from this story, so that it leaves with it. */
import { useState } from 'react'
import type { Manifest } from '../../../shared/manifest'
import type { ChangesAnswer, RecordAnswer, Story, StoryPlaceBody, StoryPut } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { SelectField } from '../../controls/Field'
import { useToast } from '../../controls/Toast'
import { ItemField } from '../../fields/FieldControl'
import { api, path, words } from '../../lib/api'
import { kinds } from '../../lib/museum'
import { placesFor, plain } from '../../lib/story-places'
import { refresh, useGet } from '../../lib/useGet'
import { applies, at, inLanguage, say } from '../../lib/value'

const KIND: { value: StoryPlaceBody['kind']; label: string }[] = [{ value: 'summary', label: 'A summary of it' }, { value: 'copy', label: 'A copy of some of its words' }, { value: 'picture', label: 'A picture made from it' }, { value: 'translation', label: 'A translation of it' }, { value: 'voice', label: 'A sound made from it' }]
export function PutStory({ museum, m, story, other, onClose }: { museum: string; m: Manifest; story: Story; /** Only noted: it stands there already. */ other?: boolean; onClose: () => void }) {
  const toast = useToast(), types = kinds(m).filter((t) => t.many)
  const [type, setType] = useState(story.record && types.some((t) => t.id === story.record?.type) ? story.record.type : (types[0]?.id ?? ''))
  const [id, setId] = useState(story.record?.type === type ? story.record.id : '')
  const [field, setField] = useState('')
  const [kind, setKind] = useState<StoryPlaceBody['kind']>('summary')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const t = types.find((x) => x.id === type), exhibition = story.record?.type === type && story.record.exhibition ? story.record.exhibition : t?.of === 'exhibition' ? (m.exhibitions.find((e) => e.isDefault) ?? m.exhibitions[0])?.id : undefined
  const at0 = id && t ? path(['museums', museum, 'records', type, id], { exhibition }) : null, rec = useGet<RecordAnswer>(at0).data, item = rec?.draft ?? rec?.published
  const langs = m.languages.filter((l) => l.id !== 'en')
  const places = !t ? [] : other ? t.fields.filter((f) => plain(f) && ['text', 'longtext', 'file'].includes(f.control) && (!item || applies(f, item))).flatMap((f) => [{ value: f.path, label: f.label }, ...langs.filter((l) => f.translations?.languages.includes(l.id)).map((l) => ({ value: inLanguage(f.translations!.path, l.id), label: `${f.label}, ${l.name}` }))]) : placesFor(m, t, story.lang)
  const to = places.some((p) => p.value === field) ? field : (places[0]?.value ?? ''), now = item && to ? at(item, to) : undefined
  const go = async () => {
    if (!id || !rec) return setWrong('Choose the work.')
    if (!to) return setWrong('Choose where it stands.')
    setBusy(true)
    setWrong('')
    try {
      if (other) await api(path(['museums', museum, 'stories', story.id, 'places']), { method: 'POST', body: { type, id, ...(exhibition ? { exhibition } : {}), path: to, kind, from: true } satisfies StoryPlaceBody })
      else await api<ChangesAnswer>(path(['museums', museum, 'stories', story.id, 'put']), { method: 'POST', body: { type, id, ...(exhibition ? { exhibition } : {}), path: to, base: rec.base } satisfies StoryPut })
      refresh(path(['museums', museum]))
      refresh('/museums')
      toast(other ? 'Noted. If the maker takes the story back, this leaves the site with it.' : 'The words are in your draft. Visitors see them when you publish.')
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={other ? 'What else came from this story' : 'Put the words into a work'} fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !places.length} onClick={() => void go()}>{busy ? 'One moment' : other ? 'Note it' : 'Put them there'}</button>}>
      {other ? <p>Name what somebody made from the story by hand. It is then found when the maker takes the story back.</p> : <blockquote className="wrap side-value" lang={story.lang} dir="auto">{story.text}</blockquote>}
      <div className="pair">
        <SelectField label="Kind of work" value={type} options={types.map((x) => ({ value: x.id, label: x.name }))} onPick={(v) => { setType(v); setId(''); setField('') }} />
        <ItemField key={type} label="Work" museum={museum} type={type} exhibition={exhibition} value={id} onPick={(v) => setId(v ?? '')} />
      </div>
      {places.length ? <SelectField label="Where" value={to} options={places} onPick={setField} /> : <p className="bad bold">{t?.name ?? 'This kind'} has no place for words in {m.languages.find((l) => l.id === story.lang)?.name ?? story.lang}.</p>}
      {other ? <SelectField label="What it is" value={kind} options={KIND} onPick={setKind} /> : null}
      {typeof now === 'string' && now.trim() ? <p className="s wrap">{other ? 'There now' : 'This takes the place of'}: “{say(now)}”</p> : null}
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
