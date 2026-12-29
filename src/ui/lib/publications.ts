/** What a publication changed and what comes back when it is undone, in words. */
import type { Batch, Json } from '../../shared/types'
import { asText } from './value'

const short = (v: Json) => { const t = (typeof v === 'object' && v !== null ? '' : asText(v)).replace(/\s+/g, ' ').trim(); return t.length > 60 ? t.slice(0, 59).trimEnd() + '…' : t }
const quote = (v: Json) => (short(v) ? `“${short(v)}”` : v === null || v === undefined || v === '' ? 'nothing' : 'another value')
/** A sentence ends with one stop, also when the name in it brings its own. */
export const ended = (s: string) => (/[.!?…।]$/.test(s.trim()) ? s.trim() : s.trim() + '.')
export const namesOf = (b: Pick<Batch, 'records'>) => { const l = [...new Set(b.records.map((r) => r.title || r.id))]; return l.slice(0, 3).join(', ') + (l.length > 3 ? ` and ${l.length - 3} more` : '') }
/** One line for each field that is known: what stands there now, and what will stand there again. */
export const comesBack = (b: Pick<Batch, 'words'>) => (b.words ?? []).map((w) => `${w.label}${w.title && w.title !== short(w.after) && w.title !== short(w.before) ? ` of ${w.title}` : ''}: now ${quote(w.after)}, then again ${quote(w.before)}`)
/** For the list: what this one undid, or that it went back to the build. */
export const sayOf = (b: Pick<Batch, 'of' | 'build' | 'restored'>) => (b.build ? 'Back to what the museum’s build brings' : b.of ? `Undoes publication ${b.of}` : b.restored ? `Brought back publication ${b.restored}` : '')
