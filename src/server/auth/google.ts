/** "Sign in with Google": the id token from Google's button, checked with Google's public keys. */
import 'server-only'
import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose'
import { config } from '../config'
import { json, nowIso, type Q } from '../db'
import { bad, HttpError, notReady } from '../errors'
import { hashOf, isAddress, type GoogleClaims } from './session'

/** Seconds. Google gives an answer when somebody signs in, and it comes here at once. */
const AGE = 600
let keys: JWTVerifyGetKey | undefined
/** Tests sign with their own key. */
export const setKeys = (k: JWTVerifyGetKey | undefined) => { keys = k }

export async function checkGoogle(credential: unknown): Promise<GoogleClaims> {
  if (!config.googleClientId) return notReady('Signing in with Google is not set up here.')
  if (typeof credential !== 'string' || !credential || credential.length > 8192) return bad('Google’s answer is missing.', 'credential')
  keys ??= createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
  try {
    const { payload: p } = await jwtVerify(credential, keys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: config.googleClientId, algorithms: ['RS256'], clockTolerance: 60, maxTokenAge: AGE, requiredClaims: ['sub', 'exp', 'iat'],
    })
    const email = typeof p.email === 'string' ? p.email.trim().toLowerCase() : ''
    if (!isAddress(email)) return bad('Your Google account has no address that can be used here.')
    if (p.email_verified !== true && p.email_verified !== 'true') throw new HttpError(403, 'not_allowed', 'Google has not confirmed your address.')
    return { sub: String(p.sub), email, name: typeof p.name === 'string' ? p.name : undefined }
  } catch (e) {
    if (e instanceof errors.JOSEError) throw new HttpError(401, 'sign_in', e instanceof errors.JWTExpired ? 'That took too long. Please sign in again.' : 'Signing in with Google did not work. Please try again.')
    throw e
  }
}

/** One answer from Google opens one session, or an old one would count as a sign-in of today. Its signed part names it, however it is written. */
export async function onlyOnce(q: Q, credential: string): Promise<void> {
  await q.run("DELETE FROM sd_values WHERE museum = '*' AND scope = 'sign-ins' AND updated_at < now() - interval '1 hour'")
  const n = await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ('*', 'sign-ins', $1, $2, $3) ON CONFLICT DO NOTHING", [hashOf(credential.split('.').slice(0, 2).join('.')), json(true), nowIso()])
  if (!n) throw new HttpError(401, 'sign_in', 'This sign-in was used already. Please sign in again.')
}
