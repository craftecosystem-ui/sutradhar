/** A small picture beside a name that already says what it is. Loaded only when it comes near. */
import { smallPictureOf, type Manifest } from '../../shared/manifest'
import { safeUrl } from '../lib/safeUrl'

export function Thumb({ src, m }: { src: unknown; m: Manifest }) {
  const u = safeUrl(typeof src === 'string' ? smallPictureOf(m, src) : src, 'image', m.address)
  return <span className="pic thumb">{u ? <img src={u} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} /> : null}</span>
}
