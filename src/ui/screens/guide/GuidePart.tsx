'use client'
/** The spoken guide of a record: what there is, in which languages, and a way to have more. */
import { useState } from 'react'
import type { ContentType, Manifest } from '../../../shared/manifest'
import type { Guide } from '../../../shared/types'
import { Sound } from '../../controls/Sound'
import { Refused, Wait } from '../../controls/State'
import { path } from '../../lib/api'
import { useGet } from '../../lib/useGet'
import { Make, MakeButton } from './Make'

/** Whether there is something of this kind that could be spoken: the server takes the first long text for visitors. */
export const spoken = (t: ContentType) => t.fields.some((f) => f.control === 'longtext' && !f.staffOnly && !/(^|\.)(alt|props)(\.|$)/.test(f.path))

export function GuidePart({ museum, m, type, id, exhibition, at }: { museum: string; m: Manifest; type: string; id: string; exhibition: string | null; /** Only what is told at this place: a room. */ at?: string }) {
  const got = useGet<{ items: Guide[] }>(path(['museums', museum, 'guide'], { type, id, exhibition, path: at }))
  const [make, setMake] = useState(false)
  const name = (l: string) => m.languages.find((x) => x.id === l)?.name ?? l
  return (
    <div className="stack tight">
      {got.error ? <Refused error={got.error} again={got.again} /> : !got.data ? <Wait what="Reading the guide" /> : got.data.items.map((g) => (
        <div key={g.file} className="stack tight spoken">
          <div className="line"><b className="grow">{name(g.lang)}</b>{g.old ? <span className="state changed">The text has changed since</span> : null}</div>
          <Sound src={g.url} label={`Spoken in ${name(g.lang)}`} />
          <p className="s">Spoken by a machine{g.made.voice ? `, ${g.made.voice}` : ''}. {g.read ? '' : 'It lies in the files; the museum has no place that plays it by itself.'}</p>
        </div>
      ))}
      {got.data && !got.data.items.length ? <p className="s">Nothing is spoken yet.</p> : null}
      <div><MakeButton museum={museum} kind="guide" onClick={() => setMake(true)}>Have it spoken</MakeButton></div>
      {make ? <Make museum={museum} m={m} kind="guide" records={[{ type, id, exhibition }]} at={at} onClose={() => setMake(false)} /> : null}
    </div>
  )
}
