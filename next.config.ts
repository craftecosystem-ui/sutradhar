import type { NextConfig } from 'next'

const security = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  // The microphone is for "Say it instead" on Walk and review.
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
]

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  images: { unoptimized: true },
  // PGlite finds its own .wasm and .data files beside its code; it must not be bundled. `pg` is on Next's own list.
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  // Read from disk by id at run time (src/server/museum/registry.ts), so the tracer cannot see them.
  outputFileTracingIncludes: { '/api/**': ['./museums/**'], '/agent': ['./museums/**'] },
  outputFileTracingExcludes: { '/**': ['./design/**', './tests/**', './node_modules/@electric-sql/**'] },
  // the addresses an agent's program looks up by rule (RFC 8414, RFC 9728)
  async rewrites() {
    return ['oauth-protected-resource', 'oauth-authorization-server'].flatMap((x) => [{ source: `/.well-known/${x}`, destination: `/oauth/${x}` }, { source: `/.well-known/${x}/agent`, destination: `/oauth/${x}` }])
  },
  async headers() {
    return [{ source: '/:path*', headers: security }]
  },
}

export default config
