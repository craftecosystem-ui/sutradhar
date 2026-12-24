/**
 * node net.mjs <museum> <folder with key.pem and cert.pem>: the net of this one machine, on port 443. The names are led here by
 * /etc/hosts and by Chrome's own settings; the certificate was made in the same job and is worth nothing anywhere else.
 *
 *   <museum>.museum.test      the museum's built site, on 3001
 *   sutradhar.museum.test     the built Sutradhar, on 3002
 *   other.museum.test         a stranger's page that tries to frame the museum
 *   accounts.google.com       a button in the place of Google's; it hands out a word for one made-up person
 *   www.googleapis.com        the key such a word is checked with. So Sutradhar's own check runs as it is
 */
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import { OWNER, site } from './museums.mjs'

const [museum, dir] = process.argv.slice(2)
const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
const keys = JSON.stringify({ keys: [{ ...(await exportJWK(publicKey)), kid: 'one', alg: 'RS256', use: 'sig' }] })
const BUTTON = `(() => { let o
window.google = { accounts: { id: { initialize: (x) => { o = x }, renderButton: (box) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Continue with Google'
  b.onclick = async () => o.callback({ credential: await (await fetch('https://accounts.google.com/word?for=' + encodeURIComponent(o.client_id))).text() }); box.append(b) } } } } })()`

const send = (a, type, body) => a.writeHead(200, { 'content-type': type, 'access-control-allow-origin': '*', 'cache-control': 'no-store' }).end(body)
/** As a host in front of a program does: the asked name is kept, and it is said that the browser spoke https. */
const pass = (port) => (q, a) => {
  const on = http.request({ host: '127.0.0.1', port, path: q.url, method: q.method, headers: { ...q.headers, 'x-forwarded-proto': 'https', 'x-forwarded-host': q.headers['x-forwarded-host'] ?? q.headers.host, 'x-forwarded-for': q.headers['x-forwarded-for'] ?? '127.0.0.1' } }, (r) => { a.writeHead(r.statusCode, r.headers); r.pipe(a) })
  on.on('error', () => { if (!a.headersSent) a.writeHead(502); a.end() })
  a.on('close', () => on.destroy())
  q.pipe(on)
}
const HOSTS = {
  [`${museum}.museum.test`]: pass(3001),
  'sutradhar.museum.test': pass(3002),
  'other.museum.test': (_q, a) => send(a, 'text/html; charset=utf-8', `<!doctype html><title>A stranger</title><iframe src="${site(museum)}/gallery?review="></iframe>`),
  'accounts.google.com': async (q, a) => {
    const u = new URL(q.url, 'https://accounts.google.com')
    if (u.pathname === '/gsi/client') return send(a, 'text/javascript', BUTTON)
    if (u.pathname !== '/word') return a.writeHead(404).end()
    send(a, 'text/plain', await new SignJWT({ email: OWNER, email_verified: true, name: 'An owner' }).setProtectedHeader({ alg: 'RS256', kid: 'one' }).setIssuer('https://accounts.google.com').setAudience(u.searchParams.get('for') ?? '').setSubject('1').setIssuedAt().setExpirationTime('10m').sign(privateKey))
  },
  'www.googleapis.com': (q, a) => (q.url === '/oauth2/v3/certs' ? send(a, 'application/json', keys) : a.writeHead(404).end()),
}
https.createServer({ key: fs.readFileSync(`${dir}/key.pem`), cert: fs.readFileSync(`${dir}/cert.pem`) }, (q, a) => { const h = HOSTS[(q.headers.host ?? '').replace(/:\d+$/, '')]; if (h) h(q, a); else a.writeHead(421).end() }).listen(443, '127.0.0.1', () => console.log('the names stand'))
