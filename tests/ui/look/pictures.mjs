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

/**
 * Waits until nothing is on its way for half a second. Puppeteer's own wait counts for the whole life of a page: one request whose end it
 * never hears of makes every later wait run to its limit. Here the count begins anew with each document, and what takes longer than
 * `patience` is named once and no longer waited for.
 */
export function idle(page, patience = 4000) {
  const open = new Map(), told = new Set()
  let last = Date.now()
  const gone = (r) => { if (open.delete(r)) last = Date.now() }
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) open.clear()
    if (!r.url().startsWith('data:')) open.set(r, Date.now())
    last = Date.now()
  })
  page.on('requestfinished', gone); page.on('requestfailed', gone)
  return async (ms = 500) => {
    // what was just typed may go out a moment later: never less than `ms` from now
    const until = Date.now() + 20000
    last = Date.now()
    while (Date.now() < until) {
      for (const [r, at] of open) if (Date.now() - at > patience) {
        open.delete(r)
        const what = r.method() + ' ' + r.url().split('?')[0]
        if (!told.has(what)) { told.add(what); console.log('     no end heard of', what, r.resourceType()) }
      }
      if (!open.size && Date.now() - last > ms) return
      await new Promise((go) => setTimeout(go, 50))
    }
  }
}
