'use client'
/** The browser's own modal dialog: what lies behind cannot be reached, Tab stays inside, focus goes back afterwards. Drawn = open. */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

export function Dialog({ title, children, foot, onClose, wide, fixed }: { title: string; children?: ReactNode; foot?: ReactNode; onClose: () => void; wide?: boolean; /** Busy: it cannot be closed now. */ fixed?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const live = useRef({ onClose, fixed })
  useEffect(() => {
    live.current = { onClose, fixed }
  })
  useEffect(() => {
    const d = ref.current
    if (!d) return
    const back = document.activeElement
    if (!d.open) d.showModal()
    d.querySelector<HTMLElement>('[data-first]')?.focus()
    const cancel = (e: Event) => {
      e.preventDefault()
      if (!live.current.fixed) live.current.onClose()
    }
    d.addEventListener('cancel', cancel)
    return () => {
      d.removeEventListener('cancel', cancel)
      d.close()
      if (back instanceof HTMLElement && back.isConnected) back.focus()
    }
  }, [])
  return (
    <dialog ref={ref} className={'dialog' + (wide ? ' wide' : '')} aria-labelledby={id}>
      <div className="head">
        <h2 id={id} className="grow">
          {title}
        </h2>
        <button type="button" className="btn small" disabled={fixed} onClick={onClose}>
          Close
        </button>
      </div>
      <div className="body">{children}</div>
      {foot ? <div className="foot">{foot}</div> : null}
    </dialog>
  )
}
/** Asks before something that cannot be taken back. */
export function Sure({ title, children, yes, danger, onYes, onClose }: { title: string; children?: ReactNode; yes: string; danger?: boolean; onYes: () => Promise<unknown> | void; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const go = async () => {
    setBusy(true)
    setWrong('')
    try {
      await onYes()
      onClose()
    } catch (e) {
      setWrong(e instanceof Error ? e.message : 'This did not work.')
      setBusy(false)
    }
  }
  return (
    <Dialog
      title={title}
      onClose={onClose}
      fixed={busy}
      foot={
        <>
          <button type="button" className="btn" data-first disabled={busy} onClick={onClose}>
            Keep as it is
          </button>
          <button type="button" className={'btn main' + (danger ? ' danger' : '')} disabled={busy} onClick={() => void go()}>
            {busy ? 'One moment' : yes}
          </button>
        </>
      }
    >
      {children}
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
