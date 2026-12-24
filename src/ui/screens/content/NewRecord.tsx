'use client'
/** A new record: its title, its short name, and whatever else the museum refuses to be without. */
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { ContentType, Manifest } from '../../../shared/manifest'
import type { Json } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { TextField } from '../../controls/Field'
import { FieldControl } from '../../fields/FieldControl'
import { api, ApiError, path, words } from '../../lib/api'
import { recordHref } from '../../lib/museum'
import { refresh } from '../../lib/useGet'
import { applies, at, isEmpty, withAt } from '../../lib/value'

export const slug = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
export function NewRecord({ museum, manifest, type, exhibition, onClose }: { museum: string; manifest: Manifest; type: ContentType; exhibition?: string; onClose: () => void }) {
  const router = useRouter()
  const titlePath = type.titlePath ?? 'title'
  const [item, setItem] = useState<Record<string, unknown>>(() => ({ ...type.blank }))
  const [own, setOwn] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ field?: string; text: string } | null>(null)
  const title = String(at(item, titlePath) ?? '')
  const id = own ?? slug(title)
  const must = type.fields.filter((f) => f.required && f.path !== titlePath && f.path !== 'id' && !f.path.includes('[]') && !f.path.includes('*') && !f.readOnly && applies(f, item))
  const make = async () => {
    if (!title.trim()) return setWrong({ field: titlePath, text: 'Give it a title.' })
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(id)) return setWrong({ field: 'id', text: 'Letters without accents, numbers, “-”, “_” and “.”.' })
    const missing = must.find((f) => isEmpty(at(item, f.path)))
    if (missing) return setWrong({ field: missing.path, text: 'The museum needs this.' })
    setBusy(true)
    setWrong(null)
    try {
      await api(path(['museums', museum, 'changes']), { method: 'POST', body: { edits: [{ type: type.id, id, op: 'create', path: '', value: withAt(item, titlePath, title.trim()) as Json, base: 'new', ...(exhibition ? { exhibition } : {}) }] } })
      refresh(path(['museums', museum]))
      router.push(recordHref(museum, type.id, id, exhibition))
    } catch (e) {
      setWrong(e instanceof ApiError && e.status === 409 ? { field: 'id', text: 'There is already one with this short name.' } : { field: e instanceof ApiError ? (e.field ?? undefined) : undefined, text: words(e) })
      setBusy(false)
    }
  }
  const known = wrong?.field === 'id' || wrong?.field === titlePath || must.some((f) => f.path === wrong?.field)
  return (
    <Dialog title={'New: ' + type.name} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void make()}>{busy ? 'One moment' : 'Make it as a draft'}</button>}>
      <TextField label={type.fields.find((f) => f.path === titlePath)?.label ?? 'Title'} must data-first value={title} wrong={wrong?.field === titlePath ? wrong.text : undefined} onText={(v) => setItem(withAt(item, titlePath, v))} />
      <TextField label="Short name" note="Used in addresses. It cannot be changed later." value={id} spellCheck={false} wrong={wrong?.field === 'id' ? wrong.text : undefined} onText={setOwn} />
      {must.map((f) => (
        <FieldControl key={f.path} field={f} museum={museum} manifest={manifest} record={item} exhibition={exhibition} value={at(item, f.path) as Json | undefined} wrong={wrong?.field === f.path ? wrong.text : undefined} onValue={(v) => setItem((x) => withAt(x, f.path, v))} />
      ))}
      <div role="alert" className="bad bold">
        {wrong && !known ? wrong.text : ''}
      </div>
    </Dialog>
  )
}
