/** The shared database, through `pg`. Works behind a transaction pooler: no named statements, no session locks. */
import 'server-only'
import pg from 'pg'
import { databaseTls } from './tls'
import type { Db, Param, Q, Row, Tx } from './types'

const iso = (v: string) => { const d = new Date(v.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')); return Number.isNaN(d.getTime()) ? v : d.toISOString() }
const types: pg.CustomTypesConfig = {
  getTypeParser: ((oid: number, format?: 'text' | 'binary') => {
    if (format !== 'binary') {
      if (oid === 20 || oid === 1700) return Number
      if (oid === 1184) return iso
      if (oid === 1114) return (v: string) => iso(`${v}Z`)
    }
    return pg.types.getTypeParser(oid, format as 'text')
  }) as pg.CustomTypesConfig['getTypeParser'],
}
/** The socket was already closed when it was lent. */
const STALE = /Connection terminated unexpectedly|ECONNRESET|Client has encountered a connection error/i
const BROKEN = /not queryable|EPIPE|ETIMEDOUT/i
const broken = (e: unknown) => { const x = e as { message?: string; code?: string }; return STALE.test(x?.message ?? '') || BROKEN.test(x?.message ?? '') || /^(08...|57P0[1-3])$/.test(x?.code ?? '') }

const wrap = (c: pg.Pool | pg.PoolClient): Q => {
  const ask = (sql: string, params?: Param[]) => (params?.length ? c.query(sql, params) : c.query(sql))
  return {
    query: async <T = Row>(sql: string, params?: Param[]) => (await ask(sql, params)).rows as T[],
    one: async <T = Row>(sql: string, params?: Param[]) => (await ask(sql, params)).rows[0] as T | undefined,
    run: async (sql, params) => (await ask(sql, params)).rowCount ?? 0,
  }
}

export function openServer(o: { url: string; ssl?: string; caCert?: string; max: number }): Db {
  const tls = databaseTls(o.url, { ssl: o.ssl, caCert: o.caCert })
  const pool = new pg.Pool({ connectionString: tls.connectionString, ssl: tls.ssl, max: o.max, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 10_000, types })
  pool.on('error', (e) => console.error('[db] idle connection:', e.message))
  /** A pool woken after a pause may lend a closed socket; nothing has run yet, so one more try is safe. */
  const begin = async () => {
    for (let n = 1; ; n++) {
      let c: pg.PoolClient | undefined
      try { c = await pool.connect(); await c.query('BEGIN'); return c } catch (e) { c?.release(true); if (n > 1 || !broken(e)) throw e }
    }
  }
  const q = wrap(pool)
  return {
    kind: 'server', ...q,
    exec: async (sql) => { await pool.query(sql) },
    async tx(fn) {
      const c = await begin()
      let drop: Error | undefined
      try {
        const t: Tx = { ...wrap(c), inTx: true, exec: async (sql) => { await c.query(sql) } }
        const out = await fn(t)
        await c.query('COMMIT')
        return out
      } catch (e) {
        if (broken(e)) drop = e as Error
        else await c.query('ROLLBACK').catch((r: unknown) => { drop = r as Error })
        throw e
      } finally { c.release(drop) }
    },
    close: () => pool.end(),
  }
}
