/** Another version was saved meanwhile: whose it is, in words. The same person may have the museum open in two windows. */
import type { Conflict } from '../../shared/types'

export const isMine = (l: readonly Pick<Conflict, 'mine'>[] | undefined) => !!l?.length && l.every((c) => c.mine === true)
export const sayClash = (l: readonly Pick<Conflict, 'mine'>[] | undefined) => (isMine(l) ? 'You changed this in another window' : 'Somebody else changed this meanwhile')
