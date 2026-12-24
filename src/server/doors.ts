/**
 * The doors: Sutradhar's own address, and each museum's, where /sutradhar is passed on to us. Which addresses these are is
 * said in the configuration, one by one. What a request says of itself is only ever compared with that list.
 */
import 'server-only'
import { config } from './config'

export interface Door { museum: string; origin: string }
/** SUTRADHAR_DOORS="stone=https://…, clay=https://…". One that cannot be read is no door. */
export function doors(): Door[] {
  return config.doors.split(',').flatMap((s) => {
    const m = /^\s*([a-z0-9-]+)\s*=\s*(\S+?)\/?\s*$/.exec(s), u = m && URL.canParse(m[2]) ? new URL(m[2]) : null
    // a name, not a pattern
    if (!m || !u || !/^[a-z0-9.-]+$/.test(u.hostname) || u.href !== `${u.origin}/` || !(u.protocol === 'https:' || (!config.production && u.protocol === 'http:' && u.hostname === 'localhost'))) return []
    return [{ museum: m[1], origin: u.origin }]
  })
}
/** May a page at this address ask us to change something? The Host is set by the browser, or by the museum's rewrite to ours; X-Forwarded-Host is not asked. */
export function isOurs(origin: string, host: string | null): boolean {
  if (!URL.canParse(origin)) return false
  const u = new URL(origin)
  if (u.origin !== origin) return false
  if (doors().some((d) => d.origin === origin) || (config.address && new URL(config.address).origin === origin)) return true
  // our own address under the name it was asked by: a preview, or this computer. Never plain http on the net
  return !!host && u.host === host && (!config.production || u.protocol === 'https:')
}
