/** Somebody: picture or first letters, name, address, role. Also everybody of an address: "@example.org". */
import type { ReactNode } from 'react'
import { cssUrl } from '../lib/safeUrl'
import { Icon } from './icons'

/** "Meera Joshi": MJ. In every script; what looks like one letter is one. */
export function initials(name: string): string {
  const cut = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const w = name.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean)
  return [w[0], w.length > 1 ? w[w.length - 1] : ''].map((x) => (x ? ([...cut.segment(x)][0]?.segment ?? '') : '')).join('').toUpperCase()
}
/** The same person always has the same of five quiet grounds. */
const ground = (s: string) => [...s].reduce((n, c) => (n * 31 + (c.codePointAt(0) ?? 0)) % 9973, 7) % 5
export function Face({ name, picture, size = 32, all }: { name: string; picture?: string | null; size?: number; all?: boolean }) {
  const pic = picture ? cssUrl(picture) : undefined
  return (
    <span className="faceof" aria-hidden="true" data-ground={ground(name)} style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, fontSize: `${(size / 16) * 0.375}rem`, backgroundImage: pic }}>
      {pic ? null : all ? <Icon name="visitors" size={size * 0.6} /> : initials(name)}
    </span>
  )
}
export function Person({ name, address, role, picture, you, size = 32, children }: { name?: string | null; address: string; role?: ReactNode; picture?: string | null; you?: boolean; size?: number; children?: ReactNode }) {
  const all = address.startsWith('@')
  const called = all ? `Everybody at ${address.slice(1)}` : name || address
  return (
    <span className="person">
      <Face name={called} picture={picture} size={size} all={all} />
      <span className="grow">
        <span className="personname">
          <span className="wrap">{called}</span>
          {you ? <span className="mute"> (you)</span> : null}
        </span>
        {!all && name ? <span className="s wrap">{address}</span> : null}
        {children ? <span className="s">{children}</span> : null}
      </span>
      {role ? <span className="badge">{role}</span> : null}
    </span>
  )
}
