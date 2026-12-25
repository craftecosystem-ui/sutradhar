'use client'
/** Stories from makers: ask for one with a link, listen, write it down, and ask the maker before anybody sees it. */
import { Pill } from '../controls/Select'
import { Beginning } from './content/look'
import { Icon } from '../controls/icons'
import Link from 'next/link'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Bin } from './Bin'
import type { Manifest } from '../../shared/manifest'
import { Dialog, Sure } from '../controls/Dialog'
import { LongField, SelectField, TextField } from '../controls/Field'
import { Sound } from '../controls/Sound'
import { Loaded, Refused, Wait } from '../controls/State'
import { useToast } from '../controls/Toast'
import { ItemField } from '../fields/FieldControl'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { kinds, recordHref, useManifest, useMuseumId } from '../lib/museum'
import { clock, linkOf } from '../lib/story'
import type { Invite, InviteBody, Story, StoryState } from '../../shared/types'
import { TELL_LANGUAGES } from '../lib/tell-words'
import { refresh, useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { count, dayOf, when } from '../lib/when'
import { Title } from '../shell/Title'
import { apiAt } from '../lib/base'
import { useDoor } from '../lib/door'

const STATES: Record<StoryState, string> = { sent: 'To listen to', shown: 'The maker is asked', yes: 'The maker said yes', no: 'The maker said no' }
export function Stories() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return <Loaded got={got}>{(m) => <Inside key={museum} museum={museum} m={m} />}</Loaded>
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const url = useSearchParams()
  const works = may(useMe(), museum, 'works')
  const [state, setState] = useState<StoryState | ''>('')
  const [asks, setAsks] = useState(false)
  const l = usePages<Story>(works ? path(['museums', museum, 'stories'], { state }) : null)
  if (!works)
    return (
      <>
        <Title>Stories from makers</Title>
        <p>Your role does not include the makers’ stories. An owner can change that.</p>
      </>
    )
  const first = url.get('id')
  return (
    <>
      <Title right={<><Bin museum={museum} kinds={['story']} onBack={l.again} /><button type="button" className="btn main" onClick={() => setAsks(true)}>Ask a maker</button></>}>Stories from makers</Title>
      <p>A maker opens your link on a telephone and speaks. Nothing is shown to visitors before the maker has said yes.</p>
      <div className="filters"><Pill label="Show" value={state} empty="All stories" options={(Object.keys(STATES) as StoryState[]).map((s) => ({ value: s, label: STATES[s] }))} onPick={setState} /></div>
      {l.data?.map((s) => <One key={s.id} museum={museum} m={m} s={s} open={s.id === first} again={l.again} />)}
      {l.error ? <Refused error={l.error} again={l.again} /> : !l.data ? <Wait /> : !l.data.length ? (state ? <p>No story is in this state.</p> : <Beginning title="No story yet" act={<button type="button" className="btn" onClick={() => setAsks(true)}><Icon name="plus" size={18} />Make a link for a maker</button>}>A maker opens it on a telephone and speaks of a work.</Beginning>) : null}
      {l.next ? (
        <div>
          <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
            Show more
          </button>
        </div>
      ) : null}
      <Links museum={museum} m={m} />
      {asks ? <AskMaker museum={museum} m={m} onClose={() => setAsks(false)} /> : null}
    </>
  )
}
const tongue = (m: Manifest, id: string) => m.languages.find((l) => l.id === id)?.name ?? id
function One({ museum, m, s, open, again }: { museum: string; m: Manifest; s: Story; open: boolean; again: () => void }) {
  const toast = useToast()
  const [text, setText] = useState(s.text)
  const [busy, setBusy] = useState(false)
  const [sure, setSure] = useState(false)
  const at = path(['museums', museum, 'stories', s.id])
  const put = async (body: { text?: string; state?: 'shown' }, said: string) => {
    setBusy(true)
    try {
      await api(at, { method: 'PATCH', body })
      toast(said)
      again()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  const changed = text.trim() !== s.text
  return (
    <details className="entry" open={open}>
      <summary>
        <span className="grow wrap">{s.title}</span>
        <span className="mute small">
          {STATES[s.state]}, {when(s.at)}
        </span>
      </summary>
      <div className="stack">
        <Sound src={apiAt(at + '/sound')} label={'The story: ' + s.title} seconds={s.seconds || undefined} />
        <p className="mute small">
          {tongue(m, s.lang)}
          {s.seconds ? ', ' + clock(s.seconds) : ''}
          {s.answeredAt ? `. Answered ${when(s.answeredAt)}` : ''}.
        </p>
        <LongField label="In words" lang={s.lang} dir="auto" value={text} maxLength={8000} note={s.state === 'yes' ? 'The maker said yes to these words. If you change them, the maker is asked again.' : 'As the maker will read it, in their own language.'} onText={setText} />
        <div className="line">
          <button type="button" className="btn" disabled={busy || !changed} onClick={() => void put({ text: text.trim() }, 'Kept.')}>
            Keep the words
          </button>
          <button type="button" className="btn main" disabled={busy || !text.trim() || (!changed && s.state !== 'sent')} onClick={() => void put({ text: text.trim(), state: 'shown' }, 'The maker sees it with the same link.')}>
            Ask the maker
          </button>
          <button type="button" className="btn" disabled={s.state !== 'yes'} onClick={() => void navigator.clipboard.writeText(s.text).then(() => toast('The words are copied.'), () => toast('The browser did not allow it. Mark the words and copy them.'))}>
            Copy the words
          </button>
          {s.record ? (
            <Link className="btn" href={recordHref(museum, s.record.type, s.record.id, s.record.exhibition)}>
              Open the work
            </Link>
          ) : null}
          <button type="button" className="btn danger" disabled={busy} onClick={() => setSure(true)}>
            Delete
          </button>
        </div>
        {s.state !== 'yes' ? <p className="mute small">The words can be copied into a work once the maker has said yes.</p> : null}
        {sure ? <Sure title={`Put the story about ${s.title} in the bin?`} yes="Put in the bin" danger onClose={() => setSure(false)} onYes={async () => { await api(at, { method: 'DELETE' }); again() }}><p>It can be put back from the bin, with the maker’s voice and words.</p></Sure> : null}
      </div>
    </details>
  )
}
function Links({ museum, m }: { museum: string; m: Manifest }) {
  const got = useGet<{ items: Invite[] }>(path(['museums', museum, 'invites']))
  const [end, setEnd] = useState<Invite | null>(null)
  return (
    <section aria-labelledby="links" className="stack">
      <h2 id="links">Open links</h2>
      <Loaded got={got}>
        {({ items }) =>
          items.length ? (
            <div className="rows">
              {items.map((i) => (
                <div key={i.id} className="line" style={{ padding: '12px 0' }}>
                  <span className="grow wrap">
                    <b>{i.maker || 'A maker'}</b>, about {i.title}
                    <br />
                    <span className="mute small">
                      {tongue(m, i.lang)}. {i.stories === 1 ? '1 story' : i.stories + ' stories'}. Until {dayOf(i.ends)}.
                    </span>
                  </span>
                  <button type="button" className="btn small" aria-label={`End the link for ${i.maker || 'a maker'}, about ${i.title}`} onClick={() => setEnd(i)}>
                    End
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No link is open.</p>
          )
        }
      </Loaded>
      {end ? <Sure title="End this link?" yes="End it" danger onClose={() => setEnd(null)} onYes={async () => { await api(path(['museums', museum, 'invites', end.id]), { method: 'DELETE' }); refresh(path(['museums', museum, 'invites'])) }}><p>{end.stories ? `The maker can no longer hear, answer or take back ${end.stories === 1 ? 'their story' : 'their stories'}.` : 'It stops working at once.'}</p></Sure> : null}
    </section>
  )
}
function AskMaker({ museum, m, onClose }: { museum: string; m: Manifest; onClose: () => void }) {
  const toast = useToast()
  const types = kinds(m).filter((t) => t.many)
  const [about, setAbout] = useState('')
  const [maker, setMaker] = useState('')
  const [lang, setLang] = useState(m.languages.some((l) => l.id === 'hi') ? 'hi' : (m.languages[0]?.id ?? 'en'))
  const [days, setDays] = useState('30')
  const [type, setType] = useState(types[0]?.id ?? '')
  const [id, setId] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [link, setLink] = useState('')
  const door = useDoor()
  const make = async () => {
    if (!door.address) return setWrong('The server does not know its own address yet (SUTRADHAR_ADDRESS), so no link can be made.')
    if (!about.trim()) return setWrong('Say what the story is about.')
    setBusy(true)
    setWrong('')
    const t = types.find((x) => x.id === type)
    const exhibition = t?.of === 'exhibition' ? (m.exhibitions.find((e) => e.isDefault) ?? m.exhibitions[0])?.id : undefined
    const body: InviteBody = { title: about.trim(), maker: maker.trim(), lang, days: Number(days), ...(id && t ? { record: { type, id, ...(exhibition ? { exhibition } : {}) } } : {}) }
    try {
      const a = await api<{ invite: Invite; secret: string }>(path(['museums', museum, 'invites']), { method: 'POST', body })
      setLink(linkOf(door.address, a.secret))
      refresh(path(['museums', museum, 'invites']))
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  if (link)
    return (
      <Dialog title="Send this link to the maker" onClose={onClose} foot={<button type="button" className="btn main" onClick={() => void navigator.clipboard.writeText(link).then(() => toast('The link is copied.'), () => toast('The browser did not allow it. Mark the link and copy it.'))}>Copy the link</button>}>
        <p>Whoever has it can speak and answer in {maker.trim() || 'the maker'}’s name. It is shown only now.</p>
        <TextField label="Link" data-first readOnly value={link} />
      </Dialog>
    )
  return (
    <Dialog title="Ask a maker" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void make()}>{busy ? 'One moment' : 'Make the link'}</button>}>
      <TextField label="About" data-first must value={about} maxLength={120} placeholder="this cloth" note="The page asks: “Tell us about …”. Write it in the maker’s language." onText={setAbout} />
      <TextField label="Who is asked" value={maker} maxLength={120} note="Only you see this." onText={setMaker} />
      <div className="pair">
        <SelectField label="Language" value={lang} options={m.languages.map((l) => ({ value: l.id, label: l.name }))} note={TELL_LANGUAGES.includes(lang) ? undefined : 'The page itself is not in this language yet. It will speak English.'} onPick={setLang} />
        <SelectField label="The link works for" value={days} options={[7, 30, 90].map((d) => ({ value: String(d), label: count(d, 'day') }))} onPick={setDays} />
      </div>
      {types.length ? (
        <>
          <SelectField label="Kind of work" value={type} options={types.map((t) => ({ value: t.id, label: t.name }))} onPick={(v) => (setType(v), setId(''))} />
          <ItemField key={type} label="Work" note="Its picture stands on the page. May stay empty." museum={museum} type={type} value={id} none="None" onPick={(v) => setId(v ?? '')} />
        </>
      ) : null}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
