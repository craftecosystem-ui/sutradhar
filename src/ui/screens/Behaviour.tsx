'use client'
import Link from 'next/link'
import { Icon } from '../controls/icons'
import { Loaded } from '../controls/State'
import { useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { behaves } from '../lib/settings'
import { madeHere } from '../lib/shape'
import { Title } from '../shell/Title'
import { One } from './Settings'

/** What a museum does by itself. Only what its manifest names. */
export function Behaviour() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the museum">
      {(m) => {
        const own = behaves(m)
        return (
          <>
            <Title>Behaviour</Title>
            <div className="cards">
              {own.map((h) => (
                <section key={h.name} className="stack" aria-labelledby={'b-' + h.name}>
                  <h2 id={'b-' + h.name}>{h.name}</h2>
                  {h.settings.map((s) => (
                    <One key={s.id} museum={museum} m={m} s={s} />
                  ))}
                </section>
              ))}
            </div>
            {!own.length ? <p>{madeHere(m) ? 'How this museum behaves is fixed in its own program.' : 'What can be changed of how this museum behaves stands with everything else: sky, sound, walking and more.'}</p> : null}
            {madeHere(m) ? null : <div><Link className={own.length ? 'btn' : 'btn main'} href={href(museum, 'everything')}>Everything that can be changed<Icon name="next" size={18} /></Link></div>}
          </>
        )
      }}
    </Loaded>
  )
}
