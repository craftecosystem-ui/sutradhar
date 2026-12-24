'use client'
import Link from 'next/link'
import { NotRead } from '../controls/From'
import { Loaded } from '../controls/State'
import { useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { headings } from '../lib/settings'
import { SaveState, Title } from '../shell/Title'
import { One } from './Settings'

const RULES = [
  ['Who', 'every visitor, children, school groups, visitors with a headset, people who turned motion off'],
  ['When', 'enters a room, comes near a work, touches a work, has seen five works, stands still for 20 seconds, finishes a game, comes back another day, arrives at night'],
  ['What happens', 'say a line, light a lamp, open a door, play a sound, show a panel, start a film, give a stamp, offer the way'],
]
/** What a museum does by itself. Today only what its manifest names; rules of one's own are read by no museum. */
export function Behaviour() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return (
    <Loaded got={got} what="Reading the museum">
      {(m) => {
        const own = headings(m).filter((h) => h.settings.length && !/look|words at the door|^welcome$/i.test(h.name))
        return (
          <>
            <Title right={<><SaveState museum={museum} /><Link className="btn main" href={href(museum, 'publishing')}>Review and publish</Link></>}>Behaviour</Title>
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
            {!own.length ? <p>This museum reads nothing about its behaviour from here yet.</p> : null}
            <section className="unread stack tight" aria-labelledby="ru">
              <h2 id="ru">Rules of your own</h2>
              <NotRead />
              <p>“When a visitor enters a room, light a lamp”: such rules can be written here as soon as a museum can follow them. They will offer:</p>
              <dl>
                {RULES.map(([k, v]) => (
                  <div key={k}>
                    <dt className="bold">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="unread stack tight" aria-labelledby="ga">
              <h2 id="ga">Games</h2>
              <NotRead />
              <p>Which games can be played, how hard they are and what they give is fixed in each museum’s program.</p>
            </section>
          </>
        )
      }}
    </Loaded>
  )
}
