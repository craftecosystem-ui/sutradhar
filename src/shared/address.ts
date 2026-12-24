/** Addresses, by the same rules on the page and on the server. */

const ADDRESS = /^[^\s@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/i
export const isAddress = (v: string) => ADDRESS.test(v) && v.length <= 200
export const isDomain = (v: string) => /^@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v) && v.length <= 200

const GMAIL = /^([^@]+)@(gmail|googlemail)\.com$/
/**
 * The mailbox behind an address: Google delivers "a.b+x@gmail.com" and "ab@gmail.com" to the same person, so for the roster they
 * are one. Only there: at other companies a dot or a plus may be somebody else.
 */
export function boxOf(address: string): string {
  const a = address.trim().toLowerCase(), m = GMAIL.exec(a), local = m?.[1].split('+')[0].replaceAll('.', '')
  return local ? `${local}@gmail.com` : a
}
/** Companies where anybody can have an address: their whole domain would be the whole world. */
const OPEN = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.in', 'ymail.com', 'rediffmail.com', 'rediff.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'pm.me', 'zoho.com', 'zohomail.in', 'gmx.com', 'gmx.net', 'mail.com', 'yandex.com', 'tutanota.com', 'fastmail.com'])
export const isOpenDomain = (pattern: string) => OPEN.has(pattern.replace(/^@/, '').toLowerCase())
