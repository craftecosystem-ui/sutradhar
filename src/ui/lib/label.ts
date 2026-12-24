/** A room's name inside its room on the plan: in as many lines as it needs, upright where the room is narrow, and left out where it cannot be read. */
export interface Placed { lines: string[]; size: number; upright: boolean }
const EM = 0.56, HIGH = 1.2

function lines(name: string, room: number): string[] | null {
  const out: string[] = []
  for (const w of name.split(/\s+/).filter(Boolean)) {
    if (w.length > room) return null
    const last = out.at(-1)
    if (last !== undefined && last.length + 1 + w.length <= room) out[out.length - 1] = `${last} ${w}`
    else out.push(w)
  }
  return out
}
/** `w`, `h`: the room; `size`: the letters as they should be. They become smaller by a quarter at most. */
export function placed(name: string, w: number, h: number, size: number): Placed | null {
  for (const upright of [false, true]) for (const k of [1, 0.87, 0.75]) {
    const t = size * k, [along, across] = upright ? [h, w] : [w, h]
    const l = lines(name, Math.floor((along - t) / (t * EM)))
    if (l?.length && l.length * t * HIGH <= across - t * 0.4) return { lines: l, size: t, upright }
  }
  return null
}
