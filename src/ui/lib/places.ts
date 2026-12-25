/**
 * Six places and the settings, each with its pages as tabs. The addresses are those of pages.ts: no old address goes away.
 * What was one of sixteen entries in a list stands here: The museum → Museum; Make it better → Review, and Agents by itself;
 * Publishing → Publish; Visitors stays; Manage → Settings.
 */
import type { Manifest } from '../../shared/manifest'
import type { Right } from '../../shared/types'
import type { IconName } from '../controls/icons'
import { SCREENS, type Screen } from './pages'
import { empty } from './settings'

export interface Place {
  id: string
  name: string
  icon: IconName
  /** Pages in the order of the tabs, with the short name a tab has. */
  pages: { slug: string; tab: string }[]
}
export const PLACES: Place[] = [
  { id: 'today', name: 'Today', icon: 'today', pages: [{ slug: 'today', tab: 'Today' }] },
  { id: 'museum', name: 'Museum', icon: 'museum', pages: [{ slug: 'content', tab: 'Content' }, { slug: 'plan', tab: 'Rooms' }, { slug: 'films', tab: 'Walks' }, { slug: 'files', tab: 'Files' }, { slug: 'look', tab: 'Look' }, { slug: 'behaviour', tab: 'Behaviour' }, { slug: 'languages', tab: 'Languages' }, { slug: 'everything', tab: 'Everything' }] },
  { id: 'review', name: 'Review', icon: 'review', pages: [{ slug: 'review', tab: 'Points' }, { slug: 'tasks', tab: 'Tasks' }, { slug: 'checks', tab: 'Checks' }, { slug: 'stories', tab: 'Stories' }] },
  { id: 'agents', name: 'Agents', icon: 'agents', pages: [{ slug: 'agents', tab: 'Agents' }] },
  { id: 'publish', name: 'Publish', icon: 'publish', pages: [{ slug: 'publishing', tab: 'Publish' }] },
  { id: 'visitors', name: 'Visitors', icon: 'visitors', pages: [{ slug: 'visitors', tab: 'Visitors' }] },
  { id: 'settings', name: 'Settings', icon: 'settings', pages: [{ slug: 'settings', tab: 'Settings' }, { slug: 'types', tab: 'Types' }, { slug: 'people', tab: 'People' }, { slug: 'connections', tab: 'Connections' }, { slug: 'system', tab: 'System' }] },
]
export const placeOf = (slug: string) => PLACES.find((p) => p.pages.some((x) => x.slug === slug))
const screen = (slug: string): Screen | undefined => SCREENS.find((s) => s.slug === slug)
/** The pages of a place this person has a use for in this museum; the one that is open always stays. */
export const pagesOf = (p: Place, m: Manifest | undefined, has: (r: Right) => boolean, open?: string) =>
  p.pages.filter((x) => { const s = screen(x.slug); return !!s && (!s.right || has(s.right)) && (x.slug === open || !empty(m, x.slug)) })
