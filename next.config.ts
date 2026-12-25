import type { NextConfig } from 'next'
import { BASE } from './src/shared/base'

const security = [
  // without includeSubDomains: through a door this is said for a museum's address, whose other names are not ours
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  // The microphone is for "Say it instead" on Walk and review.
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
]

const config: NextConfig = {
  reactStrictMode: true,
  // The pages lie in app/sutradhar and their scripts under the same word, so that a museum's address can pass /sutradhar/* on to
  // us. Not `basePath`: with it nothing could answer outside it, and agents ask at the root (/agent, /oauth, /.well-known).
  assetPrefix: BASE,
  devIndicators: false,
  images: { unoptimized: true },
  // PGlite finds its own .wasm and .data files beside its code; it must not be bundled. `pg` is on Next's own list.
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  // Read from disk by id at run time (src/server/museum/registry.ts), so the tracer cannot see them.
  outputFileTracingIncludes: { '/sutradhar/api/**': ['./museums/**'], '/agent': ['./museums/**'] },
  outputFileTracingExcludes: { '/**': ['./design/**', './tests/**', './node_modules/@electric-sql/**'] },
  // the addresses an agent's program looks up by rule (RFC 8414, RFC 9728; the server card and its catalog)
  async rewrites() {
    return [{ source: '/agent/server-card', destination: '/oauth/server-card' }, { source: '/.well-known/ai-catalog.json', destination: '/oauth/ai-catalog' }, { source: '/.well-known/openai-apps-challenge', destination: '/oauth/openai-apps-challenge' }, ...['oauth-protected-resource', 'oauth-authorization-server'].flatMap((x) => [{ source: `/.well-known/${x}`, destination: `/oauth/${x}` }, { source: `/.well-known/${x}/agent`, destination: `/oauth/${x}` }])]
  },
  async redirects() {
    return [{ source: '/', destination: BASE, permanent: false }]
  },
  async headers() {
    // pages are kept by nobody: a museum's service worker or cache at its address would otherwise hold ours
    const fresh = [{ key: 'Cache-Control', value: 'private, no-store' }]
    return [{ source: '/:path*', headers: security }, { source: BASE, headers: fresh }, { source: `${BASE}/((?!_next/|fonts/|icon\\.svg).*)`, headers: fresh }]
  },
}

export default config
