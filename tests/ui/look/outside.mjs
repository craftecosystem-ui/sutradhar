/**
 * What a page asks of its own host outside /sutradhar. On a museum's site such an address is the museum's: a font, a picture or an
 * answer would be missing there, and no other check sees it. /oauth is the agents' and stands at Sutradhar's own root.
 */
export const outside = (raw, base, document, museum = null) => {
  if (document || !URL.canParse(raw)) return null
  const u = new URL(raw)
  // a work's picture, asked of the museum at the museum's own address, stands there
  if (museum && u.origin === new URL(museum).origin && u.pathname.startsWith('/artworks/')) return null
  // a picture made in the page (blob:, data:) asks nobody
  if (!/^https?:$/.test(u.protocol)) return null
  return u.origin !== new URL(base).origin || /^\/(?:sutradhar(?:\/|$)|oauth\/|__nextjs)/.test(u.pathname) ? null : u.pathname
}
