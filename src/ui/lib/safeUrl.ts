/**
 * An address out of a record is used only after it was parsed and its scheme checked, so that "javascript:" saved into a
 * record cannot run in the browser of the next person who opens it. Links: http, https and addresses of this site.
 * Pictures and sounds also blob: (a file just chosen); pictures also data: of raster kinds, never SVG.
 */
export type UrlUse = 'image' | 'media' | 'link'
const RASTER = /^data:image\/(?:png|jpeg|gif|webp|avif)(?:;[a-z0-9=._+-]+)*,/i

export function safeUrl(raw: unknown, use: UrlUse, base?: string): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined
  let url: URL
  try {
    // a file that Sutradhar itself serves (without a bucket) lies here, not at the museum
    url = new URL(raw.trim(), (raw.trim().startsWith('/sutradhar/api/') ? undefined : base) ?? (typeof location === 'undefined' ? 'http://localhost/' : location.href))
  } catch {
    return undefined
  }
  if (url.protocol === 'http:' || url.protocol === 'https:') return url.href
  if (url.protocol === 'blob:') return use === 'link' ? undefined : url.href
  if (url.protocol === 'data:') return use === 'image' && RASTER.test(url.href) ? url.href : undefined
  return undefined
}

/** For a CSS background: the address in quotes, with everything that could end the quotes encoded. */
export function cssUrl(raw: unknown, base?: string): string | undefined {
  const u = safeUrl(raw, 'image', base)
  return u ? `url("${u.replace(/["\\\n\r\f]/g, (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))}")` : undefined
}
