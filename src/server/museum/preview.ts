/** The signed word with which a museum shows its drafts in its own rooms (docs/MUSEUM-SIDE.md, "?preview"). It only looks, for an hour at most. */
import 'server-only'
import { createHmac } from 'node:crypto'
import type { PreviewToken } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { config } from '../config'
import { exhibitionOf, firstExhibition } from './stores'

const LASTS = 55 * 60_000 // the museum takes at most an hour ahead, by its own clock
async function make(c: Call): Promise<PreviewToken> {
  const b = await c.json(), secret = config.previewSecret
  // a museum made here has no rooms of its own to show them in
  if (secret.length < 32 || c.museum.from !== 'file') return { token: null, ends: null }
  const e = typeof b.exhibition === 'string' && b.exhibition ? (await exhibitionOf(c.db, c.museum.id, b.exhibition)).id : await firstExhibition(c.db, c.museum.id)
  if (!e) return { token: null, ends: null } // it has no exhibition yet, so no drafts either
  const exp = Math.floor((Date.now() + LASTS) / 1000)
  const payload = Buffer.from(JSON.stringify({ m: c.museum.id, e, exp })).toString('base64url')
  return { token: `v1.${payload}.${createHmac('sha256', secret).update(`sutradhar-preview.v1.${payload}`).digest('base64url')}`, ends: new Date(exp * 1000).toISOString() }
}
export const previewRoutes: Route[] = [{ method: 'POST', path: '/museums/:m/preview', for: 'read', agents: 'never', writes: null, run: make }]
