/** The entries of a list, such as the stops of a walk. */
import type { Field as F, Manifest } from '../../shared/manifest'
import type { Json } from '../../shared/types'
import { asText, at } from './value'

/** The fields of one entry of a list: those of the manifest that begin with "path[].", with the path inside the entry. */
export function inEntry(manifest: Manifest, f: F): F[] {
  const pre = f.path + '[].'
  const own = [...manifest.types.flatMap((t) => (t.fields.includes(f) ? t.fields : [])), ...(manifest.settings.some((s) => s === (f as unknown)) ? manifest.settings : [])].filter((x) => x.path.startsWith(pre) && !x.path.slice(pre.length).includes('[]'))
  return own.map((x) => ({ ...x, path: x.path.slice(pre.length), when: x.when?.path.startsWith(pre) ? { ...x.when, path: x.when.path.slice(pre.length) } : x.when }))
}
/** What an entry is called: its title or name, or the first words in it. */
export function entryName(e: Json, deep: readonly F[]): string {
  const own = ['title', 'name', ...deep.filter((x) => x.control === 'text' || x.control === 'longtext').map((x) => x.path).filter((x) => x !== 'id'), 'id']
  return own.map((p) => asText(at(e, p) as Json)).find((x) => x.trim()) ?? ''
}
