/** Whether the agent stands beside the page. The head, the keyboard and the pages all open the same one. */
import { useSyncExternalStore } from 'react'

let open = false
let said = ''
const heard = new Set<() => void>()
/** `ask`: words that shall stand in its field already. */
export const setAgent = (v: boolean, ask = '') => {
  open = v
  said = ask
  heard.forEach((f) => f())
}
/** The words that came with opening it; taken once. */
export const askedFor = () => said
export const useAgent = () => [useSyncExternalStore((f) => (heard.add(f), () => void heard.delete(f)), () => open, () => false), setAgent] as const
