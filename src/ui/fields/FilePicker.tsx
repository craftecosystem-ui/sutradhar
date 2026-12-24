'use client'
import { useState } from 'react'
import type { FileRow } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { TextField } from '../controls/Field'
import { may, useMe } from '../lib/me'
import { useLate } from '../lib/useGet'
import type { Kind } from './FileField'
import { FileGrid } from './FileGrid'
import { Uploads } from './Uploads'

export function FilePicker({ museum, kind, onPick, onClose }: { museum: string; kind?: Kind; onPick: (f: FileRow) => void; onClose: () => void }) {
  const me = useMe()
  const [q, setQ] = useState('')
  const late = useLate(q)
  return (
    <Dialog title="Choose a file" wide onClose={onClose}>
      <div className="line end">
        <TextField className="grow" label="Find a file" type="search" data-first value={q} onText={setQ} placeholder="Name" />
        {may(me, museum, 'works') ? <Uploads museum={museum} onDone={onPick} /> : null}
      </div>
      <FileGrid museum={museum} query={{ q: late, kind }} onPick={onPick} />
    </Dialog>
  )
}
