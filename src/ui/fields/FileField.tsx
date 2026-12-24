'use client'
/** An address in the museum's files: chosen from the list, sent up from this computer, or written by hand. */
import { useState, type ReactNode } from 'react'
import type { FileRow } from '../../shared/types'
import { Field, type FieldText } from '../controls/Field'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { FilePicker } from './FilePicker'

export type Kind = 'image' | 'model' | 'video' | 'audio'
export function FileField({ museum, kind, value, onPick, readOnly, below, address, ...text }: FieldText & { museum: string; kind?: Kind; value: string; onPick: (url: string, f: FileRow | null) => void; readOnly?: boolean; below?: ReactNode; /** The museum's own address, for files written as "/pieces/…". */ address?: string | null }) {
  const [open, setOpen] = useState(false)
  const pic = kind === 'image' ? cssUrl(value, address ?? undefined) : undefined
  const link = safeUrl(value, 'link', address ?? undefined)
  return (
    <Field {...text}>
      {(t) => (
        <>
          {pic ? <div className="pic" aria-hidden="true" style={{ aspectRatio: '16 / 9', maxWidth: 260, backgroundImage: pic }} /> : null}
          <input {...t} className="in" type="text" value={value} readOnly={readOnly} spellCheck={false} onChange={(e) => onPick(e.target.value, null)} />
          <div className="line">
            {readOnly ? null : (
              <button type="button" className="btn small" onClick={() => setOpen(true)}>
                Choose a file
              </button>
            )}
            {value && link ? (
              <a href={link} target="_blank" rel="noreferrer">
                Open it
              </a>
            ) : null}
          </div>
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
