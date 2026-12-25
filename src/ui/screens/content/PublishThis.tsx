'use client'
/** From a record straight to publishing it and nothing else: Publishing opens with only its changes ticked. */
import Link from 'next/link'
import { may, useMe } from '../../lib/me'
import { href } from '../../lib/pages'
import { useLookOnly } from '../../shell/LookOnly'

export const onlyKey = (type: string, id: string, exhibition: string | null | undefined) => JSON.stringify([type, id, exhibition ?? null])
export function PublishThis({ museum, type, id, exhibition, main }: { museum: string; type: string; id: string; exhibition: string | null; main?: boolean }) {
  const me = useMe(), held = useLookOnly(museum)
  if (held || !may(me, museum, 'publish')) return null
  return <Link className={'btn' + (main ? ' main' : '')} href={`${href(museum, 'publishing')}?only=${encodeURIComponent(onlyKey(type, id, exhibition))}`}>Publish only this</Link>
}
