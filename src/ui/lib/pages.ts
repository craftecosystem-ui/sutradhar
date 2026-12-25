/** The screens of one museum, in the order of the design. `right`: who has no use for it does not see it. */
import type { Right } from '../../shared/types'
import { to } from './base'

export interface Screen {
  slug: string
  name: string
  right?: Right
  /** g, then this letter. */
  key?: string
}
export const NAV: { group: string; screens: Screen[] }[] = [
  {
    group: 'The museum',
    screens: [
      { slug: 'today', name: 'Today', key: 'd' },
      { slug: 'content', name: 'Content', key: 'c' },
      { slug: 'plan', name: 'Rooms and plan', key: 'r' },
      { slug: 'films', name: 'Walks and films' },
      { slug: 'files', name: 'Files', key: 'f' },
      { slug: 'behaviour', name: 'Behaviour' },
      { slug: 'look', name: 'Pages and look' },
      { slug: 'languages', name: 'Languages', key: 'l' },
      { slug: 'everything', name: 'Everything that can be changed', key: 'e' },
    ],
  },
  {
    group: 'Make it better',
    screens: [
      { slug: 'review', name: 'Walk and review', key: 'w' },
      { slug: 'agents', name: 'Agents', key: 'a' },
      { slug: 'stories', name: 'Stories from makers', right: 'works' },
      { slug: 'tasks', name: 'Tasks', key: 't' },
      { slug: 'checks', name: 'Checks' },
    ],
  },
  {
    group: 'Open it',
    screens: [
      { slug: 'publishing', name: 'Publishing', key: 'p' },
      { slug: 'visitors', name: 'Visitors', right: 'figures', key: 'v' },
    ],
  },
  {
    group: 'Manage',
    screens: [
      { slug: 'settings', name: 'Settings', key: 's' },
      { slug: 'types', name: 'Content types' },
      { slug: 'people', name: 'People and access', right: 'people' },
      { slug: 'connections', name: 'Connections' },
      { slug: 'system', name: 'System' },
    ],
  },
]
export const SCREENS = NAV.flatMap((g) => g.screens)
export const href = (museum: string, slug: string) => to(`/m/${encodeURIComponent(museum)}/${slug}`)
