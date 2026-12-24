/** Every address of this site begins with BASE, whichever door it was opened by: Next puts nothing in front by itself here. */
import { BASE } from '../../shared/base'

/** A page: to('/account'). to('/') is the list of museums. */
export const to = (path: string) => BASE + (path === '/' ? '' : path)
export const apiAt = (path: string) => BASE + '/api' + path
/** The page an address names, without BASE; "/" for the list of museums. */
export const pageOf = (pathname: string) => (pathname === BASE ? '/' : pathname.startsWith(BASE + '/') ? pathname.slice(BASE.length) : pathname)
