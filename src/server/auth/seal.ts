/** Secrets that must be read again (a key for agents, the word a call is signed with) lie in the database sealed, never as they are. */
import 'server-only'
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto'
import { config } from '../config'
import { HttpError } from '../errors'

export const canSeal = () => config.sealSecret.length >= 32
const lock = () => { if (!canSeal()) throw new HttpError(503, 'not_ready', 'This server cannot keep a key safe yet: SUTRADHAR_SEAL is not set.'); return createHash('sha256').update(config.sealSecret).digest() }
/** The museum's id is sealed in: a secret copied into another museum's row does not open. */
export function seal(museum: string, text: string): string {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', lock(), iv).setAAD(Buffer.from(museum)), body = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), body].map((b) => b.toString('base64url')).join('.')
}
export function unseal(museum: string, sealed: string): string {
  const [iv, tag, body] = sealed.split('.').map((s) => Buffer.from(s, 'base64url')), d = createDecipheriv('aes-256-gcm', lock(), iv, { authTagLength: 16 }).setAAD(Buffer.from(museum)).setAuthTag(tag)
  return Buffer.concat([d.update(body), d.final()]).toString('utf8')
}
/** Only while this program runs: a computer without the word has one process, and nothing of this kind has to outlive it. */
const passing = randomBytes(32)
/** Shows later that this server gave something out, for exactly these: 96 bits. */
export const markOf = (what: string, ...parts: string[]) => createHmac('sha256', canSeal() ? lock() : passing).update(JSON.stringify([what, ...parts])).digest('hex').slice(0, 24)
