/** Settings of the server. Names in .env.example. Read when asked, so a test can change them. */
import 'server-only'

const on = (v: string | undefined) => v === '1' || v === 'true'
const text = (n: string) => (process.env[n] ?? '').trim()

export const config = {
  get production() { return process.env.NODE_ENV === 'production' },
  /**
   * A server database is opened only in production or when it is asked for by name: Next reads .env.local by itself, and
   * an address left there must not turn work on this computer into work on the live museums.
   */
  get databaseUrl() { return config.production || on(process.env.SUTRADHAR_USE_DATABASE) ? text('DATABASE_URL') : '' },
  get databaseSsl() { return text('DATABASE_SSL') },
  get databaseCaCert() { return process.env.DATABASE_CA_CERT },
  get databasePoolMax() { return Number(text('DATABASE_POOL_MAX')) || (process.env.VERCEL ? 2 : 5) },
  get dataDir() { return text('SUTRADHAR_DATA') || '.data' },

  get owners() { return text('MASTER_ADMIN_EMAILS').split(',').map((s) => s.trim().toLowerCase()).filter((s) => s.includes('@')) },
  get googleClientId() { return text('GOOGLE_CLIENT_ID') },
  get devSignIn() { return !config.production && on(process.env.SUTRADHAR_DEV_SIGNIN) },
  get cronSecret() { return text('CRON_SECRET') },
  get address() { return text('SUTRADHAR_ADDRESS').replace(/\/$/, '') },
  /** A museum's part of the file store; null: not set up. Opened only where the server database is. */
  files(museum: string): { bucket: string; prefix: string; publicBase: string; region: string; endpoint: string } | null {
    const id = museum.toUpperCase().replace(/-/g, '_'), bucket = text(`S3_BUCKET_${id}`), publicBase = text(`S3_PUBLIC_BASE_URL_${id}`).replace(/\/$/, '')
    if (!(config.production || on(process.env.SUTRADHAR_USE_DATABASE)) || !bucket || !publicBase) return null
    return { bucket, publicBase, prefix: text(`S3_PREFIX_${id}`).replace(/^\/+/, '').replace(/([^/])$/, '$1/'), region: text('AWS_REGION') || 'ap-south-1', endpoint: text('S3_ENDPOINT') }
  },
  sessionDays: 30,
}
