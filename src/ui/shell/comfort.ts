/** "Comfort" of Your account, kept in this browser too, so that the first paint is already right. */
import type { Prefs } from '../../shared/types'

type Comfort = Pick<Prefs, 'largerText' | 'contrast' | 'still'>
const KEY = 'sutradhar.comfort'
export const COMFORT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem('${KEY}')||'{}'),d=document.documentElement.dataset;if(c.largerText)d.text='large';if(c.contrast)d.contrast='strong';if(c.still)d.motion='none';if(localStorage.getItem('sutradhar.rail')==='open')d.rail='open';if(localStorage.getItem('sutradhar.density')==='close')d.density='close';var t=localStorage.getItem('sutradhar.theme');d.theme=t==='dark'||t==='auto'?t:'light'}catch(e){}`

export function applyComfort({ largerText, contrast, still }: Comfort) {
  const d = document.documentElement.dataset
  const put = (k: string, on: boolean, v: string) => (on ? (d[k] = v) : delete d[k])
  put('text', largerText, 'large')
  put('contrast', contrast, 'strong')
  put('motion', still, 'none')
  try {
    localStorage.setItem(KEY, JSON.stringify({ largerText, contrast, still }))
  } catch {
    /* it still holds for this visit */
  }
}
