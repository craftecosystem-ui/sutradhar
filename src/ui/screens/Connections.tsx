'use client'
import { Icon } from '../controls/icons'
import { useState } from 'react'
import type { AgentScope, Connection } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path } from '../lib/api'
import { refresh, useGet } from '../lib/useGet'
import { dayOf, when } from '../lib/when'
import { arrange, moment } from '../../shared/order'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual } from '../shell/Order'
import { useMuseumId } from '../lib/museum'
import { Held, StopAll } from '../shell/Stop'
import { useMe } from '../lib/me'
import { Title } from '../shell/Title'
import { Actions } from './agents/Actions'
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
      'See that the address is the one above, and confirm',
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
  const by = useList('connections', ''), { sort, down } = by.said
  const [how, setHow] = useState<How | null>(null)
  return (
    <>
      <Title right={HOW.map((h) => <button key={h.name} type="button" className="btn" disabled={!address} onClick={() => setHow(h)}><Icon name="plus" size={18} />Connect {h.name}</button>)}>Connections</Title>
      {got.data && !address ? <p role="alert" className="panel">The server does not know its own address yet (SUTRADHAR_ADDRESS). Until it does, no agent can be connected.</p> : null}
      <section aria-labelledby="on" className="stack">
        <h2 id="on">Connected to you</h2>
        <Loaded got={got}>
          {({ items }) => {
            const live = arrange(items.filter((c) => !c.revoked), { made: (c) => moment(c.since), used: (c) => moment(c.lastUsed), name: (c) => c.client }, sort, !!down)
            return live.length ? (
              <div className="rows">
                {live.length > 1 ? <div className="filters"><Order ways={[{ key: 'made', name: 'Connected', ...TIME }, { key: 'used', name: 'Last used', ...TIME }, { key: 'name', name: 'Name', ...NAME }]} begin="made.down" list={by} /><Usual list={by} /></div> : null}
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
              <p>No agent is connected to you. It appears here as soon as it has signed in.</p>
            )
          }}
        </Loaded>
      </section>
      <HelpersPart museum={museum} address={address} />
      <Services museum={museum} />
      <Services museum={null} />
      <Held museum={null} />
      {me.everywhere.includes('people') ? <div><StopAll museum={null} /></div> : null}
      {how ? (
        <Dialog title={`Connect ${how.name}`} wide onClose={() => setHow(null)} foot={how.open ? <a className="btn main" href={how.open(address)} target="_blank" rel="noreferrer">Open {how.name}<Icon name="out" size={18} /></a> : null}>
          <div className="line end">
            <TextField className="grow" label={'Address for ' + how.name} readOnly value={address} />
            <button type="button" className="btn" aria-label={'Copy the address for ' + how.name} onClick={() => void navigator.clipboard.writeText(address).then(() => toast('The address is copied.'), () => toast({ text: 'The browser did not allow it. Mark the address and copy it.', bad: true }))}>
              <Icon name="copy" size={18} />
              Copy
            </button>
          </div>
          <ol>{how.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          <p>When it signs in you choose what it may do: read the museum, propose changes, or write into your draft without asking. To change that later, disconnect it and connect it again.</p>
          <p><b>Always left to a person:</b> publishing, deleting for good, money, and who has access.</p>
          <Actions />
          <p className="mute">{how.note}</p>
        </Dialog>
      ) : null}
      {ask ? (
        <Sure title={`Disconnect ${ask.client}?`} yes="Disconnect" danger onClose={() => setAsk(null)} onYes={async () => { await api(path(['connections', ask.id]), { method: 'DELETE' }); refresh('/connections'); toast(`${ask.client} is disconnected.`) }}>
          <p>It can do nothing here from now on. What it proposed stays.</p>
        </Sure>
      ) : null}
    </>
  )
}
