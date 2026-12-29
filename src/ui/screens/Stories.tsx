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
import type { Invite, InviteBody, StoriesOff, Story, StoryState } from '../../shared/types'
import { tellWords } from '../../shared/tell-words'
import { Menu } from '../controls/Menu'
import { RadioField } from '../controls/Radio'
import { AddTold, Allowed, NoteAnswer, NoteConsent } from './stories/Consent'
import { PageWords, usePageWords } from './stories/PageWords'
import { PutStory } from './stories/Put'
import { WriteDown } from './stories/WriteDown'
import { TakeOff, takeOffNow } from './stories/TakeOff'
import { refresh, useGet, type Got } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual } from '../shell/Order'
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
  const list = useList('stories.' + museum, 'state lang'), { q = '', state = '', lang = '', sort = '', down = '' } = list.said
  const [asks, setAsks] = useState(false)
  const l = usePages<Story>(works ? path(['museums', museum, 'stories'], { q, state, lang, sort, down }) : null)
  const invites = useGet<{ items: Invite[] }>(works ? path(['museums', museum, 'invites']) : null)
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
      <TakeOff museum={museum} />
      <p>A maker speaks on their own telephone by your link, or tells you in person. Nothing is shown to visitors before the maker has said yes.</p>
      <div className="filters">
        <Seek label="Find a story" hint="What it is about, or its words" value={list.text} onText={list.type} />
        <Pill label="Show" value={state} empty="All stories" options={(Object.keys(STATES) as StoryState[]).map((s) => ({ value: s, label: STATES[s] }))} onPick={(v) => list.put({ state: v })} />
        <Pill label="Language" value={lang} empty="Every language" options={m.languages.map((x) => ({ value: x.id, label: x.name }))} onPick={(v) => list.put({ lang: v })} />
        <Order ways={[{ key: 'made', name: 'Told', ...TIME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'name', name: 'What it is about', ...NAME }, { key: 'length', name: 'Length', down: 'longest first', up: 'shortest first' }]} begin="made.down" list={list} />
        <Usual list={list} />
      </div>
      {l.data?.map((s) => <One key={s.id} museum={museum} m={m} s={s} invite={invites.data?.items.find((i) => i.id === s.invite)} open={s.id === first} again={l.again} />)}
      {l.error ? <Refused error={l.error} again={l.again} /> : !l.data ? <Wait /> : !l.data.length ? (q || state || lang ? <p>No story fits.</p> : <Beginning title="No story yet" act={<button type="button" className="btn" onClick={() => setAsks(true)}><Icon name="plus" size={18} />Make a link for a maker</button>}>A maker opens it on a telephone and speaks of a work.</Beginning>) : null}
      {l.next ? (
        <div>
          <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
            Show more
          </button>
        </div>
      ) : null}
      <Links museum={museum} m={m} got={invites} onTold={l.again} />
      <PageWords museum={museum} m={m} />
      {asks ? <AskMaker museum={museum} m={m} onClose={() => setAsks(false)} onTold={l.again} /> : null}
    </>
  )
}
const tongue = (m: Manifest, id: string) => m.languages.find((l) => l.id === id)?.name ?? id
type Act = 'listen' | 'consent' | 'answer' | 'put' | 'other' | 'bin' | 'back'
function One({ museum, m, s, invite, open, again }: { museum: string; m: Manifest; s: Story; /** The link it came by; undefined while it is read, and when it is gone. */ invite?: Invite; open: boolean; again: () => void }) {
  const toast = useToast()
  const [text, setText] = useState(s.text)
  const [busy, setBusy] = useState(false)
  const [act, setAct] = useState<Act | null>(null)
  const publishes = may(useMe(), museum, 'publish')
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
  const changed = text.trim() !== s.text, c = s.consent, asks = invite?.link !== false, used = s.state === 'yes' && !!c?.uses.includes('site')
  const done = () => { setAct(null); again() }
  /** Both steps from here. After the first there is no way back: what goes wrong in the second stands on top of the page, with its button. */
  const back = async () => {
    await api(at + '/consent', { method: 'DELETE' })
    try {
      const stands = publishes && (await api<StoriesOff>(path(['museums', museum, 'stories', 'off']))).items.some((x) => x.places.length)
      const off = stands ? await takeOffNow(museum) : null
      toast(off?.bad ? { text: `Taken back, but the words are still on the site. ${off.bad}`, bad: true } : off?.look ? { text: off.look } : `Taken back for the maker.${off ? ' ' + off.said : ''}`)
    } catch (e) {
      toast({ text: `Taken back, but the words may still be on the site: ${words(e)}`, bad: true })
    }
    refresh(path(['museums', museum]))
    refresh('/museums')
    again()
  }
  return (
    <details className="entry" open={open}>
      <summary>
        <span className="grow wrap">{s.title}</span>
        <span className="mute small">
          {c ? STATES[s.state] : 'No consent noted'}, {when(s.at)}
        </span>
      </summary>
      <div className="stack">
        {s.seconds ? <Sound src={apiAt(at + '/sound')} label={'The story: ' + s.title} seconds={s.seconds} /> : null}
        <p className="mute small">
          {tongue(m, s.lang)}
          {s.seconds ? ', ' + clock(s.seconds) : ', written down without a recording'}
          {s.answeredAt ? `. Answered ${when(s.answeredAt)}` : ''}.{s.answer ? ` Noted by ${s.answer.by}: “${s.answer.said}”` : ''}
        </p>
        {c ? <Allowed c={c} /> : (
          <div className="panel line">
            <span className="grow wrap">Nobody has written down what the maker allows. You may listen; the words can be worked on once that is noted.</span>
            <button type="button" className="btn main" onClick={() => setAct('consent')}>Note the consent</button>
          </div>
        )}
        {c ? <LongField label="In words" lang={s.lang} dir="auto" value={text} maxLength={8000} note={s.state === 'yes' ? 'The maker said yes to these words. If you change them, the maker is asked again.' : 'As the maker will read it, in their own language.'} onText={setText} /> : s.text ? <blockquote className="wrap side-value" lang={s.lang} dir="auto">{s.text}</blockquote> : null}
        <div className="line">
          {c?.uses.includes('listen') && s.seconds && s.state === 'sent' ? <button type="button" className="btn" disabled={busy} onClick={() => setAct('listen')}>Have it written down</button> : null}
          {c ? (
            <button type="button" className="btn" disabled={busy || !changed} onClick={() => void put({ text: text.trim() }, 'Kept.')}>
              Keep the words
            </button>
          ) : null}
          {c && asks ? (
            <button type="button" className={'btn' + (used ? '' : ' main')} disabled={busy || !text.trim() || (!changed && s.state !== 'sent')} onClick={() => void put({ text: text.trim(), state: 'shown' }, 'The maker sees it with the same link.')}>
              Ask the maker
            </button>
          ) : null}
          {c && s.text && !changed && (s.state === 'sent' || s.state === 'shown') ? <button type="button" className={'btn' + (asks ? '' : ' main')} onClick={() => setAct('answer')}>Note the answer</button> : null}
          {used ? (
            <>
              <button type="button" className="btn main" disabled={busy || changed} onClick={() => setAct('put')}>Put it into a work</button>
              <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(s.text).then(() => toast('The words are copied.'), () => toast('The browser did not allow it. Mark the words and copy them.'))}>
                Copy the words
              </button>
            </>
          ) : null}
          {s.record ? (
            <Link className="btn" href={recordHref(museum, s.record.type, s.record.id, s.record.exhibition)}>
              Open the work
            </Link>
          ) : null}
          <button type="button" className="btn danger" aria-label={`Take back for the maker: ${s.title}`} onClick={() => setAct('back')}><Icon name="undo" size={18} />Take back for the maker</button>
          <Menu
            label={`More about the story ${s.title}`}
            items={[
              ...(c ? [{ label: 'Something else came from it', onPick: () => setAct('other') }, { label: 'Note a new consent', onPick: () => setAct('consent') }] : []),
              { label: 'Put in the bin', icon: 'bin' as const, apart: !!c, onPick: () => setAct('bin') },
            ]}
          />
        </div>
        {c && !used ? <p className="mute small">{s.state === 'yes' ? 'The maker has not allowed that these words are shown on the website.' : 'The words can be put into a work once the maker has said yes.'}</p> : null}
        {act === 'listen' ? <WriteDown at={at} has={!!text.trim()} onClose={() => setAct(null)} onWords={(w) => { setText(w); setAct(null) }} /> : null}
        {act === 'consent' ? <NoteConsent museum={museum} invite={{ id: s.invite, title: s.title, maker: invite?.maker ?? '', lang: s.lang, consent: c }} onClose={() => setAct(null)} onDone={() => { refresh(path(['museums', museum, 'invites'])); done() }} /> : null}
        {act === 'answer' ? <NoteAnswer museum={museum} story={s} onClose={() => setAct(null)} onDone={done} /> : null}
        {act === 'put' || act === 'other' ? <PutStory museum={museum} m={m} story={s} other={act === 'other'} onClose={() => setAct(null)} /> : null}
        {act === 'bin' ? <Sure title={`Put the story about ${s.title} in the bin?`} yes="Put in the bin" danger onClose={() => setAct(null)} onYes={async () => { await api(at, { method: 'DELETE' }); again() }}><p>It can be put back from the bin, with the maker’s voice and words. What stands on the site stays there.</p></Sure> : null}
        {act === 'back' ? <Sure title={`Take back the story about ${s.title} for its maker?`} yes={publishes ? 'Take it back and off the site' : 'Take it back for good'} danger onClose={() => setAct(null)} onYes={back}><p>Do this when the maker has asked for it. The recording and the words are deleted for good, also from drafts and from the bin. {publishes ? 'If they stand on the site, they are taken off in the same step, and nothing else is published.' : 'If they stand on the site, somebody with the right to publish has to take them off: tell them.'}</p></Sure> : null}
      </div>
    </details>
  )
}
/** Everybody who is asked, by a link or in person. */
function Links({ museum, m, got, onTold }: { museum: string; m: Manifest; got: Got<{ items: Invite[] }>; onTold: () => void }) {
  const [act, setAct] = useState<{ do: 'end' | 'consent' | 'told'; i: Invite } | null>(null)
  const [now] = useState(() => Date.now())
  const again = () => { setAct(null); refresh(path(['museums', museum, 'invites'])) }
  return (
    <section aria-labelledby="links" className="stack">
      <h2 id="links">Who is asked</h2>
      <Loaded got={got}>
        {({ items: all }) => {
          const items = all.filter((i) => Date.parse(i.ends) > now)
          return items.length ? (
            <div className="rows">
              {items.map((i) => {
                const about = `${i.maker || 'a maker'}, about ${i.title}`
                return (
                  <div key={i.id} className="line" style={{ padding: '12px 0' }}>
                    <span className="grow wrap">
                      <b>{i.maker || 'A maker'}</b>, about {i.title}
                      <br />
                      <span className="mute small">
                        {tongue(m, i.lang)}, {i.link ? 'by a link' : 'in person'}. {i.stories === 1 ? '1 story' : i.stories + ' stories'}. {i.link ? `Until ${dayOf(i.ends)}. ` : ''}{i.consent ? 'The consent is written down.' : i.link ? 'The maker has not agreed yet.' : 'No consent noted yet.'}
                      </span>
                    </span>
                    {i.link ? null : i.consent ? <button type="button" className="btn small" aria-label={`Add what was told by ${about}`} onClick={() => setAct({ do: 'told', i })}>Add what was told</button> : <button type="button" className="btn small main" aria-label={`Note the consent of ${about}`} onClick={() => setAct({ do: 'consent', i })}>Note the consent</button>}
                    <button type="button" className="btn small" aria-label={`End it for ${about}`} onClick={() => setAct({ do: 'end', i })}>
                      End
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <p>Nobody is asked just now.</p>
          )
        }}
      </Loaded>
      {act?.do === 'end' ? <Sure title={act.i.link ? 'End this link?' : 'End this?'} yes="End it" danger onClose={() => setAct(null)} onYes={async () => { await api(path(['museums', museum, 'invites', act.i.id]), { method: 'DELETE' }); again() }}><p>{act.i.link ? 'The maker can no longer speak or answer with it. What they told they can still take back.' : 'No more can be added to it. The stories stay here.'}</p></Sure> : null}
      {act?.do === 'consent' ? <NoteConsent museum={museum} invite={act.i} onClose={() => setAct(null)} onDone={again} /> : null}
      {act?.do === 'told' ? <AddTold museum={museum} invite={act.i} onClose={() => setAct(null)} onDone={() => { again(); onTold() }} /> : null}
    </section>
  )
}
function AskMaker({ museum, m, onClose, onTold }: { museum: string; m: Manifest; onClose: () => void; onTold: () => void }) {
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
  const [ask, setAsk] = useState('')
  const [mine, setMine] = useState<'link' | 'person' | null>(null)
  const [told, setTold] = useState<{ i: Invite; at: 'consent' | 'story' } | null>(null)
  const door = useDoor(), allowed = usePageWords(museum).data?.items
  const shut = allowed && !allowed.some((x) => x.lang === lang && x.allowed), way = shut ? 'person' : (mine ?? 'link')
  const make = async () => {
    if (way === 'link' && !door.address) return setWrong('The server does not know its own address yet (SUTRADHAR_ADDRESS), so no link can be made.')
    if (!about.trim()) return setWrong('Say what the story is about.')
    if (!maker.trim()) return setWrong('Say who is asked.')
    if (way === 'link' && !ask.trim()) return setWrong('Say whom the maker can ask.')
    setBusy(true)
    setWrong('')
    const t = types.find((x) => x.id === type)
    const exhibition = t?.of === 'exhibition' ? (m.exhibitions.find((e) => e.isDefault) ?? m.exhibitions[0])?.id : undefined
    const body: InviteBody = { title: about.trim(), maker: maker.trim(), lang, ...(way === 'link' ? { days: Number(days), ask: ask.trim() } : { link: false }), ...(id && t ? { record: { type, id, ...(exhibition ? { exhibition } : {}) } } : {}) }
    try {
      const a = await api<{ invite: Invite; secret: string | null }>(path(['museums', museum, 'invites']), { method: 'POST', body })
      if (a.secret && door.address) setLink(linkOf(door.address, a.secret))
      else setTold({ i: a.invite, at: 'consent' })
      refresh(path(['museums', museum, 'invites']))
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  const listed = () => refresh(path(['museums', museum, 'invites']))
  if (told?.at === 'consent') return <NoteConsent museum={museum} invite={told.i} onClose={onClose} onDone={() => { listed(); setTold({ ...told, at: 'story' }) }} />
  if (told) return <AddTold museum={museum} invite={told.i} onClose={onClose} onDone={() => { listed(); onTold(); onClose() }} />
  if (link)
    return (
      <Dialog title="Send this link to the maker" onClose={onClose} foot={<button type="button" className="btn main" onClick={() => void navigator.clipboard.writeText(link).then(() => toast('The link is copied.'), () => toast('The browser did not allow it. Mark the link and copy it.'))}>Copy the link</button>}>
        <p>Whoever has it can speak and answer in {maker.trim() || 'the maker'}’s name. It is shown only now.</p>
        <TextField label="Link" data-first readOnly value={link} />
      </Dialog>
    )
  return (
    <Dialog title="Ask a maker" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void make()}>{busy ? 'One moment' : way === 'link' ? 'Make the link' : 'Go on'}</button>}>
      <TextField label="About" data-first must value={about} maxLength={120} placeholder="this cloth" note={way === 'link' ? 'The page asks: “Tell us about …”. Write it in the maker’s language.' : undefined} onText={setAbout} />
      <TextField label="Who is asked" must value={maker} maxLength={120} note="Only you see this." onText={setMaker} />
      <SelectField label="Language" value={lang} options={m.languages.map((l) => ({ value: l.id, label: l.name }))} onPick={setLang} />
      <RadioField
        label="How"
        value={way}
        onPick={setMine}
        choices={[
          { value: 'link', label: 'By a link', more: 'The maker reads what happens with the story, agrees, and speaks on their own telephone.', off: !!shut },
          { value: 'person', label: 'In person', more: 'You ask, note what they allow, and add the recording or the words.' },
        ]}
        note={shut ? (tellWords(lang) ? `An owner has not allowed the words of the maker’s page in ${tongue(m, lang)} yet. That is done under “The maker’s page”. Until then ask in person and note the answer.` : `There is no page in ${tongue(m, lang)} yet. Ask in person and note the answer.`) : undefined}
      />
      {way === 'link' ? (
        <div className="pair">
          <TextField label="Whom the maker can ask" must value={ask} maxLength={200} placeholder="Name, and how to reach them" note="The maker sees this." onText={setAsk} />
          <SelectField label="The link works for" value={days} options={[7, 30, 90].map((d) => ({ value: String(d), label: count(d, 'day') }))} onPick={setDays} />
        </div>
      ) : null}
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
