/** Runs once when a server starts. Only somebody's own computer has a clock of its own; a server is called at /cron. */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (!['1', 'true'].includes(process.env.SUTRADHAR_LOCAL ?? '')) return
    const { startClock } = await import('./src/server/museum/clock')
    startClock()
  }
}
