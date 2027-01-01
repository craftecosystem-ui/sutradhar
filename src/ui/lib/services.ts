/** Keys of companies in plain words: what one is for, who pays for what I start, and what my own money allows. */
import type { MyService, MyServices, Service, Spending, Use, UseState } from '../../shared/types'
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

/** Who pays when I start it. */
export const whoPays = (u: Pick<UseState, 'pays'>) => (u.pays === 'me' ? 'When you start it, you pay, with your own key.' : u.pays === 'museum' ? 'When you start it, the museum pays, with its key.' : u.pays === 'all' ? 'When you start it, it is paid with the key for all museums.' : '')
/** Which company does it. Company and model are the museum's choice: with my own key it may be another, and none is named then as the one in use. */
export function whoDoes(u: Pick<UseState, 'usable' | 'why' | 'pays' | 'service' | 'model' | 'offers'>): string {
  const its = u.service ? `${u.offers.find((o) => o.service === u.service)?.name ?? u.service}, ${u.model}` : ''
  return !u.usable ? (u.why ?? '') : u.pays === 'me' ? (its && `For others here ${its}`) : its && `Now ${its}`
}
/** What can be done here, by the museum's keys or by mine alone. */
export const usesShown = (uses: readonly UseState[]) => uses.filter((u) => u.offers.length || u.pays || (u.use === 'listen' && u.allowed))
/** Apart from the museum's own sum, and never whose it was. */
export const byPeople = (s: Pick<Spending, 'byPeople'> | undefined) => (s?.byPeople ? `Paid by people with their own keys: ${rupees(s.byPeople)}` : '')
/** Under what is asked of the agent, when I pay for it myself. */
export function mineSaid(m: MyServices['money'] | undefined): string {
  if (!m) return 'It is paid with your own key.'
  return m.limit === null ? 'It would be paid with your own key, and begins only once you have set a limit for the month.' : `It begins at once, and is paid with your own key: ${rupees(m.spent)} this month of ${rupees(m.limit)}.`
}
/** The museum itself can have it done: what begins without a person, and what an owner allows others, is about that, not about my own key. */
export const museumHas = (u: Pick<UseState, 'usable' | 'pays' | 'offers'> | undefined) => !!u?.usable && (u.pays !== 'me' || u.offers.length > 0)
/**
 * Whether I can have it made. "ask": an owner has not allowed this translator, and it would be the museum's money. "why": a translator for whom this one
 * use does not work, say because their own key is for another: the server's reason is the exact one. "none": nobody's key does it yet.
 */
export function mayMake(u: Pick<UseState, 'usable' | 'pays' | 'why'>, translator: boolean, allowed: boolean): 'go' | 'ask' | 'why' | 'none' {
  if (u.usable) return translator && u.pays !== 'me' && !allowed ? 'ask' : 'go'
  return translator && allowed && u.why ? 'why' : 'none'
}
