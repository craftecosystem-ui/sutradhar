'use client'
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { Icon, type IconName } from './icons'
import { Tip } from './Tip'

type Plain = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> & { ref?: Ref<HTMLButtonElement> }
/** `main`: the one that comes next; one on a screen. `busy`: the words stay in place and it cannot be pressed twice. */
export function Button({ main, danger, quiet, small, icon, busy, className, children, onClick, type = 'button', ...rest }: Plain & { main?: boolean; danger?: boolean; quiet?: boolean; small?: boolean; icon?: IconName; busy?: boolean }) {
  const c = ['btn', main && 'main', danger && 'danger', quiet && 'quiet', small && 'small', className].filter(Boolean).join(' ')
  return (
    <button {...rest} type={type} className={c} data-busy={busy || undefined} aria-busy={busy || undefined} aria-disabled={busy || rest['aria-disabled']} onClick={busy ? (e) => e.preventDefault() : onClick}>
      {icon ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
      {busy ? <i className="turn" /> : null}
    </button>
  )
}
/** A drawing that can be pressed. `label` is its name, for the ear and in the tip. */
export function IconButton({ icon, label, keys, small, danger, size, side, className, type = 'button', ...rest }: Omit<Plain, 'children' | 'aria-label'> & { icon: IconName; label: string; keys?: string; small?: boolean; danger?: boolean; size?: number; side?: 'top' | 'bottom' | 'end' }) {
  return (
    <Tip text={label as ReactNode} keys={keys} side={side}>
      <button {...rest} type={type} aria-label={label} className={['ib', small && 'small', danger && 'danger', className].filter(Boolean).join(' ')}>
        <Icon name={icon} size={size ?? (small ? 18 : 20)} />
      </button>
    </Tip>
  )
}
