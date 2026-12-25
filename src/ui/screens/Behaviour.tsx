'use client'
import { Loaded } from '../controls/State'
import { useManifest, useMuseumId } from '../lib/museum'
import { behaves } from '../lib/settings'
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
            {!own.length ? <p>How this museum behaves is fixed in its own program.</p> : null}
          </>
        )
      }}
    </Loaded>
  )
}
