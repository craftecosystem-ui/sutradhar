/** Passwords in the museums' own form (their src/server/auth.ts), so that one password works at every museum and here. */
import 'server-only'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const N = 16384, R = 8, P = 1, LENGTH = 64
const make = (password: string, salt: Buffer, length: number, o: { N: number; r: number; p: number }) => new Promise<Buffer>((ok, no) => scrypt(password, salt, length, o, (e, k) => (e ? no(e) : ok(k))))

/** scrypt$N$r$p$salt$hash */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  return ['scrypt', N, R, P, salt.toString('base64'), (await make(password, salt, LENGTH, { N, r: R, p: P })).toString('base64')].join('$')
}
const NONE = `scrypt$${N}$${R}$${P}$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(LENGTH).toString('base64')}`
/** With nothing to compare to, the same work is done and the answer is no. */
export async function fits(password: string, stored: string | null | undefined): Promise<boolean> {
  const m = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([^$]+)\$([^$]+)$/, x = m.exec(stored ?? ''), [, n, r, p, salt, hash] = x ?? m.exec(NONE)!
  const want = Buffer.from(hash, 'base64'), have = await make(password, Buffer.from(salt, 'base64'), want.length || LENGTH, { N: Number(n), r: Number(r), p: Number(p) })
  return !!x && have.length === want.length && timingSafeEqual(have, want)
}
