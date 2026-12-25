/** Remarks among people: whom one names, and the way to the place where a remark stands. */
import type { NamedItem } from '../../shared/types'
import { href } from './pages'

/** "@meera@example.org, look": the whole addresses that are written with an @ before them. */
export const namedIn = (text: string): string[] => [...new Set([...text.matchAll(/(?<![^\s(,;])@([^\s@,;()<>"]+@[^\s@,;()<>"]+\.[^\s@,;()<>"]+)/g)].map((x) => x[1].replace(/[.:!?'’]+$/, '').toLowerCase()))]
export const placeOf = (n: Pick<NamedItem, 'museum' | 'kind' | 'type' | 'id_of' | 'exhibition'>): string =>
  n.kind === 'record' && n.type
    ? `${href(n.museum, 'content')}?type=${encodeURIComponent(n.type)}&open=${encodeURIComponent(`${n.exhibition ?? ''}/${n.id_of}`)}`
    : n.kind === 'task' ? `${href(n.museum, 'tasks')}?id=${encodeURIComponent(n.id_of)}` : `${href(n.museum, 'review')}?point=${encodeURIComponent(n.id_of)}`
