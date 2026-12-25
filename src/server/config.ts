/** Settings of the server. Names in .env.example. Read when asked, so a test can change them. */
import 'server-only'

const on = (v: string | undefined) => v === '1' || v === 'true'
const text = (n: string) => (process.env[n] ?? '').trim()

export const config = {
  get production() { return process.env.NODE_ENV === 'production' },
  /** `npm run start` on somebody's own computer: its own database in .data/, its own clock, nothing of the live museums. */
  get local() { return on(process.env.SUTRADHAR_LOCAL) && !process.env.VERCEL },
  /** The server database, the museums' files and the post are for a real server, or when they are asked for by name. */
  get live() { return (config.production && !config.local) || on(process.env.SUTRADHAR_USE_DATABASE) },
  /**
   * A server database is opened only in production or when it is asked for by name: Next reads .env.local by itself, and
   * an address left there must not turn work on this computer into work on the live museums.
   */
  get databaseUrl() { return config.live ? text('DATABASE_URL') : '' },
  get databaseSsl() { return text('DATABASE_SSL') },
  get databaseCaCert() { return process.env.DATABASE_CA_CERT },
  get databasePoolMax() { return Number(text('DATABASE_POOL_MAX')) || (process.env.VERCEL ? 2 : 5) },
  /** What a new local database is filled with: samples, or "real". */
  get localContent() { return text('SUTRADHAR_LOCAL_CONTENT') },
  /** Two invented visitors in a local database, to show how somebody's data is given out and erased. Only outside production. */
  get localVisitor() { return !config.production && !config.live && on(process.env.SUTRADHAR_LOCAL_VISITOR) },
  get dataDir() { return text('SUTRADHAR_DATA') || '.data' },

  get owners() { return text('MASTER_ADMIN_EMAILS').split(',').map((s) => s.trim().toLowerCase()).filter((s) => s.includes('@')) },
  get googleClientId() { return text('GOOGLE_CLIENT_ID') },
  get devSignIn() { return !config.production && on(process.env.SUTRADHAR_DEV_SIGNIN) },
  /** The same word as in the museums: drafts in their rooms. */
  get previewSecret() { return text('SUTRADHAR_PREVIEW_SECRET') },
  get cronSecret() { return text('CRON_SECRET') },
  get address() { return text('SUTRADHAR_ADDRESS').replace(/\/$/, '') },
  /** Museums whose own rows and files are not written from here. `named`: until its next release, since what we know of it is not what is live; `all`: until this site is opened for it. */
  lookOnly(museum: string): 'named' | 'all' | null { const all = text('SUTRADHAR_LOOK_ONLY').split(',').map((x) => x.trim().toLowerCase()); return all.includes(museum) ? 'named' : all.includes('*') ? 'all' : null },
  /** A museum's part of the file store; null: not set up. Opened only where the server database is. */
  files(museum: string): { bucket: string; prefix: string; publicBase: string; region: string; endpoint: string } | null {
    const id = museum.toUpperCase().replace(/-/g, '_'), bucket = text(`S3_BUCKET_${id}`), publicBase = text(`S3_PUBLIC_BASE_URL_${id}`).replace(/\/$/, '')
    if (!config.live || !bucket || !publicBase) return null
    return { bucket, publicBase, prefix: text(`S3_PREFIX_${id}`).replace(/^\/+/, '').replace(/([^/])$/, '$1/'), region: text('AWS_REGION') || 'ap-south-1', endpoint: text('S3_ENDPOINT') }
  },
  /** The word that proves this address to ChatGPT's directory; it is no secret. Empty, or not one word: nothing stands there. */
  get openaiChallenge() { const w = text('SUTRADHAR_OPENAI_CHALLENGE'); return /^[\x21-\x7e]{1,500}$/.test(w) ? w : '' },
  /** The museums' own addresses that pass /sutradhar on to us (src/server/doors.ts). */
  get doors() { return text('SUTRADHAR_DOORS') },
  /** Locks what must be read again: a museum's key for agents, the word a call to another system is signed with. */
  get sealSecret() { return text('SUTRADHAR_SEAL') },
  /** Costs come in dollars and are shown in rupees. Rather too much than too little: a limit must hold. */
  get rupeesPerDollar() { const n = Number(text('SUTRADHAR_RUPEES_PER_DOLLAR')); return n > 0 ? n : 100 },
  get mailFrom() { return config.live ? text('SUTRADHAR_MAIL_FROM') : '' },
  get mailRegion() { return text('SUTRADHAR_MAIL_REGION') || text('AWS_REGION') || 'ap-south-1' },
  sessionDays: 30,
  /** People, roles, connections and keys: only after a sign-in not older than this. */
  freshHours: 12,
}
