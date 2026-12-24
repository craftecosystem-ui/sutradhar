'use client'
import { useState } from 'react'
import type { AgentScope, Connection } from '../../shared/types'
import { Sure } from '../controls/Dialog'
import { TextField } from '../controls/Field'
import { Loaded, NotYet } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path } from '../lib/api'
import { refresh, useGet } from '../lib/useGet'
import { dayOf, when } from '../lib/when'
import { Title } from '../shell/Title'

const MAY: Record<AgentScope, string> = { read: 'reads the museum', propose: 'proposes changes', draft: 'writes into your draft without asking' }
const HOW = [
  { name: 'Claude', steps: ['In Claude, open Settings, then Connectors', 'Choose “Add custom connector” and paste the address', 'Sign in with Google, as you do here'], note: 'The work counts against your own Claude plan. In a team, an owner of the team adds it first.' },
  { name: 'ChatGPT', steps: ['In ChatGPT, add a custom MCP server', 'Paste the address', 'Sign in with Google, as you do here'], note: 'Whether ChatGPT may also change things depends on your plan. If it may only read, its proposals come as text.' },
]
export function Connections() {
  const toast = useToast()
  const got = useGet<{ items: Connection[]; address?: string }>('/connections')
  // of Sutradhar itself: a museum's site forwards the pages, not the agents
  const address = got.data?.address ?? ''
  const [ask, setAsk] = useState<Connection | null>(null)
  return (
    <>
      <Title>Connect your agent</Title>
      {got.data && !address ? <p role="alert" className="panel">The server does not know its own address yet (SUTRADHAR_ADDRESS). Until it does, no agent can be connected.</p> : null}
      <div className="cards">
        {HOW.map((h) => (
          <section key={h.name} className="stack" aria-labelledby={'c-' + h.name}>
            <h2 id={'c-' + h.name}>{h.name}</h2>
            <ol>
              {h.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="line end">
              <TextField className="grow" label={'Address for ' + h.name} readOnly value={address} />
              <button type="button" className="btn" disabled={!address} aria-label={'Copy the address for ' + h.name} onClick={() => void navigator.clipboard.writeText(address).then(() => toast('The address is copied.'), () => toast('The browser did not allow it. Mark the address and copy it.'))}>
                Copy
              </button>
            </div>
            <p className="mute">{h.note}</p>
          </section>
        ))}
      </div>
      <section aria-labelledby="on" className="stack">
        <h2 id="on">Connected to you</h2>
        <Loaded got={got}>
          {({ items }) => {
            const live = items.filter((c) => !c.revoked)
            return live.length ? (
              <div className="rows">
                {live.map((c) => (
                  <div key={c.id} className="line" style={{ padding: '12px 0' }}>
                    <span className="grow">
                      <span className="bold">{c.client}</span>
                      <br />
                      <span className="mute small">
                        {c.scopes.map((s) => MAY[s]).join(', ')}. Since {dayOf(c.since)}. {c.lastUsed ? 'Last used ' + when(c.lastUsed) : 'Never used'}.
                      </span>
                    </span>
                    <button type="button" className="btn" aria-label={'Disconnect ' + c.client} onClick={() => setAsk(c)}>
                      Disconnect
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No agent is connected. It appears here as soon as it has signed in.</p>
            )
          }}
        </Loaded>
      </section>
      <div className="cards">
        <section aria-labelledby="may" className="stack">
          <h2 id="may">What agents may do for you</h2>
          <p>You choose it when the agent signs in: read the museum, propose changes, or write into your draft without asking. To change it, disconnect the agent and connect it again.</p>
          <p>
            <b>Always left to a person:</b> publishing, deleting for good, money, and who has access.
          </p>
        </section>
        <section aria-labelledby="in" className="stack">
          <h2 id="in">Agents inside Sutradhar</h2>
          <p>So that people can ask an agent on any page here, the museum needs its own key from Anthropic or OpenAI. The work is then paid by use, not by your plan.</p>
          <div>
            <NotYet why="The server cannot keep a museum’s key yet.">Add the key</NotYet>
          </div>
          <p className="mute small">This does not work yet. Until then agents come in through the address above.</p>
        </section>
      </div>
      {ask ? (
        <Sure title={`Disconnect ${ask.client}?`} yes="Disconnect" danger onClose={() => setAsk(null)} onYes={async () => { await api(path(['connections', ask.id]), { method: 'DELETE' }); refresh('/connections'); toast(`${ask.client} is disconnected.`) }}>
          <p>It can do nothing here from now on. What it proposed stays.</p>
        </Sure>
      ) : null}
    </>
  )
}
