/** Fields that say what a picture shows, for people who cannot see it, and the picture each of them speaks of. The server looks at the same (src/server/agent/pictures.ts). */
import type { ContentType, Field } from '../../shared/manifest'
import { at } from './value'

export const altFields = (t: ContentType): Field[] => t.fields.filter((f) => /(^|\.)alt$/.test(f.path) && ['text', 'longtext'].includes(f.control) && !f.staffOnly && !f.readOnly)
/** "photos[2].alt" is read like "photos.2.alt". */
const read = (item: unknown, path: string) => at(item, path.replace(/\[(\d+)\]/g, '.$1'))
/** Every place of a field in this record: "photos[].alt" becomes "photos[0].alt", "photos[1].alt". */
export function placesOf(item: unknown, path: string): string[] {
  const i = path.indexOf('[]')
  if (i < 0) return [path]
  const list = read(item, path.slice(0, i))
  return Array.isArray(list) ? list.flatMap((_, n) => placesOf(item, `${path.slice(0, i)}[${n}]${path.slice(i + 2)}`)) : []
}
/** The picture that stands beside the words, at the same level; the one the lists show comes first. */
export function pictureFor(t: ContentType, item: unknown, path: string): string | null {
  const group = path.includes('.') ? path.slice(0, path.lastIndexOf('.') + 1) : '', plain = group.replace(/\[\d+\]/g, '[]')
  const all = t.fields.filter((f) => f.control === 'file' && f.accept === 'image' && f.path.startsWith(plain) && !/[.[]/.test(f.path.slice(plain.length))).sort((a, b) => Number(b.path === t.picturePath) - Number(a.path === t.picturePath))
  for (const f of all) {
    const v = read(item, group + f.path.slice(plain.length))
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return null
}
/** Pictures of this record that nothing is written about yet. */
export const untold = (t: ContentType, item: unknown): string[] => altFields(t).flatMap((f) => placesOf(item, f.path)).filter((p) => { const v = read(item, p); return !(typeof v === 'string' && v.trim()) && pictureFor(t, item, p) !== null })
