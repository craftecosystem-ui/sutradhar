/** Where something that was found is opened. */
import type { Hit } from '../../shared/types'
import { href } from './pages'

export function hitHref(h: Pick<Hit, 'kind' | 'museum' | 'type' | 'id' | 'field'>): string {
  const at = (slug: string, name: string) => `${href(h.museum, slug)}?${name}=${encodeURIComponent(h.id)}`
  switch (h.kind) {
    case 'museum':
      return href(h.id, 'content')
    case 'record':
      return href(h.museum, 'edit') + `/${encodeURIComponent(h.type ?? '')}/${encodeURIComponent(h.id)}` + (h.field ? `?field=${encodeURIComponent(h.field)}` : '')
    case 'room':
      return at('plan', 'room')
    case 'file':
      return at('files', 'id')
    case 'task':
      return at('tasks', 'id')
    case 'point':
      return at('review', 'point')
    case 'setting':
      return at('settings', 'id')
  }
}
