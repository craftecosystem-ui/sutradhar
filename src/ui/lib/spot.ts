/** Where a short message can stand so that it lies on nothing that can be pressed or filled in. */
export interface Rect { x: number; y: number; w: number; h: number }
export interface Thing extends Rect { /** How bad it is to cover it. */ weight: number }
const EDGE = 12, STEP = 16
const covers = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
export const costOf = (at: Rect, things: readonly Thing[]) => things.reduce((n, t) => n + covers(at, t) * t.weight, 0)
/** From the foot of the page upwards, in the middle before the sides; the first free place, or the one that covers least. */
export function spotFor(size: { w: number; h: number }, view: { w: number; h: number }, things: readonly Thing[]): { x: number; y: number } {
  const across = [...new Set([(view.w - size.w) / 2, view.w - size.w - EDGE, EDGE].map((x) => Math.max(0, Math.round(x))))]
  let best = { x: across[0], y: Math.max(0, view.h - size.h - EDGE) }, least = Infinity
  for (let y = view.h - size.h - EDGE; y >= EDGE; y -= STEP) for (const x of across) {
    const c = costOf({ x, y, ...size }, things)
    if (c < least) { least = c; best = { x, y } }
    if (c === 0) return best
  }
  return best
}
/** What can be pressed or filled in now, and the names of the fields, as it lies in the window; six pixels around it stay free as well. */
export function thingsOn(page: Document, not: Element): Thing[] {
  const top = [...page.querySelectorAll('dialog[open]')].at(-1) ?? page.body
  return [...page.body.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary, [tabindex="0"], [role=option], iframe, label, legend, .name')].flatMap((e) => {
    if (not.contains(e) || e.closest('[inert]')) return []
    // behind an open dialog it cannot be pressed now, but it is seen, and is there again when the dialog is closed
    const far = !top.contains(e)
    const b = e.getBoundingClientRect()
    if (!b.width || !b.height || b.bottom < 0 || b.top > window.innerHeight) return []
    // a museum's picture or the plan is large: better there than on a button
    const large = e.tagName === 'IFRAME' || e.classList.contains('planframe') || e.classList.contains('inroom')
    return [large ? { x: b.x, y: b.y, w: b.width, h: b.height, weight: far ? 0.002 : 0.02 } : { x: b.x - 6, y: b.y - 6, w: b.width + 12, h: b.height + 12, weight: far ? 0.1 : 1 }]
  })
}
