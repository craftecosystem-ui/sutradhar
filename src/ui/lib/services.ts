/** Keys of companies in plain words: what one is for, who pays for what I start, and what my own money allows. */
import type { Use } from '../../shared/types'
import { to } from './base'

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
/** Where a person keeps the keys that are theirs alone. */
export const MINE = '/me/services'
export const OWN_KEYS = to('/account') + '#own-keys'

const FOR: Record<Use, string> = {
  agent: 'the museum’s own agent', texts: 'short texts', translate: 'translation', pictures: 'describing pictures', guide: 'the spoken guide',
  sounds: 'sound effects', listen: 'writing down speech', backgrounds: 'made pictures for backgrounds',
}
/** "It works for translation and the spoken guide." */
export function forWhat(uses: readonly Use[]): string {
  const all = uses.map((u) => FOR[u]), last = all.pop()
  return last ? `It works for ${all.length ? all.join(', ') + ' and ' : ''}${last}.` : ''
}
