'use client'
/** What a maker has allowed, noted by a person of the museum when it was told or signed, and what is told in person. */
import { useState } from 'react'
import { CONSENT_USES, consentParts, tellWords } from '../../../shared/tell-words'
import type { ConsentBody, ConsentUse, Invite, Story, StoryConsent } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { LongField, Tick } from '../../controls/Field'
import { FileButton } from '../../controls/FileDrop'
import { RadioField } from '../../controls/Radio'
import { Sound } from '../../controls/Sound'
import { useToast } from '../../controls/Toast'
import { api, ApiError, path, words } from '../../lib/api'
import { count, when } from '../../lib/when'

const USE: Record<ConsentUse, string> = { listen: 'A company’s computer writes down the recording', site: 'Shown on the website', translate: 'Translated, also by a company', voice: 'Read aloud, also by a machine', agents: 'Read by agents' }
const HOW = [{ value: 'told', label: 'They said it' }, { value: 'paper', label: 'They signed it on paper' }] as const
type How = (typeof HOW)[number]['value']

/** In words, for a line: "Shown on the website, translated". */
export const usesOf = (c: StoryConsent) => (c.uses.length ? CONSENT_USES.filter((u) => c.uses.includes(u)).map((u) => USE[u]).join('. ') + '.' : 'Only kept and heard here.')
export function Allowed({ c }: { c: StoryConsent }) {
  return (
    <details className="allowed">
      <summary><span className="grow wrap">What the maker allowed<span className="s below">{usesOf(c)}</span></span></summary>
      <blockquote className="wrap" dir="auto">{c.said}</blockquote>
      <p className="s">{c.how === 'link' ? `${c.who} agreed on their own page` : `${c.how === 'paper' ? 'Signed on paper' : 'Said in person'}, noted by ${c.by ?? 'the museum'}`}, {when(c.at)}.</p>
    </details>
  )
}
export function NoteConsent({ museum, invite, onClose, onDone }: { museum: string; invite: Pick<Invite, 'id' | 'title' | 'maker' | 'lang' | 'consent'>; onClose: () => void; onDone: () => void }) {
  const [how, setHow] = useState<How>('told')
  const [uses, setUses] = useState<readonly ConsentUse[]>(invite.consent?.uses ?? [])
  const [said, setSaid] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const who = invite.maker || 'The maker', own = tellWords(invite.lang), w = own ?? tellWords('en')!, p = consentParts(w, { museum: 'the museum', title: invite.title, ask: 'you' })
  const note = async () => {
    if (!said.trim()) return setWrong('Write down how and when they agreed.')
    setBusy(true)
    setWrong('')
    try {
      await api<StoryConsent>(path(['museums', museum, 'invites', invite.id, 'consent']), { method: 'POST', body: { uses: CONSENT_USES.filter((u) => uses.includes(u)), how, said: said.trim() } satisfies ConsentBody })
      onDone()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={`What ${who} allows`} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void note()}>{busy ? 'One moment' : 'Write it down'}</button>}>
      <details>
        <summary>What to tell them first</summary>
        <div className="stack tight" lang={own ? invite.lang : 'en'}>{[...p.above.slice(0, 2), w.back, w.copies].map((x) => <p key={x} className="s">{x}</p>)}</div>
      </details>
      <fieldset className="stack tight">
        <legend className="name">They allow</legend>
        {CONSENT_USES.map((u) => <Tick key={u} label={USE[u]} checked={uses.includes(u)} onFlip={(on) => setUses(on ? [...uses, u] : uses.filter((x) => x !== u))} />)}
        <p className="s">Nothing ticked: the story is only kept and heard here.</p>
      </fieldset>
      <RadioField label="How they agreed" choices={HOW} value={how} onPick={setHow} />
      <LongField label={how === 'paper' ? 'What stands on the paper, and where it lies' : 'What they said, when, and who was there'} must value={said} maxLength={4000} rows={2} onText={setSaid} />
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
/** The maker's yes or no to exactly these words, when it was not given on their own page. */
export function NoteAnswer({ museum, story, onClose, onDone }: { museum: string; story: Pick<Story, 'id' | 'title' | 'text' | 'lang'>; onClose: () => void; onDone: () => void }) {
  const [yes, setYes] = useState<'yes' | 'no' | ''>('')
  const [how, setHow] = useState<How>('told')
  const [said, setSaid] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const note = async () => {
    if (!yes) return setWrong('Yes or no?')
    if (!said.trim()) return setWrong('Write down how and when they answered.')
    setBusy(true)
    setWrong('')
    try {
      await api<Story>(path(['museums', museum, 'stories', story.id, 'answer']), { method: 'POST', body: { yes: yes === 'yes', text: story.text, how, said: said.trim() } })
      onDone()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="The maker’s answer" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void note()}>{busy ? 'One moment' : 'Write it down'}</button>}>
      <p>Read exactly these words to the maker, or let them read them. The answer holds for these and no others.</p>
      <blockquote className="wrap side-value" lang={story.lang} dir="auto">{story.text}</blockquote>
      <RadioField label="May the museum use them, as the maker allowed?" choices={[{ value: 'yes', label: 'The maker said yes' }, { value: 'no', label: 'The maker said no' }]} value={yes} onPick={setYes} />
      <RadioField label="How they answered" choices={HOW} value={how} onPick={setHow} />
      <LongField label={how === 'paper' ? 'What stands on the paper, and where it lies' : 'What they said, when, and who was there'} must value={said} maxLength={4000} rows={2} onText={setSaid} />
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
const MOST = { seconds: 300, bytes: 4 * 1024 * 1024 }
/** How long a recording is; a browser that cannot open it says so before anything is sent. */
async function lengthOf(f: Blob): Promise<number> {
  const a = new AudioContext()
  try {
    return (await a.decodeAudioData(await f.arrayBuffer())).duration
  } finally {
    void a.close()
  }
}
/** A story that was told here and not on the maker's own telephone: its recording, or what was written down. */
export function AddTold({ museum, invite, onClose, onDone }: { museum: string; invite: Pick<Invite, 'id' | 'title' | 'maker'>; onClose: () => void; onDone: () => void }) {
  const toast = useToast()
  const [key] = useState(() => crypto.randomUUID())
  const [take, setTake] = useState<{ f: File; url: string; seconds: number } | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const pick = async (f: File) => {
    setWrong('')
    if (f.size > MOST.bytes) return setWrong('That recording is larger than 4 MB. Bring it in parts, or in a smaller format.')
    try {
      const seconds = await lengthOf(f)
      if (seconds > MOST.seconds) return setWrong(`That recording is longer than ${count(MOST.seconds / 60, 'minute')}. Bring it in parts.`)
      if (take) URL.revokeObjectURL(take.url)
      setTake({ f, url: URL.createObjectURL(f), seconds: Math.max(1, Math.round(seconds)) })
    } catch {
      setWrong('This browser cannot open that file. Use MP3, M4A, WebM, Ogg or WAV.')
    }
  }
  const keep = async () => {
    if (!take && !text.trim()) return setWrong('Choose a recording, or write down what was told.')
    setBusy(true)
    setWrong('')
    try {
      const at = (q: object) => path(['museums', museum, 'invites', invite.id, 'stories'], { key, ...q })
      const s = take ? await api<{ id: string }>(at({ seconds: take.seconds }), { method: 'POST', sound: take.f }) : await api<{ id: string }>(at({}), { method: 'POST', body: { text: text.trim() } })
      // the words beside the recording; the recording is safe already, so a failure here loses nothing
      if (take && text.trim()) await api(path(['museums', museum, 'stories', s.id]), { method: 'PATCH', body: { text: text.trim() } })
      toast('The story is kept.')
      onDone()
    } catch (e) {
      setWrong(e instanceof ApiError && e.status === 415 ? 'This kind of recording is not taken. Use MP3, M4A, WebM, Ogg or WAV.' : words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={`What ${invite.maker || 'the maker'} told, about ${invite.title}`} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void keep()}>{busy ? 'One moment' : 'Keep the story'}</button>}>
      <div className="line"><FileButton icon="file" accept="audio/*" disabled={busy} onFiles={([f]) => void pick(f)}>{take ? 'Choose another recording' : 'Choose a recording'}</FileButton>{take ? <span className="s wrap">{take.f.name}</span> : <span className="s">At most 5 minutes and 4 MB.</span>}</div>
      {take ? <Sound key={take.url} src={take.url} label="The recording" seconds={take.seconds} /> : null}
      <LongField label="In words" note="As they said it, in their language. May follow later if there is a recording." dir="auto" value={text} maxLength={8000} onText={setText} />
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
