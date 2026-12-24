/** PGlite: Postgres inside this process, for work on this computer and for tests. One connection, so transactions wait for each other. */
import 'server-only'
import type { PGlite, Transaction } from '@electric-sql/pglite'
import type { Db, Param, Q, Row, Tx } from './types'

const iso = (v: string) => new Date(v.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')).toISOString()
const parsers = { 20: Number, 1700: Number, 1184: iso, 1114: (v: string) => iso(`${v}Z`) }

const wrap = (c: PGlite | Transaction): Q => ({
  query: async <T = Row>(sql: string, params: Param[] = []) => (await c.query<T>(sql, params, { parsers })).rows,
  one: async <T = Row>(sql: string, params: Param[] = []) => (await c.query<T>(sql, params, { parsers })).rows[0],
  run: async (sql, params = []) => (await c.query(sql, params, { parsers })).affectedRows ?? 0,
})

/** `dir`: a folder, or nothing for one that lives in memory only. */
export async function openLocal(dir?: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite')
  const lite = await PGlite.create(dir ? { dataDir: dir } : {})
  return {
    kind: 'local', ...wrap(lite),
    exec: async (sql) => { await lite.exec(sql) },
    tx: <T>(fn: (q: Tx) => Promise<T>) => lite.transaction((t) => fn({ ...wrap(t), inTx: true, exec: async (sql) => { await t.exec(sql) } })) as Promise<T>,
    close: () => lite.close(),
  }
}
