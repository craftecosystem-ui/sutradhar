'use client'
/** What a value does, seen in the museum itself with the drafts in it. The museum opens only when it is asked for: it is heavy. */
import { useState } from 'react'
import type { Manifest } from '../../../shared/manifest'
import { readScope } from '../../../shared/reach'
import { Icon } from '../../controls/icons'
import { Wait } from '../../controls/State'
import { useDoor, useOrigin } from '../../lib/door'
import { usePreview } from '../../lib/preview'
import { museumUrl } from '../../lib/walk'

export function Effect({ museum, m, scope, name, newer }: { museum: string; m: Manifest; scope: string; name: string; /** There is a draft the picture may not have yet. */ newer: string }) {
  const [asked, setAsked] = useState<{ turn: number; of: string } | null>(null)
  if (!m.address || !m.rooms.length) return null
  if (!asked) return <div><button type="button" className="btn" onClick={() => setAsked({ turn: 1, of: newer })}><Icon name="eye" size={18} />See it in the museum</button></div>
  return (
    <div className="stack tight">
      <Frame museum={museum} m={m} scope={scope} name={name} turn={asked.turn} />
      <div className="line">
        <button type="button" className={'btn small' + (newer !== asked.of ? ' main' : '')} onClick={() => setAsked({ turn: asked.turn + 1, of: newer })}>Show my newest change</button>
        <button type="button" className="btn small quiet" onClick={() => setAsked(null)}>Close the museum</button>
      </div>
    </div>
  )
}
function Frame({ museum, m, scope, name, turn }: { museum: string; m: Manifest; scope: string; name: string; turn: number }) {
  const at = readScope(scope), exhibition = at?.exhibition ?? null
  const token = usePreview(museum, exhibition, turn), door = useDoor(), origin = useOrigin()
  if (token === undefined || !origin) return <Wait what="Opening the museum" />
  const url = token ? museumUrl(m, at?.room ? { opens: 'room', id: at.room, exhibition } : { opens: 'gallery', id: '', exhibition }, door.museum, origin, { preview: token }) : undefined
  if (!url) return <p className="s">This museum cannot show drafts in its rooms yet.</p>
  if (url === 'elsewhere') return <p className="s">Open this museum’s own Sutradhar to see it here: another museum’s site may not show it.</p>
  return <iframe key={turn} src={url} title={`${m.name}: ${name}`} className="effect" allow="fullscreen" />
}
