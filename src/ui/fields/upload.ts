/** Sends a file up in the three steps of the API: ask where, put the bytes there, say it is done. */
import type { FileOptions, FileRow, UploadTicket } from '../../shared/types'
import { api, ApiError, path } from '../lib/api'
import { size } from '../lib/when'

export function fits(f: File, o: FileOptions): string | null {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
  if (!o.ready) return o.why ?? 'Files cannot be sent here yet.'
  if (!f.size) return `${f.name} is empty.`
  if (!o.extensions.map((x) => x.replace(/^\./, '').toLowerCase()).includes(ext)) return `${f.name}: this kind of file is not taken. Taken are ${o.extensions.join(', ')}.`
  if (f.size > o.maxBytes) return `${f.name} is ${size(f.size)}. The largest that is taken is ${size(o.maxBytes)}.`
  return null
}
export async function upload(museum: string, f: File, folder: string | undefined, onPart: (part: number) => void, signal: AbortSignal): Promise<FileRow> {
  const t = await api<UploadTicket>(path(['museums', museum, 'files']), { method: 'POST', body: { name: f.name, size: f.size, ...(folder ? { folder } : {}) }, signal })
  await new Promise<void>((ok, no) => {
    const x = new XMLHttpRequest() // fetch cannot say how far it is
    x.open(t.method, t.url)
    for (const [k, v] of Object.entries(t.headers)) x.setRequestHeader(k, v)
    x.upload.onprogress = (e) => e.lengthComputable && onPart(e.loaded / e.total)
    x.onload = () => (x.status < 300 ? ok() : no(new ApiError(x.status, 'upload', 'The store did not take the file. Try again.')))
    x.onerror = () => no(new ApiError(0, 'offline', 'The line dropped while the file was sent. Try again.'))
    x.onabort = () => no(new ApiError(0, 'stopped', 'Stopped.'))
    signal.addEventListener('abort', () => x.abort(), { once: true })
    x.send(f)
  })
  return api<FileRow>(path(['museums', museum, 'files', 'done']), { method: 'POST', body: { key: t.key, name: f.name }, signal })
}
