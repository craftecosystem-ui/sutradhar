import 'server-only'

export type Param = string | number | boolean | null
export type Row = Record<string, unknown>

/** Whole numbers and numerics come back as numbers, times as ISO strings, jsonb parsed: the same from both drivers. */
export interface Q {
  query<T = Row>(sql: string, params?: Param[]): Promise<T[]>
  one<T = Row>(sql: string, params?: Param[]): Promise<T | undefined>
  /** Rows touched. */
  run(sql: string, params?: Param[]): Promise<number>
}
export interface Db extends Q {
  /** `local`: PGlite, on this computer or in a test. `server`: the shared database. */
  readonly kind: 'local' | 'server'
  /** Several statements at once, without parameters (migrations). */
  exec(sql: string): Promise<void>
  tx<T>(fn: (q: Tx) => Promise<T>): Promise<T>
  close(): Promise<void>
}
/** Inside a transaction. A function that locks or writes in several steps asks for this, so it cannot be called without one. */
export interface Tx extends Q { readonly inTx: true; exec(sql: string): Promise<void> }

export const nowIso = () => new Date().toISOString()
/** jsonb takes text; `undefined` is null. */
export const json = (v: unknown): string | null => (v === undefined ? null : JSON.stringify(v))
/** Strictly after `prev`, so two saves in one millisecond still differ. */
export const stampAfter = (prev?: string | null): string => new Date(Math.max(Date.now(), prev ? Date.parse(prev) + 1 : 0)).toISOString()
