/** "Sign in with Google": the id token from Google's button, checked with Google's public keys. */
import 'server-only'
import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose'
import { config } from '../config'
import { bad, HttpError, notReady } from '../errors'
import { isAddress, type GoogleClaims } from './session'

let keys: JWTVerifyGetKey | undefined
/** Tests sign with their own key. */
export const setKeys = (k: JWTVerifyGetKey | undefined) => { keys = k }

export async function checkGoogle(credential: unknown): Promise<GoogleClaims> {
  if (!config.googleClientId) return notReady('Signing in with Google is not set up here.')
  if (typeof credential !== 'string' || !credential || credential.length > 8192) return bad('Google’s answer is missing.', 'credential')
  keys ??= createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
  try {
    const { payload: p } = await jwtVerify(credential, keys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: config.googleClientId, algorithms: ['RS256'], clockTolerance: 60, requiredClaims: ['sub', 'exp', 'iat'],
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
