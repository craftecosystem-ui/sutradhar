'use client'
/** Everything inside one museum: the places at the side, their pages above, the draft at the foot, the agent at the right. */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { Refused } from '../controls/State'
import { ApiError } from '../lib/api'
import { pageOf, to } from '../lib/base'
import { useMe } from '../lib/me'
import { MuseumProvider, useManifest, useMuseums } from '../lib/museum'
import { AgentPanel } from './AgentPanel'
import { useAgent } from './agent'
import { rememberMuseum } from './last'
import { SideProvider } from './side'
import { Pages, Rail } from './Rail'
import { Tray } from './Tray'

export function Frame({ museum, children }: { museum: string; children: ReactNode }) {
  const me = useMe()
  const at = pageOf(usePathname())
  const all = useMuseums()
  const m = useManifest(museum in me.access ? museum : null).data
  const [agent, setAgent] = useAgent()
  const known = museum in me.access
  // where the side panel of a page is put
  const [side, setSide] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (known) rememberMuseum(museum)
  }, [known, museum])
  if (!known)
    return (
      <main id="page" className="page" tabIndex={-1}>
        <Refused error={new ApiError(403, 'not_allowed', 'You have no access to a museum with this name. An owner can give it to you.')} />
        <div>
          <Link className="btn" href={to('/') + '?all=1'}>
            To the museums
          </Link>
        </div>
      </main>
    )
  const slug = at.split('/')[3] ?? 'content'
  const card = all.data?.items.find((x) => x.id === museum)
  const editor = slug === 'edit'
  return (
    <MuseumProvider id={museum}>
      <SideProvider value={side}>
        <div className={'bench' + (editor ? ' whole' : '')}>
          <Rail museum={museum} m={m} slug={editor ? 'content' : slug} card={card} />
          <div className="field-of-work">
            {editor ? children : (
              <>
                <Pages museum={museum} m={m} slug={slug} />
                <main id="page" className="page" tabIndex={-1}>
                  {children}
                </main>
              </>
            )}
            {slug === 'publishing' || slug === 'today' ? null : <Tray key={museum} museum={museum} m={m} proposals={card?.counts.proposals ?? 0} />}
          </div>
          <div ref={setSide} className="side-place" />
          {agent ? <AgentPanel key={museum} museum={museum} m={m} onClose={() => setAgent(false)} /> : null}
        </div>
      </SideProvider>
    </MuseumProvider>
  )
}
