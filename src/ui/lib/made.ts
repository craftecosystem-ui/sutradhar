/** What a machine made says so wherever it is shown. */
import type { MadeBy } from '../../shared/types'

const HOW: Record<MadeBy['how'], string> = { voice: 'Spoken', sound: 'Made', picture: 'Made', translation: 'Translated', description: 'Described', transcript: 'Written down' }
export const sayMade = (b: Pick<MadeBy, 'how' | 'model' | 'taken'>) => `${HOW[b.how]} by a machine (${b.model})${b.taken ? `, taken by ${b.taken}` : ''}`
