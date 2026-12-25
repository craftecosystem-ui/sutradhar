/** Which tool changes a line of the ledger. scripts/museums and the tests ask it too, so it needs nothing of the server. */
import { offered, type Line } from '../../shared/control'

/** null: no agent changes it. It is a person's, it cannot be set, or no released version of the museum reads it yet. */
export const toolOf = (l: Line): 'propose_changes' | 'propose_controls' | null => (l.people || !offered(l) ? null : 'record' in l.by ? 'propose_changes' : 'propose_controls')
