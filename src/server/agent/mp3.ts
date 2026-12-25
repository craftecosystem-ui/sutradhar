/** Pieces of speech in MP3, put together to one sound, and how long it is: counted from its frames, without a program for sound. */
const KBPS = { 1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] } as const
const HERTZ = [44100, 48000, 32000]

/** The frame that begins at `i`: its bytes, and what it says of itself. null: none begins there. */
function frameAt(b: Buffer, i: number): { size: number; hertz: number; samples: number } | null {
  if (i + 4 > b.length || b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) return null
  // the version (3: MPEG 1, 2: MPEG 2, 0: 2.5), and only layer III
  const v = (b[i + 1] >> 3) & 3, rate = b[i + 2] >> 4, h = (b[i + 2] >> 2) & 3
  if (v === 1 || ((b[i + 1] >> 1) & 3) !== 1 || rate === 0 || rate === 15 || h === 3) return null
  const one = v === 3, hertz = HERTZ[h] / (one ? 1 : v === 2 ? 2 : 4), samples = one ? 1152 : 576
  return { size: Math.floor(((samples / 8) * KBPS[one ? 1 : 2][rate] * 1000) / hertz) + ((b[i + 2] >> 1) & 1), hertz, samples }
}
/** One sound of several, without what each piece says about itself alone. Throws when something is no MP3, or is cut off at once. */
export function join(pieces: Buffer[]): { bytes: Buffer; seconds: number } {
  const out: Buffer[] = []
  let seconds = 0, hertz = 0
  if (!pieces.length) throw new Error('no sound came')
  for (const b of pieces) {
    let i = b.subarray(0, 3).toString('latin1') === 'ID3' ? 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127)) : 0, n = 0, first = true
    while (i < b.length) {
      const f = frameAt(b, i), next = f ? i + f.size : 0
      // a frame is followed by another, or by the end, or by a tag
      if (!f || next > b.length || (next + 4 <= b.length && !frameAt(b, next) && b.subarray(next, next + 3).toString('latin1') !== 'TAG')) { i++; continue }
      if (hertz && f.hertz !== hertz) throw new Error('the pieces of a sound differ')
      hertz = f.hertz
      // the first may hold no sound but the length of this piece
      if (!(first && /Xing|Info|VBRI/.test(b.subarray(i, i + 60).toString('latin1')))) { out.push(b.subarray(i, next)); seconds += f.samples / f.hertz; n++ }
      first = false; i = next
    }
    if (!n) throw new Error('what came is no MP3')
  }
  return { bytes: Buffer.concat(out), seconds }
}
