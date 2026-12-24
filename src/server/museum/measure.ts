/** The size of an uploaded model, read from the stored file: nobody's word is taken for it. As the museum's own server does. */
import 'server-only'
import { BASE } from '@/shared/base'
import type { ContentType, Item } from '@/shared/manifest'
import type { Q } from '../db'
import { bad } from '../errors'
import { GlbError, glbHeader, inspectGlb } from './glb'
import { filesOf } from './storage'

/** A type with a field the server measures. */
export const measures = (t: ContentType) => t.fields.some((f) => f.path === 'dims' && f.readOnly) && t.fields.some((f) => f.path === 'model')
/** null: the model comes with the museum's own build, or there is none. */
export async function measure(q: Q, museum: string, model: unknown): Promise<Item['dims'] | null> {
  if (typeof model !== 'string' || !model) return null
  const f = filesOf(museum), rows = f ? await q.query<{ folder: string; stored_name: string }>("SELECT folder, stored_name FROM media WHERE site = $1 AND mime = 'model/gltf-binary'", [museum]) : []
  const key = rows.map((r) => `${r.folder}/${r.stored_name}`).find((k) => f!.urlOf(k) === model)
  if (!f || !key) return model.startsWith('/') && !model.startsWith(`${BASE}/`) ? null : bad('Choose a model from this museum’s own files.', 'model')
  const bytes = await f.size(key), head = bytes ? await f.range(key, 0, 19) : null
  if (!bytes || !head) return bad('That model is no longer in the store. Upload it again.', 'model')
  try {
    const { json } = glbHeader(head), { w, h, d, triangles } = inspectGlb((await f.range(key, 0, 19 + json))!, bytes)
    return { w, h, d, triangles, bytes }
  } catch (e) { if (e instanceof GlbError) return bad(e.message, 'model'); throw e }
}
