'use client'
import { Icon } from '../controls/icons'
import { useState } from 'react'
import type { AgentScope, Connection } from '../../shared/types'
import { Sure } from '../controls/Dialog'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path } from '../lib/api'
import { refresh, useGet } from '../lib/useGet'
import { dayOf, when } from '../lib/when'
import { useMuseumId } from '../lib/museum'
import { Held, StopAll } from '../shell/Stop'
import { useMe } from '../lib/me'
import { Title } from '../shell/Title'
import { HelpersPart } from './HelpersPart'
import { keptTo } from './LimitsPart'
import { Services } from './Services'

const MAY: Record<AgentScope, string> = { read: 'reads the museum', propose: 'proposes changes', draft: 'writes into your draft without asking' }
interface How { name: string; steps: string[]; note: string; open?: (address: string) => string }
const HOW: How[] = [
  {
    name: 'Claude',
    steps: [
      'Press “Open Claude”. It shows the form for a new connector with the address filled in. Or copy the address, open Customize, then Connectors in Claude, and add a custom connector',
      'See that the address is the one below, and confirm',
      'Press “Connect” beside Sutradhar, and sign in with Google as you do here',
      'Choose what it may do, and press “Connect”',
      'Begin a new conversation and ask: “Which museums can you see in Sutradhar?”',
    ],
    note: 'The work counts against your own Claude plan. In a team, an owner of the team adds it first.',
    open: (address) => 'https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Sutradhar&connectorUrl=' + encodeURIComponent(address),
  },
  {
    name: 'ChatGPT',
    steps: [
      'Open chatgpt.com/plugins, press the plus, and choose “Add custom MCP server”',
      'Name it Sutradhar and paste the address',
      'Choose OAuth for signing in, read the warning, and press “Create as a plugin”',
      'Sign in with Google as you do here, choose what it may do, and press “Connect”',
      'Install it, begin a new conversation, type @, choose Sutradhar, and ask: “Which museums can you see?”',
    ],
    note: 'Whether you can add one, and whether it may also change things, depends on your plan and your team’s settings.',
    open: () => 'https://chatgpt.com/plugins',
  },
]
export function Connections() {
  const me = useMe()
  const museum = useMuseumId()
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
                <Icon name="copy" size={18} />
                Copy
              </button>
            </div>
            {h.open && address ? (
              <p>
                <a className="btn" href={h.open(address)} target="_blank" rel="noreferrer">
                  Open {h.name}
                  <Icon name="out" size={18} />
                </a>
              </p>
            ) : null}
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
                  <div key={c.id} className="line setat">
                    <span className="grow">
                      <span className="bold">{c.client}</span>
                      <br />
                      <span className="mute small">
                        {[...c.scopes.map((s) => MAY[s]), keptTo(c.limits, (m) => m)].filter(Boolean).join(', ')}. Since {dayOf(c.since)}. {c.lastUsed ? 'Last used ' + when(c.lastUsed) : 'Never used'}.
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
        <HelpersPart museum={museum} address={address} />
      </div>
      <Services museum={museum} />
      <Services museum={null} />
      <Held museum={null} />
      {me.everywhere.includes('people') ? <div><StopAll museum={null} /></div> : null}
      {ask ? (
        <Sure title={`Disconnect ${ask.client}?`} yes="Disconnect" danger onClose={() => setAsk(null)} onYes={async () => { await api(path(['connections', ask.id]), { method: 'DELETE' }); refresh('/connections'); toast(`${ask.client} is disconnected.`) }}>
          <p>It can do nothing here from now on. What it proposed stays.</p>
        </Sure>
      ) : null}
    </>
  )
}
