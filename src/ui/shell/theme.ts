/** Light, dark, or as the computer has it. Kept in this browser; on <html data-theme> before the first paint (comfort.ts). */
import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark' | 'auto'
const KEY = 'sutradhar.theme'
const heard = new Set<() => void>()
const read = (): Theme => {
  const v = document.documentElement.dataset.theme
  return v === 'dark' || v === 'auto' ? v : 'light'
}
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t
  try {
    localStorage.setItem(KEY, t)
  } catch {
    /* it holds for this visit */
  }
  heard.forEach((f) => f())
}
export const isClose = () => document.documentElement.dataset.density === 'close'
/** Closer lines, on every page. */
export function setClose(on: boolean) {
  const d = document.documentElement.dataset
  if (on) d.density = 'close'
  else delete d.density
  try {
    localStorage.setItem('sutradhar.density', on ? 'close' : '')
  } catch {
    /* it holds for this visit */
  }
  heard.forEach((f) => f())
}
export const useClose = () => useSyncExternalStore((f) => (heard.add(f), () => void heard.delete(f)), isClose, () => false)
export const useTheme = () => useSyncExternalStore((f) => (heard.add(f), () => void heard.delete(f)), read, () => 'light' as const)
