import 'server-only'
import type { Access, AgentScope, ConnectionLimits, Right } from '@/shared/types'
import type { Rights } from '../auth/access'
import type { SignedIn } from '../auth/session'
import type { Db } from '../db'
import type { MuseumInfo } from '../museum/registry'

/** Who is asking: a person, or an agent for one. An agent never has more than its person. */
export interface Who {
  person: SignedIn
  rights: Rights
  /** `key`: the same program of the same person, also after its token was renewed. */
  agent: { id: string; key: string; name: string; scopes: AgentScope[]; limits: ConnectionLimits } | null
}
export interface Call {
  db: Db
  req: Request
  url: URL
  /** From the pattern: `:m` → params.m */
  params: Record<string, string>
  headers: Headers
  status: number
  /** null only on a route that is open to all. */
  who: Who
  /** Set on routes under /museums/:m. */
  museum: MuseumInfo
  access: Access
  /** `anyType`: only for what an open route takes from a page that is going away, where the browser names the type. */
  json(maxBytes?: number, anyType?: boolean): Promise<Record<string, unknown>>
  /** 403 unless they may, in this museum. */
  need(right: Right): void
  /** 401 `sign_in_again` unless they signed in lately: for a route where only some of what is asked needs it. */
  fresh(): void
}

/**
 * What an agent's token may do with a route. `read`: with any token. `propose` and `draft`: only with that scope (draft
 * includes propose). `never`: publishing, deleting for good, money, access. Every route must say.
 */
export type ForAgents = 'read' | 'propose' | 'draft' | 'never'
export interface Route {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** "/museums/:m/records/:type/:id" */
  path: string
  /** `open`: no sign-in. `signed-in`: anybody with an account. A right: in the museum of the address. `everywhere`: that right in every museum. */
  for: 'open' | 'signed-in' | Right | { everywhere: Right }
  agents: ForAgents
  /** Only after a sign-in not older than `config.freshHours`: what gives others power, reaches visitors, costs money or cannot be undone (docs/PLAN.md). */
  fresh?: true
  /** Shows how things stand now, to be worked on: words that a maker took back are not hidden from people here as long as visitors still read them. */
  now?: true
  /** Answers from the configuration alone, without the database, in place of `run`. */
  bare?(req: Request): unknown
  /** Which rows it writes; null for one that only reads. The isolation test walks over every route that names something. */
  writes: string | null
  /** Passes the lock of a museum that can only be looked at. Only for taking off what makers took back. */
  locked?: true
  /** Leads to a file in the museum's store, though no row is written yet. */
  files?: true
  run(c: Call): Promise<unknown>
}
