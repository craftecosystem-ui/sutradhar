'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { Wait } from '../controls/State'
import { useDoor } from '../lib/door'
import { useMe } from '../lib/me'
import { href } from '../lib/pages'
import { Museums } from './Museums'

/** The list of museums; opened through a museum's own site, that museum at once, for who may see it. */
export function Home() {
  const me = useMe()
  const door = useDoor()
  const router = useRouter()
  const all = useSearchParams().has('all')
  const go = !all && door.museum && door.museum in me.access ? href(door.museum, 'content') : null
  useEffect(() => {
    if (go) router.replace(go)
  }, [go, router])
  if (!all && (!door.known || go))
    return (
      <main id="page" className="page" tabIndex={-1}>
        <h1 className="hide">Sutradhar</h1>
        <Wait what="Opening the museum" />
      </main>
    )
  return <Museums />
}
