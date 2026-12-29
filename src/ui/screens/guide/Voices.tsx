'use client'
/** The voice of the spoken guide for each language. It is listened to before it is chosen. */
import { useEffect, useRef, useState } from 'react'
import { capital } from '../../lib/when'
import type { Language } from '../../../shared/manifest'
import type { UseBody, UseState, Voice, VoiceSample } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { SelectField, TextField } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { Refused, Wait } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { useManifest } from '../../lib/museum'
import { useGet, useLate } from '../../lib/useGet'

export function Voices({ museum, use, owner, busy, onUse }: { museum: string; use: UseState; owner: boolean; busy: boolean; onUse: (b: UseBody) => void }) {
  const langs = useManifest(museum).data?.languages ?? []
  const [lang, setLang] = useState<Language | null>(null)
  if (!use.offers.length || !langs.length) return null
  return (
    <div className="stack tight voices">
      <h4>Voices of the guide</h4>
      <ul className="plain rows">
        {langs.map((l) => {
          const v = use.voices[l.id]
          return (
            <li key={l.id} className="line">
              <span className="grow"><b>{l.name}</b><br /><span className="s">{v ? `${v.name}, ${use.offers.find((o) => o.service === v.service)?.name ?? v.service}` : 'No voice yet, so nothing is spoken in it'}</span></span>
              {owner ? <button type="button" className="btn small" disabled={busy} aria-label={`${v ? 'Another voice' : 'Choose a voice'} for ${l.name}`} onClick={() => setLang(l)}>{v ? 'Another voice' : 'Choose a voice'}</button> : null}
              {owner && v ? <button type="button" className="btn small quiet danger" disabled={busy} aria-label={`No voice for ${l.name}`} onClick={() => onUse({ voices: { [l.id]: null } })}>Take away</button> : null}
            </li>
          )
        })}
      </ul>
      {lang ? <Choose museum={museum} use={use} lang={lang} onClose={() => setLang(null)} onPick={(service, model, v) => { onUse({ voices: { [lang.id]: { service, model, voice: v.id, name: v.name } } }); setLang(null) }} /> : null}
    </div>
  )
}
/** What it says to be heard; people write their own, best a hard name of the museum. */
const GREET: Record<string, string> = { en: 'Welcome to the museum. Walk slowly, and look closely.', hi: 'संग्रहालय में आपका स्वागत है। धीरे चलिए, और ध्यान से देखिए।', bn: 'জাদুঘরে আপনাকে স্বাগত। ধীরে হাঁটুন, মন দিয়ে দেখুন।' }
const FEW = 40
function Choose({ museum, use, lang, onPick, onClose }: { museum: string; use: UseState; lang: Language; onPick: (service: Voice['service'], model: string, v: Voice) => void; onClose: () => void }) {
  const toast = useToast()
  const all = use.offers.flatMap((o) => o.models.filter((m) => m.usable).map((m) => ({ value: `${o.service}/${m.id}`, label: `${o.name}, ${m.name}`, more: m.price ?? undefined })))
  const now = use.voices[lang.id]
  const [by, setBy] = useState(now && all.some((x) => x.value === `${now.service}/${now.model}`) ? `${now.service}/${now.model}` : (all[0]?.value ?? ''))
  const [q, setQ] = useState('')
  const [text, setText] = useState(GREET[lang.id] ?? '')
  const [most, setMost] = useState(FEW)
  const [plays, setPlays] = useState<{ id: string; state: 'comes' | 'on' } | null>(null)
  const sound = useRef<HTMLAudioElement | null>(null)
  useEffect(() => () => sound.current?.pause(), [])
  const service = by.split('/')[0] as Voice['service'], model = by.slice(service.length + 1)
  const late = useLate(q.trim())
  const got = useGet<{ items: Voice[] }>(by ? path(['museums', museum, 'voices'], { service, model, lang: lang.id, q: late }) : null)
  const hear = async (v: Voice) => {
    sound.current?.pause()
    if (plays?.id === v.id) return setPlays(null)
    setPlays({ id: v.id, state: 'comes' })
    try {
      // the words one has written are spoken for a little money; without words the company's own sample is played
      const src = text.trim() ? (await api<VoiceSample>(path(['museums', museum, 'voices', 'hear']), { method: 'POST', body: { service, model, voice: v.id, lang: lang.id, text: text.trim() } })).sound : v.sample
      if (!src) throw new Error('Write something it should say.')
      const a = new Audio(src)
      sound.current = a
      a.onended = () => setPlays((p) => (p?.id === v.id ? null : p))
      await a.play()
      setPlays({ id: v.id, state: 'on' })
    } catch (e) {
      setPlays(null)
      toast({ text: words(e), bad: true })
    }
  }
  const list = got.data?.items ?? []
  return (
    <Dialog title={`A voice for ${lang.name}`} wide onClose={onClose}>
      <SelectField label="Spoken by" value={by} options={all} onPick={setBy} />
      <TextField label="What it says when you listen" value={text} lang={lang.id} dir={lang.dir} maxLength={300} onText={setText} note="Spoken anew by the company for each voice, which costs a little. Empty: its own sample, where there is one, for nothing." />
      <TextField label="Find a voice" value={q} onText={setQ} placeholder="Calm, deep, a name" />
      {got.error ? <Refused error={got.error} again={got.again} /> : !got.data ? <Wait what="Reading the voices" /> : !list.length ? <p>No voice fits.</p> : (
        <ul className="plain rows" aria-label="Voices">
          {list.slice(0, most).map((v) => {
            const on = plays?.id === v.id
            return (
              <li key={v.id} className="line">
                <button type="button" className="btn small" aria-pressed={on} aria-label={`${on ? 'Stop' : 'Listen to'} ${v.name}`} disabled={!text.trim() && !v.sample} onClick={() => void hear(v)}><Icon name={on ? 'stop' : 'play'} size={18} />{on ? (plays.state === 'comes' ? 'One moment' : 'Stop') : 'Listen'}</button>
                <span className="grow wrap"><b>{v.name}</b>{now?.voice === v.id ? ' (chosen)' : ''}<br /><span className="s">{[v.about, v.langs.includes(lang.id) ? `tried in ${lang.name}` : `not tried in ${lang.name}`].filter((x) => !!x).map((x) => capital(String(x))).join('. ')}</span></span>
                <button type="button" className="btn small" aria-label={`Take ${v.name}`} disabled={now?.voice === v.id} onClick={() => onPick(service, model, v)}>Take this voice</button>
              </li>
            )
          })}
        </ul>
      )}
      {list.length > most ? <div><button type="button" className="btn" onClick={() => setMost(most + FEW)}>Show more</button></div> : null}
    </Dialog>
  )
}
