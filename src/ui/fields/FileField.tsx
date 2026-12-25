'use client'
/** A file of the museum: chosen from the list, sent up from this computer, or, for who needs it, written as an address. */
import { useState, type ReactNode } from 'react'
import type { FileRow } from '../../shared/types'
import { Field, type FieldText } from '../controls/Field'
import { Icon } from '../controls/icons'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { FilePicker } from './FilePicker'

export type Kind = 'image' | 'model' | 'video' | 'audio'
const WHAT: Record<Kind, string> = { image: 'picture', model: 'model', video: 'film', audio: 'sound' }
const nameOf = (v: string) => { try { return decodeURIComponent(v.split(/[?#]/)[0].split('/').filter(Boolean).at(-1) ?? v) } catch { return v } }
export function FileField({ museum, kind, value, onPick, readOnly, below, address, ...text }: FieldText & { museum: string; kind?: Kind; value: string; onPick: (url: string, f: FileRow | null) => void; readOnly?: boolean; below?: ReactNode; /** The museum's own address, for files written as "/pieces/…". */ address?: string | null }) {
  const [open, setOpen] = useState(false)
  const [byHand, setByHand] = useState(false)
  const pic = kind === 'image' ? cssUrl(value, address ?? undefined) : undefined
  const link = value ? safeUrl(value, 'link', address ?? undefined) : undefined
  const what = kind ? WHAT[kind] : 'file'
  const label = typeof text.label === 'string' ? text.label : what
  return (
    <Field {...text}>
      {(t) => (
        <>
          <div className="filebox">
            {pic ? <span className="pic" aria-hidden="true" style={{ backgroundImage: pic }} /> : <span className="none"><Icon name="file" /></span>}
            <span className="grow">
              <span className="t">{value ? nameOf(value) : `No ${what} yet`}</span>
            </span>
            <span className="fileacts">
              {link ? <a className="ib" href={link} target="_blank" rel="noreferrer" aria-label={`Open the ${what} of ${label}`}><Icon name="out" size={18} /></a> : null}
              {readOnly ? null : (
                <button {...(byHand ? {} : { id: t.id, 'aria-describedby': t['aria-describedby'] })} type="button" className="btn small" aria-label={`${label}: choose ${value ? 'another' : 'a'} ${what}`} onClick={() => setOpen(true)}>
                  {value ? 'Another' : 'Choose'}
                </button>
              )}
              <button {...(readOnly && !byHand ? { id: t.id } : {})} type="button" className="ib" aria-expanded={byHand} aria-label={`The address of ${label}`} onClick={() => setByHand(!byHand)}><Icon name="more" size={18} /></button>
            </span>
          </div>
          {byHand ? <input {...t} className="in code" type="text" value={value} readOnly={readOnly} spellCheck={false} placeholder="https://… or /…" onChange={(e) => onPick(e.target.value, null)} /> : null}
          {below}
          {open ? (
            <FilePicker
              museum={museum}
              kind={kind}
              onClose={() => setOpen(false)}
              onPick={(f) => {
                onPick(f.url, f)
                setOpen(false)
              }}
            />
          ) : null}
        </>
      )}
    </Field>
  )
}
