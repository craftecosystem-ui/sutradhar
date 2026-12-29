/** In a line that is moved sideways: what is chosen comes to its middle, and nothing else on the page moves. */
export function intoLine(line: HTMLElement | null, one: Element | null | undefined) {
  if (!line || !one || line.scrollWidth <= line.clientWidth) return
  const a = line.getBoundingClientRect(), b = one.getBoundingClientRect()
  line.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: 'instant' })
}
