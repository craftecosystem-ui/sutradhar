/** PGlite: Postgres inside this process, for work on this computer and for tests. One connection, so transactions wait for each other. */
import 'server-only'
import { setFlagsFromString } from 'node:v8'
import type { PGlite, Transaction } from '@electric-sql/pglite'
import { isoTime, type Db, type Param, type Q, type Row, type Tx } from './types'

const parsers = { 20: Number, 1700: Number, 1184: isoTime, 1114: (v: string) => isoTime(`${v}Z`) }

const wrap = (c: PGlite | Transaction): Q => ({
  query: async <T = Row>(sql: string, params: Param[] = []) => (await c.query<T>(sql, params, { parsers })).rows,
  one: async <T = Row>(sql: string, params: Param[] = []) => (await c.query<T>(sql, params, { parsers })).rows[0],
  run: async (sql, params = []) => (await c.query(sql, params, { parsers })).affectedRows ?? 0,
})

/** `dir`: a folder, or nothing for one that lives in memory only. */
export async function openLocal(dir?: string): Promise<Db> {
  // Every Node 24 so far can end at once with "Check failed: jit_page.has_value()" while WebAssembly runs, as PGlite does: V8 frees
  // a piece of its compiled code twice (nodejs/node issues 66366 and 67556; repaired in Node 26, not in 24). It does not happen
  // when that code is kept until the program ends. Take this line out with Node 26.
  setFlagsFromString('--no-wasm-code-gc')
  const { PGlite } = await import('@electric-sql/pglite')
  const lite = await PGlite.create(dir ? { dataDir: dir } : {})
  return {
    kind: 'local', ...wrap(lite),
    exec: async (sql) => { await lite.exec(sql) },
    tx: <T>(fn: (q: Tx) => Promise<T>) => lite.transaction((t) => fn({ ...wrap(t), inTx: true, exec: async (sql) => { await t.exec(sql) } })) as Promise<T>,
    close: () => lite.close(),
  }
}
