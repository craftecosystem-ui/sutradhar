/** A picture cut into tiles, as the museums keep it: deepzoom/<set>/image.dzi and deepzoom/<set>/image_files/<level>/<col>_<row>.<ending>. */
import 'server-only'
import type { Files } from './storage'

const SET = /^[a-z0-9-]{1,60}-[0-9a-f]{8}$/, MOST = 2_000_000
/** Every file of the set. The store is not asked for a list (we may not), so they are counted out of the description, as the museum does. */
export async function tilesOf(f: Files, storedName: string): Promise<string[]> {
  const set = storedName.split('/')[0], home = `deepzoom/${set}`
  if (!SET.test(set)) throw new Error('not a set of tiles')
  const xml = (await f.read(`${home}/image.dzi`))?.toString('utf8') ?? '', out: string[] = []
  const attr = (tag: string, name: string) => new RegExp(`<${tag}\\b[^>]*\\b${name}="([^"]*)"`, 'i').exec(xml)?.[1]
  const w = Number(attr('Size', 'Width')), h = Number(attr('Size', 'Height')), tile = Number(attr('Image', 'TileSize')), format = (attr('Image', 'Format') ?? 'jpg').toLowerCase()
  if (w > 0 && h > 0 && tile >= 16 && ['jpg', 'jpeg', 'png', 'webp'].includes(format)) {
    if ((w * h) / (tile * tile) > MOST) throw new Error('more tiles than a picture can have')
    const top = Math.ceil(Math.log2(Math.max(w, h, 1)))
    for (let level = 0; level <= top; level++) {
      const s = 2 ** (top - level), cols = Math.ceil(Math.ceil(w / s) / tile), rows = Math.ceil(Math.ceil(h / s) / tile)
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(`${home}/image_files/${level}/${c}_${r}.${format}`)
    }
  } else console.warn('[sutradhar] a set of tiles has no description any more: only that is removed')
  // last: while it is there, the rest can still be counted
  return [...out, `${home}/image.dzi`]
}
