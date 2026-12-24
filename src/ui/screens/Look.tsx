'use client'
import Link from 'next/link'
import { useState } from 'react'
import { typeOf, type Manifest } from '../../shared/manifest'
import { Segments } from '../controls/Field'
import { NotRead } from '../controls/From'
import { Loaded } from '../controls/State'
import { useRecord } from '../fields/useRecord'
import { contrast, isHex } from '../lib/colour'
import { useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { safeUrl } from '../lib/safeUrl'
import { holder } from '../lib/settings'
import { at } from '../lib/value'
import { SaveState, Title } from '../shell/Title'
import { One } from './Settings'

const WIDTH = { Computer: '100%', Tablet: '520px', Phone: '330px' }
const PARTS = ['Which parts a page has, and their order', 'Corners', 'Letters of titles', 'The pages About, Visit, Shop and Page not found']
export function Look() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return <Loaded got={got} what="Reading the museum">{(m) => <Inside key={museum} museum={museum} m={m} />}</Loaded>
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const list = m.settings.filter((s) => /look|words at the door|welcome/i.test(s.heading))
  const to = safeUrl(m.address ?? '', 'link')
  return (
    <>
      <Title right={<><SaveState museum={museum} />{to ? <a className="btn" href={to} target="_blank" rel="noreferrer">Open the museum</a> : null}<Link className="btn main" href={href(museum, 'publishing')}>Review and publish</Link></>}>Pages and look</Title>
      <div className="cols">
        <section aria-label="Look" className="stack" style={{ flex: '1 1 320px', maxWidth: 440, gap: 20 }}>
          {list.map((s) => (
            <One key={s.id} museum={museum} m={m} s={s} />
          ))}
          {!list.length ? <p>This museum reads no words and no colours of its pages from here.</p> : null}
          <ul className="unread" style={{ listStyle: 'none' }}>
            {PARTS.map((p) => (
              <li key={p} style={{ padding: '6px 0' }}>
                {p}
                <br />
                <NotRead />
              </li>
            ))}
          </ul>
        </section>
        <Preview museum={museum} m={m} />
      </div>
    </>
  )
}
function Preview({ museum, m }: { museum: string; m: Manifest }) {
  const words = typeOf(m, 'introduction')
  const accent = m.settings.find((s) => s.control === 'colour')
  const holds = accent && typeOf(m, accent.type)
  const id = accent && holds && holder(m, accent, holds)
  const [size, setSize] = useState<keyof typeof WIDTH>('Computer')
  if (!words) return null
  return (
    <section aria-label="How it looks" className="main stack">
      <Segments label="Preview" value={size} options={(Object.keys(WIDTH) as (keyof typeof WIDTH)[]).map((v) => ({ value: v, label: v }))} onPick={setSize} />
      {holds && id ? <WithAccent museum={museum} m={m} t={holds} id={id} path={accent.path} width={WIDTH[size]} /> : <Card museum={museum} m={m} colour={undefined} width={WIDTH[size]} />}
      <p className="mute small">A sketch of the words and the colour, not the museum’s own page. The museum cannot show drafts yet.</p>
    </section>
  )
}
function WithAccent({ path, width, ...p }: { museum: string; m: Manifest; t: NonNullable<ReturnType<typeof typeOf>>; id: string; path: string; width: string }) {
  const { item } = useRecord(p.museum, p.m, p.t, p.id)
  const c = at(item, path)
  return <Card museum={p.museum} m={p.m} colour={typeof c === 'string' && isHex(c) ? c : undefined} width={width} />
}
function Card({ museum, m, colour, width }: { museum: string; m: Manifest; colour: string | undefined; width: string }) {
  const t = typeOf(m, 'introduction') as NonNullable<ReturnType<typeof typeOf>>
  const { item } = useRecord(museum, m, t, t.id)
  const text = (k: string) => String(at(item, k) ?? '')
  const white = colour ? contrast(colour, '#ffffff') : 0
  const dark = colour ? contrast(colour, '#15171c') : 0
  const best = Math.max(white, dark)
  return (
    <>
      <div style={{ maxWidth: width, width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: 'clamp(20px, 6%, 56px)', background: '#fffdf9' }} className="stack">
        {text('kicker') ? <div className="small bold wrap">{text('kicker')}</div> : null}
        <div className="wrap" style={{ fontSize: 'clamp(1.75rem, 4vw, 3rem)', lineHeight: 1.1, fontWeight: 600 }}>{text('title') || m.name}</div>
        {text('subtitle') ? <div className="wrap" style={{ fontSize: '1.125rem' }}>{text('subtitle')}</div> : null}
        {text('intro') ? <div className="wrap" style={{ whiteSpace: 'pre-wrap' }}>{text('intro')}</div> : null}
        {colour ? <div aria-hidden="true"><span style={{ display: 'inline-block', padding: '12px 22px', borderRadius: 6, fontWeight: 600, background: colour, color: white >= dark ? '#ffffff' : '#15171c' }}>Enter</span></div> : null}
      </div>
      {colour ? (
        <div role="status" className={best >= 4.5 ? 'good' : 'bad bold'}>
          Words on the button: contrast {best.toFixed(1)}
          {best >= 4.5 ? ', easy to read' : ', too weak'}
        </div>
      ) : null}
    </>
  )
}
