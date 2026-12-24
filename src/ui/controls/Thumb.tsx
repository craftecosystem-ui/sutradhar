/** A small picture beside a name that already says what it is. Loaded only when it comes near. */
import { safeUrl } from '../lib/safeUrl'

export function Thumb({ src, base }: { src: unknown; base: string | null | undefined }) {
  const u = safeUrl(src, 'image', base ?? undefined)
  return <span className="pic thumb">{u ? <img src={u} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} /> : null}</span>
}
