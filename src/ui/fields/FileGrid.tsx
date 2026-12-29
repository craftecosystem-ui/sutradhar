'use client'
import type { ReactNode } from 'react'
import type { Files, FileRow } from '../../shared/types'
import { Empty, Refused, Wait } from '../controls/State'
import { path } from '../lib/api'
import { cssUrl } from '../lib/safeUrl'
import { usePages } from '../lib/usePages'
import { size } from '../lib/when'

export const kindOf = (f: Pick<FileRow, 'mime' | 'name'>) => (f.mime.startsWith('image/') ? 'Picture' : f.mime.startsWith('video/') ? 'Video' : f.mime.startsWith('audio/') ? 'Sound' : f.mime.startsWith('model/') || /\.(glb|gltf|ply|obj)$/i.test(f.name) ? '3D model' : 'File')
export type FileQuery = { sort?: string; down?: string; q?: string; kind?: string; folder?: string; /** Only files no record, draft, setting or walk names. */ unused?: string }

export function FileGrid({ museum, query, chosen, onPick, turn, begin }: { museum: string; query: FileQuery; chosen?: string; onPick: (f: FileRow) => void; turn?: unknown; /** What stands here while the museum has no file at all. */ begin?: ReactNode }) {
  const l = usePages<Files['items'][number]>(path(['museums', museum, 'files'], query), turn)
  if (!l.data) return l.error ? <Refused error={l.error} again={l.again} /> : <Wait what="Reading the files" />
  if (!l.data.length && begin && !query.q && !query.kind && !query.folder && !query.unused) return begin
  if (!l.data.length) return <Empty title={query.unused && !query.q && !query.kind && !query.folder ? 'There is no file that nobody uses' : query.q || query.kind || query.folder ? 'No file fits' : 'No files yet'}>{query.q ? <p>Try a shorter word.</p> : null}</Empty>
  return (
    <div className="stack">
      {query.unused ? <p className="mute">No record, draft, setting or walk names these files. The museum’s own program may still use one by its address, which cannot be seen from here: look before you put one in the bin.</p> : null}
      <div role="group" aria-label="Files" className="files">
        {l.data.map((f) => (
          <button key={f.id} type="button" className="file" aria-pressed={chosen === undefined ? undefined : f.id === chosen} onClick={() => onPick(f)}>
            <span aria-hidden="true" className="thumb" style={{ backgroundImage: f.mime.startsWith('image/') ? cssUrl(f.url) : undefined }}>
              {f.mime.startsWith('image/') ? null : kindOf(f)}
            </span>
            <span className="t">{f.name}</span>
            <span className="s">
              {kindOf(f)}, {size(f.size)}{f.made ? ', made by a machine' : ''}
            </span>
          </button>
        ))}
      </div>
      {l.error ? <Refused error={l.error} again={l.again} /> : null}
      <div className="line">
        <span role="status" className="mute">
          {l.total === undefined ? `${l.data.length} shown` : `${l.data.length} of ${l.total}`}
        </span>
        {l.next ? (
          <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
            {l.busy ? 'Loading' : 'Show more'}
          </button>
        ) : null}
      </div>
    </div>
  )
}
