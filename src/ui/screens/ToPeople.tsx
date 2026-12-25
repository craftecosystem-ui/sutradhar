'use client'
/** Letters lead here; "People and access" stands inside a museum, so on to the one worked in last. */
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Wait } from '../controls/State'
import { useMe } from '../lib/me'
import { href } from '../lib/pages'
import { to } from '../lib/base'
import { lastMuseum } from '../shell/last'

export function ToPeople() {
  const me = useMe(), router = useRouter()
  useEffect(() => {
    const m = lastMuseum(Object.keys(me.access))
    router.replace(m ? href(m, 'people') : to('/'))
  }, [me, router])
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Wait />
    </main>
  )
}
