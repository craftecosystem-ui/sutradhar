'use client'
/** The work a stop speaks of: chosen by its name and seen by its picture. The museum keeps a kind and an id; nobody has to know them. */
import { useState } from 'react'
import type { ContentType, Field, Manifest } from '../../../shared/manifest'
import type { Json, RecordAnswer, Records } from '../../../shared/types'
import { Combobox, type Entry } from '../../controls/Combobox'
import { api, path } from '../../lib/api'
import { cssUrl } from '../../lib/safeUrl'
import { useGet } from '../../lib/useGet'
import { at } from '../../lib/value'

export interface AboutFields { kind: Field; id: Field; /** What the museum calls a kind, and the type of its records. */ types: Map<string, ContentType> }
/** "item.kind" beside "item.id", where each kind is one of the museum's types; null: nothing of the sort, or a kind nobody knows. */
export function aboutOf(m: Manifest, deep: readonly Field[]): AboutFields | null {
  for (const kind of deep) {
    if (kind.control !== 'choice' || !kind.path.endsWith('.kind')) continue
    const id = deep.find((f) => f.path === kind.path.replace(/kind$/, 'id') && f.control === 'text')
    const types = new Map((kind.options ?? []).flatMap((o) => { const t = m.types.find((x) => x.many && x.name === o.label); return t ? [[String(o.value), t] as const] : [] }))
    if (id && types.size && types.size === kind.options?.length) return { kind, id, types }
  }
  return null
}
export function About({ museum, m, fields, record, readOnly, onChange }: { museum: string; m: Manifest; fields: AboutFields; record: Json; readOnly?: boolean; onChange: (sets: [string, Json | undefined][]) => void }) {
  const kind = at(record, fields.kind.path), id = at(record, fields.id.path)
  const t = typeof kind === 'string' ? fields.types.get(kind) : undefined
  const of = useGet<RecordAnswer>(t && typeof id === 'string' && id ? path(['museums', museum, 'records', t.id, id]) : null)
  const [load] = useState(() => async (q: string, signal: AbortSignal): Promise<Entry[]> => {
    const lists = await Promise.all([...fields.types].map(async ([k, x]) => (await api<Records>(path(['museums', museum, 'records'], { type: x.id, q, limit: 20 }), { signal })).items.map((r) => ({
      value: `${k}/${r.id}`, label: r.title || r.id, more: x.name, mark: <Picture m={m} url={r.picture} />,
    }))))
    return lists.flat()
  })
  const item = of.data && (of.data.draft ?? of.data.published), url = item && t?.picturePath ? at(item, t.picturePath) : null
  const parent = fields.kind.path.replace(/\.kind$/, '')
  return (
    <div className="aboutwork">
      {url ? <Picture m={m} url={url} large /> : null}
      <Combobox
        className="grow" label="What it is about" value={t && id ? `${String(kind)}/${String(id)}` : ''} said={of.data?.title || (id ? String(id) : undefined)} none="Nothing in particular" disabled={readOnly} load={load}
        wrong={of.error && id ? 'There is no such work any more. Choose another.' : undefined}
        onPick={(v) => { const cut = v.indexOf('/'); onChange(v ? [[fields.kind.path, v.slice(0, cut)], [fields.id.path, v.slice(cut + 1)]] : [[parent, undefined]]) }}
      />
    </div>
  )
}
function Picture({ m, url, large }: { m: Manifest; url: unknown; large?: boolean }) {
  return <span aria-hidden="true" className={large ? 'thumb large' : 'thumb'} style={{ backgroundImage: cssUrl(url, m.address) }} />
}
