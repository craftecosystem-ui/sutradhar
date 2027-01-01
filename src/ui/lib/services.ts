/** Keys of companies in plain words: what one is for, who pays for what I start, and what my own money allows. */
import type { MyService, MyServices, Service, Use } from '../../shared/types'
import { to } from './base'

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
/** Where the keys that are a person's alone are read, and where the person finds them. */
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

/** The three that most people have an account with stand first, with the name they know; whoever pays for that has no key yet. */
const KNOWN: { id: Service; name: string; not: string }[] = [
  { id: 'anthropic', name: 'Anthropic (Claude)', not: 'The key comes from platform.claude.com; a Claude subscription alone is not one.' },
  { id: 'openai', name: 'OpenAI (ChatGPT)', not: 'The key comes from platform.openai.com; a ChatGPT subscription alone is not one.' },
  { id: 'google', name: 'Google (Gemini)', not: 'The key comes from Google AI Studio; a Google AI subscription for Gemini alone is not one.' },
]
/** Only for the page of one's own keys: the order, and the names people know. */
export function asKnown(items: readonly MyService[]): (MyService & { not: string })[] {
  const place = (x: MyService) => { const i = KNOWN.findIndex((k) => k.id === x.id); return i < 0 ? KNOWN.length : i }
  return items.filter((x) => x.usable).sort((a, b) => place(a) - place(b)).map((x) => { const k = KNOWN[place(x)]; return { ...x, name: k?.name ?? x.name, not: k?.not ?? '' } })
}
/** Money is shown as soon as there is a key, and as long as something was spent or a limit holds. */
export const hasMoney = (s: MyServices) => s.items.some((x) => x.key) || s.money.limit !== null || s.money.spent + s.money.held > 0
