/**
 * The museums' own pictures, small, from tests/ui/look/pictures: the test browser reaches no other machine, and the pages ask the
 * museums' addresses for them. What is not there fails as it did before.
 */
import fs from 'node:fs'
import path from 'node:path'

const HERE = path.join(import.meta.dirname, 'pictures')
const hosts = Object.fromEntries(fs.readdirSync('museums').map((m) => [JSON.parse(fs.readFileSync('museums/' + m + '/manifest.json', 'utf8')).address, m]).filter(([a]) => a).map(([a, m]) => [new URL(a).origin, m]))
export async function pictures(page) {
  const c = await page.createCDPSession()
  // only these addresses are held back; everything else goes its way untouched
  await c.send('Fetch.enable', { patterns: Object.keys(hosts).map((h) => ({ urlPattern: h + '/*' })) })
  c.on('Fetch.requestPaused', ({ requestId, request }) => {
    const u = new URL(request.url), m = hosts[u.origin], f = m && path.join(HERE, m, path.basename(u.pathname).replace(/(\.\d+)?\.(jpg|webp)$/, '.webp'))
    void (f && fs.existsSync(f) ? c.send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'image/webp' }], body: fs.readFileSync(f).toString('base64') }) : c.send('Fetch.continueRequest', { requestId })).catch(() => {})
  })
}
/** Ends a run that hangs, in time for its report: `where()` says at what it stood. */
export function deadline(minutes, where) {
  const until = Date.now() + minutes * 60_000
  const t = setTimeout(() => { console.log('STOPPED after', minutes, 'minutes, at', where()); process.exit(1) }, minutes * 60_000 + 60_000)
  t.unref()
  return { late: () => Date.now() > until }
}
