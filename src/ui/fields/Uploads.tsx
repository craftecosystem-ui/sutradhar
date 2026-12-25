'use client'
import { useEffect, useRef, useState } from 'react'
import type { FileOptions, FileRow } from '../../shared/types'
import { path, words } from '../lib/api'
import { refresh, useGet } from '../lib/useGet'
import { fits, upload } from './upload'

interface One {
  key: number
  name: string
  part: number
  wrong?: string
  stop: () => void
}
let n = 0
export const useFileOptions = (museum: string) => useGet<FileOptions>(path(['museums', museum, 'files', 'options']))
/** A button that takes files from this computer, and a line for each on its way. */
export function Uploads({ museum, folder, onDone, main, one, accept, drop }: { museum: string; folder?: string; onDone?: (f: FileRow) => void; main?: boolean; /** One file only. */ one?: boolean; /** Files let go anywhere on this page are taken too. */ drop?: boolean; /** Only these endings. */ accept?: string[] }) {
  const options = useFileOptions(museum)
  const o = accept && options.data ? { ...options, data: { ...options.data, extensions: options.data.extensions.filter((x) => accept.includes(x)) } } : options
  const box = useRef<HTMLInputElement>(null)
  const live = useRef(new Set<AbortController>())
  const [all, setAll] = useState<One[]>([])
  useEffect(() => {
    const open = live.current
    return () => open.forEach((c) => c.abort())
  }, [])
  const why = o.error?.message ?? (o.data && !o.data.ready ? (o.data.why ?? 'Files cannot be sent here yet.') : null)
  const [over, setOver] = useState(false)
  const take = async (files: File[]) => {
    if (!o.data) return
    for (const f of files) {
      const key = ++n
      const c = new AbortController()
      const put = (p: Partial<One>) => setAll((a) => a.map((x) => (x.key === key ? { ...x, ...p } : x)))
      const wrong = fits(f, o.data)
      setAll((a) => [...a, { key, name: f.name, part: 0, wrong: wrong ?? undefined, stop: () => c.abort() }])
      if (wrong) continue
      live.current.add(c)
      try {
        const row = await upload(museum, f, folder, (part) => put({ part }), c.signal)
        setAll((a) => a.filter((x) => x.key !== key))
        refresh(path(['museums', museum, 'files']))
        onDone?.(row)
      } catch (e) {
        put({ wrong: words(e) })
      } finally {
        live.current.delete(c)
      }
    }
  }
  const taking = useRef(take)
  useEffect(() => { taking.current = take })
  useEffect(() => {
    if (!drop) return
    const has = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')
    const move = (e: DragEvent) => { if (has(e)) { e.preventDefault(); setOver(true) } }
    // out of the window: there is nothing it goes on to
    const leave = (e: DragEvent) => { if (!e.relatedTarget) setOver(false) }
    const fall = (e: DragEvent) => { if (has(e)) { e.preventDefault(); setOver(false); void taking.current([...(e.dataTransfer?.files ?? [])]) } }
    window.addEventListener('dragover', move)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', fall)
    return () => { window.removeEventListener('dragover', move); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', fall) }
  }, [drop])
  return (
    <div className="stack tight">
      {over ? <div className="dropover" aria-hidden="true"><span>Let go to put it into {folder ? `“${folder}”` : 'the library'}</span></div> : null}
      <input ref={box} type="file" multiple={!one} hidden accept={o.data?.extensions.map((x) => '.' + x.replace(/^\./, '')).join(',')} onChange={(e) => (void take([...(e.target.files ?? [])]), (e.target.value = ''))} />
      <button type="button" className={'btn' + (main ? ' main' : '')} disabled={!o.data?.ready} onClick={() => box.current?.click()}>
        Upload
      </button>
      {why ? <div className="mute small">{why}</div> : null}
      {all.map((x) => (
        <div key={x.key} className="line" role={x.wrong ? 'alert' : undefined}>
          <span className={'grow wrap' + (x.wrong ? ' bad' : '')}>{x.wrong ?? x.name}</span>
          {x.wrong ? null : <progress aria-label={x.name} max={1} value={x.part} />}
          <button type="button" className="word" onClick={() => (x.wrong ? setAll((a) => a.filter((y) => y.key !== x.key)) : x.stop())}>
            {x.wrong ? 'Close' : 'Stop'}
          </button>
        </div>
      ))}
    </div>
  )
}
