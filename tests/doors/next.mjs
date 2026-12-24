/**
 * The built Sutradhar behind a museum's address: `node tests/doors/next.mjs` after `npm run build`. A small server stands for
 * the museum and passes /sutradhar/* on, as its rewrite does. No database, no sign-in: what lies where, and what it says of itself.
 */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

// What the build would pack for a server: files read by name at run time are seen by no tool, so they are looked for here.
for (const route of ['sutradhar/api/[...path]', 'agent']) {
  const list = `.next/server/app/${route}/route.js.nft.json`, dir = path.dirname(list)
  const packed = new Set(JSON.parse(fs.readFileSync(list, 'utf8')).files.map((f) => path.relative('.', path.resolve(dir, f)).replaceAll('\\', '/')))
  for (const m of fs.readdirSync('museums')) for (const f of fs.readdirSync(`museums/${m}`)) if (/\.(json|mjs)$/.test(f)) assert.ok(packed.has(`museums/${m}/${f}`), `${route} would go out without museums/${m}/${f}`)
  assert.ok([...packed].some((f) => f.startsWith('node_modules/pg/')), `${route} would go out without pg`)
  const size = [...packed].reduce((n, f) => n + (fs.existsSync(f) ? fs.statSync(f).size : 0), 0) / 1e6
  console.log(`${route}: ${packed.size} files, ${Math.round(size)} MB`)
  assert.ok(size < 240, `${route} is too big for a function (250 MB)`)
}

const PORT = 3410, OWN = `http://localhost:${PORT}`
const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], { stdio: 'inherit', env: { ...process.env, SUTRADHAR_ADDRESS: 'https://sutradhar.example.org', SUTRADHAR_DOORS: 'stone=https://stone.example.org' } })
const museum = http.createServer((q, a) => {
  if (!q.url.startsWith('/sutradhar')) { a.writeHead(404); a.end('the museum has no such page'); return }
  q.pipe(http.request({ host: 'localhost', port: PORT, path: q.url, method: q.method, headers: { ...q.headers, host: `localhost:${PORT}`, 'x-forwarded-host': q.headers.host } }, (r) => { a.writeHead(r.statusCode, r.headers); r.pipe(a) }).on('error', () => { a.writeHead(502); a.end() }))
})
try {
  await new Promise((ok) => museum.listen(0, 'localhost', ok))
  const DOOR = `http://localhost:${museum.address().port}`, get = (u, o) => fetch(u, { redirect: 'manual', ...o })
  for (let i = 0; ; i++) { try { await get(OWN); break } catch (e) { if (i > 60) throw e; await new Promise((ok) => setTimeout(ok, 500)) } }

  const root = await get(OWN)
  assert.deepEqual([root.status, new URL(root.headers.get('location'), OWN).pathname], [307, '/sutradhar'], 'its own address leads in')
  for (const at of [OWN, DOOR]) for (const path of ['/sutradhar', '/sutradhar/signin', '/sutradhar/tell']) {
    const r = await get(at + path), html = await r.text()
    assert.equal(r.status, 200, at + path)
    assert.match(r.headers.get('cache-control'), /no-store/, `${path} is kept by nobody`)
    assert.equal(r.headers.get('x-frame-options'), 'DENY'); assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/)
    // everything a page loads lies under /sutradhar, or the museum would be asked for it
    const loads = [...html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'))
    assert.ok(loads.length > 2, 'it loads something')
    for (const u of new Set(loads)) { assert.match(u, /^\/sutradhar\//, u); assert.equal((await get(at + u)).status, 200, at + u) }
    const script = loads.find((u) => u.includes('/_next/static/'))
    assert.match((await get(at + script)).headers.get('cache-control'), /immutable/, 'its scripts may be kept')
  }
  const o = await get(`${DOOR}/sutradhar/api/auth/options`), b = await o.json()
  assert.deepEqual([o.status, o.headers.get('cache-control'), b.dev, b.address, b.doors], [200, 'private, no-store', false, 'https://sutradhar.example.org/sutradhar', [{ museum: 'stone', origin: 'https://stone.example.org' }]])
  const bad = await get(`${DOOR}/sutradhar/api/auth/signout`, { method: 'POST', headers: { origin: 'https://evil.example', 'x-forwarded-host': 'evil.example' } })
  assert.equal(bad.status, 403, 'another site')
  // for agents: at the root of its own address, and not through a museum
  for (const path of ['/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/agent', '/.well-known/oauth-authorization-server']) {
    const r = await get(OWN + path)
    assert.equal(r.status, 200, path); assert.ok(JSON.stringify(await r.json()).includes('https://sutradhar.example.org'))
    assert.equal((await get(DOOR + path)).status, 404)
  }
  assert.equal((await get(`${OWN}/api/auth/options`)).status, 404, 'the old place is empty')
  console.log('The doors hold: pages, scripts and API under /sutradhar on both addresses; agents only at our own.')
} finally { next.kill(); museum.closeAllConnections(); museum.close() }

/** And on somebody's own computer (SUTRADHAR_LOCAL): the clock goes by itself, in a database of its own, whatever DATABASE_URL says. */
const data = fs.mkdtempSync('.data-clock-')
const own = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT + 1)], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, SUTRADHAR_LOCAL: '1', SUTRADHAR_DATA: data, DATABASE_URL: 'postgres://nobody@localhost:1/nothing' } })
try {
  let said = ''
  await new Promise((ok, no) => {
    const late = setTimeout(() => no(new Error(`the clock did not go:\n${said}`)), 90_000)
    own.stdout.on('data', (d) => { said += d; process.stdout.write(d); if (said.includes('the clock goes')) { clearTimeout(late); ok() } })
  })
} finally { own.kill(); await new Promise((ok) => (own.exitCode !== null || own.signalCode ? ok() : own.once('exit', ok))); fs.rmSync(data, { recursive: true, force: true }) }
