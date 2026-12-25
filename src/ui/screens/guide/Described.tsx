'use client'
/** What a picture shows, for people who cannot see it: the way to have it described, and the picture beside words a machine wrote about it. */
import { useState } from 'react'
import { smallPictureOf, typeOf, type ContentType, type Manifest } from '../../../shared/manifest'
import type { Change, RecordAnswer } from '../../../shared/types'
import { path } from '../../lib/api'
import { pictureFor, untold } from '../../lib/describe'
import { safeUrl } from '../../lib/safeUrl'
import { useGet } from '../../lib/useGet'
import { Make, MakeButton } from './Make'

/** Beside a record in which a picture has no words yet. */
export function DescribePart({ museum, m, t, id, exhibition, item }: { museum: string; m: Manifest; t: ContentType; id: string; exhibition: string | null; item: unknown }) {
  const [make, setMake] = useState(false), n = untold(t, item).length
  if (!n) return null
  return (
    <div>
      <MakeButton quiet museum={museum} kind="describe" onClick={() => setMake(true)}>{n === 1 ? 'Have the picture described' : 'Have the pictures described'}</MakeButton>
      {make ? <Make museum={museum} m={m} kind="describe" records={[{ type: t.id, id, exhibition }]} onClose={() => setMake(false)} /> : null}
    </div>
  )
}
/** The picture that a description speaks of. Nobody can judge the words without it. */
export function Pictured({ museum, m, c }: { museum: string; m: Manifest | undefined; c: Pick<Change, 'made' | 'type' | 'item' | 'exhibition' | 'path'> }) {
  const on = c.made?.how === 'description', t = m && typeOf(m, c.type)
  const [broken, setBroken] = useState<string | null>(null)
  const got = useGet<RecordAnswer>(on && t ? path(['museums', museum, 'records', c.type, c.item], { exhibition: c.exhibition }) : null)
  if (!on || !t || !m) return null
  if (!got.data) return got.error ? <p className="bad bold">The picture cannot be read just now. Look at it before you take this.</p> : <span className="bone pictured" />
  const src = pictureFor(t, got.data.draft ?? got.data.published, c.path), whole = safeUrl(src, 'image', m.address), small = src ? safeUrl(smallPictureOf(m, src), 'image', m.address) : undefined
  if (!whole || broken === src) return <p className="bad bold">The picture cannot be shown just now. Look at it before you take this.</p>
  return <a className="pictured" href={whole} target="_blank" rel="noreferrer" aria-label="Open the picture that this describes, in a new tab"><img src={small} alt="" loading="lazy" decoding="async" onError={() => setBroken(src)} /></a>
}
