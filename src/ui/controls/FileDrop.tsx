'use client'
/** Files from the computer: by a button, or dropped anywhere on the place. What does not fit is given back by name, never silently lost. */
import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type ReactNode } from 'react'
import { Button } from './Button'
import { Icon, type IconName } from './icons'

/** Fits "image/*", "text/csv" and ".glb", as the browser's own list does. */
export const fitsAccept = (f: { name: string; type: string }, accept?: string) =>
  !accept || accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).some((x) => (x.startsWith('.') ? f.name.toLowerCase().endsWith(x) : x.endsWith('/*') ? f.type.startsWith(x.slice(0, -1)) : f.type === x))

interface Takes {
  accept?: string
  many?: boolean
  onFiles: (files: File[]) => void
  disabled?: boolean
}
/** Only the button. */
export function FileButton({ accept, many, onFiles, disabled, children, icon = 'bring', main, small, busy }: Takes & { children: ReactNode; icon?: IconName; main?: boolean; small?: boolean; busy?: boolean }) {
  const at = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={at} type="file" hidden accept={accept} multiple={many} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) onFiles(l) }} />
      <Button {...{ icon, main, small, busy, disabled }} onClick={() => at.current?.click()}>{children}</Button>
    </>
  )
}
export function FileDrop({ label, hint, button = many => (many ? 'Choose files' : 'Choose a file'), accept, many, onFiles, disabled, children }: Takes & { label: string; /** "Pictures up to 20 MB". */ hint?: ReactNode; button?: (many: boolean) => string; /** Shown inside: what is on its way. */ children?: ReactNode }) {
  const id = useId(), depth = useRef(0)
  const [over, setOver] = useState(false)
  const [not, setNot] = useState<string[]>([])
  const take = (all: File[]) => {
    const good = all.filter((f) => fitsAccept(f, accept)), some = many ? good : good.slice(0, 1)
    setNot(all.filter((f) => !some.includes(f)).map((f) => f.name))
    if (some.length) onFiles(some)
  }
  const move = (by: number) => (e: DragEvent) => {
    if (disabled || !e.dataTransfer.types.includes('Files')) return
    e.preventDefault()
    depth.current = Math.max(0, depth.current + by)
    setOver(depth.current > 0)
  }
  return (
    <div className="filedrop" role="group" aria-labelledby={id} data-over={over || undefined} data-off={disabled || undefined} onDragEnter={move(1)} onDragLeave={move(-1)} onDragOver={(e) => !disabled && e.dataTransfer.types.includes('Files') && e.preventDefault()} onDrop={(e) => {
      if (disabled) return
      e.preventDefault()
      depth.current = 0
      setOver(false)
      take([...e.dataTransfer.files])
    }} onPaste={(e: ClipboardEvent) => { const l = [...e.clipboardData.files]; if (l.length && !disabled) { e.preventDefault(); take(l) } }}>
      <Icon name="bring" size={24} />
      <div id={id} className="bold">{over ? 'Let go to add' : label}</div>
      {hint ? <div className="mute small">{hint}</div> : null}
      <FileButton {...{ accept, many, disabled }} icon="file" onFiles={take}>{button(!!many)}</FileButton>
      <div role="alert" className={not.length ? 'wrong' : 'hide'}>
        {not.length ? <><Icon name="warn" size={16} /><span>{many ? 'Not taken, they are of another kind: ' : 'Not taken: '}{not.slice(0, 3).join(', ')}{not.length > 3 ? ` and ${not.length - 3} more` : ''}</span></> : null}
      </div>
      {children}
    </div>
  )
}
/** How far something is. Without `part` it only says that it goes on. */
export function Progress({ label, part, says, bare }: { label: string; /** 0 to 1. */ part?: number; says?: ReactNode; bare?: boolean }) {
  const id = useId(), at = part === undefined ? undefined : Math.round(Math.min(1, Math.max(0, part)) * 100)
  return (
    <div className="progress">
      <div className={bare ? 'hide' : 'line'}>
        <span id={id} className="grow cut small">{label}</span>
        <span className="mute small num">{says ?? (at === undefined ? null : `${at} %`)}</span>
      </div>
      <div className="meter" role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={100} aria-valuenow={at} data-goes={at === undefined || undefined}>
        <i style={at === undefined ? undefined : { width: `${at}%` }} />
      </div>
    </div>
  )
}
