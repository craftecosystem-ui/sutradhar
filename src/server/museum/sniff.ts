/** Whether a file is what its name says, from its own first bytes. */
import type { Files } from './storage'
import { GlbError, glbHeader, MAX_JSON } from './glb'

const text = (b: Buffer, from: number, s: string) => b.subarray(from, from + s.length).toString('latin1') === s
const LOOK: Record<string, (b: Buffer) => boolean> = {
  '.jpg': (b) => text(b, 0, '\xff\xd8\xff'), '.jpeg': (b) => text(b, 0, '\xff\xd8\xff'), '.png': (b) => text(b, 0, '\x89PNG\r\n\x1a\n'), '.webp': (b) => text(b, 0, 'RIFF') && text(b, 8, 'WEBP'),
  '.mp4': (b) => text(b, 4, 'ftyp'), '.m4a': (b) => text(b, 4, 'ftyp'), '.webm': (b) => text(b, 0, '\x1a\x45\xdf\xa3'), '.ogg': (b) => text(b, 0, 'OggS'), '.wav': (b) => text(b, 0, 'RIFF') && text(b, 8, 'WAVE'),
  // with a tag in front, or beginning with a frame
  '.mp3': (b) => text(b, 0, 'ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0),
}
export async function isWhatItSays(f: Files, key: string, ext: string, size: number): Promise<boolean> {
  const head = await f.range(key, 0, 31)
  if (!head?.length) return false
  if (ext === '.glb') { try { return glbHeader(head).length === size } catch (e) { if (e instanceof GlbError) return false; throw e } }
  if (ext === '.gltf') {
    if (size > MAX_JSON) return false
    try { return typeof (JSON.parse((await f.read(key))!.toString('utf8')) as { asset?: { version?: unknown } } | null)?.asset?.version === 'string' } catch { return false }
  }
  return LOOK[ext]?.(head) ?? false
}
