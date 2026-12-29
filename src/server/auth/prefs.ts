import 'server-only'
import type { Prefs } from '@/shared/types'
import type { Q } from '../db'

export const DEFAULTS: Prefs = { language: 'en', largerText: false, contrast: false, still: false, shortcuts: true, emails: { waiting: true, agent: false, visitor: true, trouble: true, published: false, named: false }, views: [], kinds: {}, lists: {} }
export async function prefsOf(q: Q, person: string): Promise<Prefs> {
  const p = (await q.one<{ json: Partial<Prefs> }>('SELECT json FROM sd_prefs WHERE person = $1', [person]))?.json ?? {}
  return { ...DEFAULTS, ...p, emails: { ...DEFAULTS.emails, ...p.emails } }
}
