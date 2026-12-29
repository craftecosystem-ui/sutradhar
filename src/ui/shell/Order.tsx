'use client'
/** The two controls every list has beside its filters: what it is sorted by, and the one press back to how it usually is. */
import { Icon } from '../controls/icons'
import { Pill } from '../controls/Select'
import type { List } from '../lib/useList'

/** One thing to sort by: the word in the address, its name, and what its two directions are called. */
export interface Way { key: string; name: string; up?: string; down?: string }
export const NAME = { up: 'A to Z', down: 'Z to A' }, TIME = { down: 'newest first', up: 'oldest first' }, MANY = { down: 'most first', up: 'fewest first' }
/** Both directions of each way, the more usual one first; `begin`: how the list stands without a choice. */
export const waysOf = (ways: readonly Way[]) => ways.flatMap((w) => {
  const up = { value: w.key, label: w.up ? `${w.name}, ${w.up}` : w.name }, down = { value: w.key + '.down', label: `${w.name}, ${w.down}` }
  return !w.down ? [up] : w.up === NAME.up ? [up, down] : [down, up]
})
export function Order({ ways, begin, list }: { ways: readonly Way[]; begin: string; list: Pick<List, 'said' | 'put'> }) {
  const all = waysOf(ways), { sort, down } = list.said
  return <Pill label="Sort" search={false} empty={all.find((x) => x.value === begin)?.label ?? 'As usual'} value={sort ? sort + (down ? '.down' : '') : ''} options={all.filter((x) => x.value !== begin)} onPick={(v) => list.put({ sort: v.replace(/\.down$/, ''), down: v.endsWith('.down') ? '1' : '' })} />
}
export const Usual = ({ list }: { list: Pick<List, 'other' | 'usual'> }) => (list.other ? <button type="button" className="btn" onClick={(e) => { (e.currentTarget.parentElement?.querySelector('.pillmain') as HTMLElement | null)?.focus({ preventScroll: true }); list.usual() }}><Icon name="undo" size={18} />As usual</button> : null)
