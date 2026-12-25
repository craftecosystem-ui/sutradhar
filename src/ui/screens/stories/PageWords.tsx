'use client'
/** What the maker's page says. It is shut in every language until an owner has read exactly these words and allowed them. */
import { useState } from 'react'
import type { Manifest } from '../../../shared/manifest'
import { CONSENT_USES, consentParts, TELL, tellWords, type TellWords } from '../../../shared/tell-words'
import type { TellLanguage } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { know, useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

const at = (museum: string) => path(['museums', museum, 'tell-words'])
export const usePageWords = (museum: string) => useGet<{ items: TellLanguage[] }>(at(museum))
export function PageWords({ museum, m }: { museum: string; m: Manifest }) {
  const got = usePageWords(museum), owner = may(useMe(), museum, 'people')
  const [open, setOpen] = useState<string | null>(null)
  const name = (l: string) => m.languages.find((x) => x.id === l)?.name ?? new Intl.DisplayNames('en', { type: 'language' }).of(l) ?? l
  return (
    <section aria-labelledby="pagewords" className="stack tight">
      <h2 id="pagewords">The maker’s page</h2>
      <p>It opens in a language only when an owner has read its words and allowed them. Without that, ask in person and note the answer.</p>
      <Loaded got={got}>
        {({ items }) => {
          const one = items.find((x) => x.lang === open)
          return (
            <>
              <ul className="plain rows">
                {items.map((x) => (
                  <li key={x.lang} className="line">
                    <span className="grow wrap"><b>{name(x.lang)}</b><br /><span className="s">{x.allowed ? `Read and allowed by ${x.allowed.byName ?? x.allowed.by}, ${when(x.allowed.at)}` : 'Shut. Nobody has allowed these words yet'}</span></span>
                    <button type="button" className={'btn small' + (owner && !x.allowed ? ' main' : '')} aria-label={`Read the words in ${name(x.lang)}`} onClick={() => setOpen(x.lang)}>Read</button>
                  </li>
                ))}
              </ul>
              {one ? <Reads key={one.lang} museum={museum} museumName={m.name} name={name(one.lang)} one={one} owner={owner} onClose={() => setOpen(null)} /> : null}
            </>
          )
        }}
      </Loaded>
    </section>
  )
}
function Reads({ museum, museumName, name, one, owner, onClose }: { museum: string; museumName: string; name: string; one: TellLanguage; owner: boolean; onClose: () => void }) {
  const toast = useToast(), [busy, setBusy] = useState(false), [wrong, setWrong] = useState(''), [shut, setShut] = useState(false)
  const w = tellWords(one.lang)
  if (!w) return null
  const p = consentParts(w, { museum: museumName, title: '…', ask: '…' }), first = new Set<keyof TellWords>(['before', 'keeps', 'first', 'ticks', ...CONSENT_USES, 'back', 'copies', 'whom', 'agree'])
  const put = async (on: boolean) => {
    know(at(museum), await api<{ items: TellLanguage[] }>(path(['museums', museum, 'tell-words', one.lang]), on ? { method: 'PUT', body: { sum: one.sum } } : { method: 'DELETE' }))
    toast(on ? `The page is open in ${name}.` : `The page is shut in ${name}.`)
    onClose()
  }
  const allow = async () => {
    setBusy(true)
    setWrong('')
    try { await put(true) } catch (e) { setWrong(words(e)); setBusy(false) }
  }
  return (
    <Dialog
      title={`The maker’s page in ${name}`}
      wide
      fixed={busy}
      onClose={onClose}
      foot={one.allowed ? (owner ? <button type="button" className="btn danger" onClick={() => setShut(true)}>Shut the page</button> : undefined) : owner ? <button type="button" className="btn main" disabled={busy} onClick={() => void allow()}>{busy ? 'One moment' : 'These words may be used'}</button> : undefined}
    >
      {one.allowed ? <p className="s">Read and allowed by {one.allowed.byName ?? one.allowed.by}, {when(one.allowed.at)}.</p> : <p>{owner ? `Read all of it, or have somebody read it who knows ${name} well. What stands here is kept as what a maker agreed to.` : 'An owner of the museum reads these words and allows them.'}</p>}
      <section className="stack tight side-value pagewords" lang={one.lang} aria-label="What a maker agrees to">
        <h3>{p.head}</h3>
        {p.above.map((x) => <p key={x}>{x}</p>)}
        <ul className="plain">{CONSENT_USES.map((u) => <li key={u}>☐ {w[u]}</li>)}</ul>
        {p.below.map((x) => <p key={x}>{x}</p>)}
        <p><b>{w.agree}</b></p>
      </section>
      <h3>Everything else the page says</h3>
      <ul className="pagewords" lang={one.lang}>{(Object.keys(TELL.en) as (keyof TellWords)[]).filter((k) => !first.has(k)).map((k) => <li key={k}>{w[k].replace(/\{\w+\}/g, '…')}</li>)}</ul>
      <div role="alert" className="bad bold">{wrong}</div>
      {shut ? <Sure title={`Shut the page in ${name}?`} yes="Shut it" danger onClose={() => setShut(false)} onYes={() => put(false)}><p>No new link can be made for it, and open links take no recording. What was told can still be taken back there.</p></Sure> : null}
    </Dialog>
  )
}
