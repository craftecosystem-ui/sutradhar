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
  sessionDays: 30,
}
