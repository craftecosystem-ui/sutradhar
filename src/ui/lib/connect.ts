import type { AgentScope } from '../../shared/types'

const LEVELS: { id: AgentScope; name: string; note: string }[] = [
  { id: 'read', name: 'Only read', note: 'Sees what you see and changes nothing.' },
  { id: 'propose', name: 'Read and propose changes', note: 'Each proposal waits until you take it or leave it.' },
  { id: 'draft', name: 'Read, and write into your draft without asking', note: 'You see it before you publish. Visitors see nothing of it until then.' },
]
/** How much an agent can be allowed: each step holds the ones before it, and never anything it did not ask for. */
export const levels = (asked: readonly AgentScope[]) =>
  LEVELS.map((l, i) => ({ ...l, scopes: LEVELS.slice(0, i + 1).map((x) => x.id).filter((s) => s === 'read' || asked.includes(s)) })).filter((l) => l.id === 'read' || asked.includes(l.id))
