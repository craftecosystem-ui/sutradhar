/** Looking at a plan more closely: which part of it is seen, and where the marks stand so that each can be hit. */
export interface View { x: number; y: number; w: number; h: number }
type Box = readonly [number, number, number, number]
export const viewOf = ([a, b, c, d]: Box): View => ({ x: a, y: b, w: c - a, h: d - b })
/** With room all round, so that a chosen room is seen as one among others. */
export const around = (v: View, part = 0.16): View => { const by = Math.max(v.w, v.h) * part; return { x: v.x - by, y: v.y - by, w: v.w + 2 * by, h: v.h + 2 * by } }
/** Metres for one pixel of the picture, which shows the whole view and keeps its shape. */
export const metres = (v: View, wide: number, high: number) => Math.max(v.w / Math.max(wide, 1), v.h / Math.max(high, 1))
/** The middle always stays over the plan, so that it cannot be lost. */
export function held(v: View, all: View): View {
  const mid = (at: number, size: number, from: number, full: number) => Math.min(from + full, Math.max(from, at + size / 2)) - size / 2
  return { ...v, x: mid(v.x, v.w, all.x, all.w), y: mid(v.y, v.h, all.y, all.h) }
}
/** `by` above 1 comes closer; the point under the hand stays where it is. Never further out than the whole, never closer than 3 metres. */
export function closer(v: View, all: View, by: number, at: readonly [number, number] = [v.x + v.w / 2, v.y + v.h / 2]): View {
  const most = Math.max(v.w, v.h), k = Math.min(most / Math.min(3, most), Math.max(by, Math.min(1, Math.max(v.w / all.w, v.h / all.h))))
  if (Math.max(v.w / all.w, v.h / all.h) / k >= 0.999) return all
  return held({ x: at[0] - (at[0] - v.x) / k, y: at[1] - (at[1] - v.y) / k, w: v.w / k, h: v.h / k }, all)
}
export interface Mark { id: string; x: number; y: number }
/** Half the width of a mark in pixels: smaller from far away, where many stand close together, so that they stay in their rooms. */
export function markSize(marks: readonly Mark[], px: number): number {
  if (marks.length < 2 || marks.length > 1500) return marks.length < 2 ? 7.5 : 3.5
  const near = marks.map((a) => { let d = Infinity; for (const b of marks) if (b !== a) d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y)); return d }).sort((a, b) => a - b)
  return Math.min(7.5, Math.max(3.5, near[Math.floor(near.length * 0.3)] / px / 2 - 0.5))
}
/** Marks that touch move apart until `gap` lies between their middles; the others stay where they are. */
export function spread(marks: readonly Mark[], gap: number): Mark[] {
  const out = marks.map((m) => ({ ...m }))
  // many at once: they are too small to be hit anyway, and coming closer leaves fewer
  if (out.length > 600) return out
  for (let turn = 0; turn < 60; turn++) {
    let moved = false
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      const a = out[i], b = out[j]
      let dx = b.x - a.x, dy = b.y - a.y
      if (Math.abs(dx) >= gap || Math.abs(dy) >= gap) continue
      const d = Math.hypot(dx, dy)
      if (d >= gap * 0.995) continue
      // one exactly on the other: each pair goes its own way
      if (d < gap * 0.001) { const t = (i * 7 + j) * 2.4; dx = Math.cos(t); dy = Math.sin(t); a.x -= (dx * gap) / 2; a.y -= (dy * gap) / 2; b.x += (dx * gap) / 2; b.y += (dy * gap) / 2; moved = true; continue }
      const push = (gap - d) / 2 / d
      a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push
      moved = true
    }
    if (!moved) break
  }
  return out
}
