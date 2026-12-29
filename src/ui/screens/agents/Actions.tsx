'use client'
/** Every action an agent has here, by name, before or after it is connected. */
import type { AgentScope, ToolSaid } from '../../../shared/types'
import { Loaded } from '../../controls/State'
import { useGet } from '../../lib/useGet'

const HEAD: [AgentScope, string][] = [['read', 'When it may read'], ['propose', 'When it may also propose'], ['draft', 'When it may also write into your draft']]
const first = (s: string) => /^.*?[.:](?=\s|$)/s.exec(s)?.[0].replace(/:$/, '.') ?? s
export function Actions() {
  const got = useGet<{ items: ToolSaid[] }>('/agent-tools')
  return (
    <details>
      <summary>Everything an agent can do here{got.data ? `: ${got.data.items.length} actions` : ''}</summary>
      <Loaded got={got}>
        {({ items }) => (
          <div className="stack" style={{ paddingTop: 12 }}>
            {HEAD.map(([scope, head]) => (
              <section key={scope} className="stack tight" aria-label={head}>
                <h3>{head}</h3>
                <ul>{items.filter((x) => x.scope === scope).map((x) => <li key={x.name}><b>{x.title}</b>. <span className="s">{first(x.does)}</span></li>)}</ul>
              </section>
            ))}
          </div>
        )}
      </Loaded>
    </details>
  )
}
