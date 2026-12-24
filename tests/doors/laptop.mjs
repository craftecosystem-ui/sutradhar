/**
 * `npm run local`, from a clean checkout, as somebody types it: `node tests/doors/laptop.mjs`. It signs in by the link, reads the
 * real content, publishes at a set time through the clock, is stopped hard and started again. Says how much memory it took.
 */
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'

const WIN = process.platform === 'win32', MB = 1024 * 1024, wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
assert.ok(!fs.existsSync('.next') && !fs.existsSync('.data') && !fs.existsSync('.env.local'), 'a clean checkout')
// what may lie on a laptop: it must not be used
fs.writeFileSync('.env.local', 'SUTRADHAR_USE_DATABASE=1\nDATABASE_URL=postgres://nobody@localhost:1/live\nMASTER_ADMIN_EMAILS=somebody@example.org\nSUTRADHAR_DEV_SIGNIN=1\nS3_BUCKET_CLAY=live\nS3_PUBLIC_BASE_URL_CLAY=https://live.example.org\n')

/** Memory of a program and all it has started, in bytes. */
function memory(root) {
  const rows = WIN
    ? [].concat(JSON.parse(execFileSync('powershell', ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,WorkingSetSize | ConvertTo-Json -Compress'], { maxBuffer: 64 * MB }))).map((p) => [p.ProcessId, p.ParentProcessId, Number(p.WorkingSetSize)])
    : execFileSync('ps', ['-eo', 'pid=,ppid=,rss=']).toString().trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number)).map(([a, b, c]) => [a, b, c * 1024])
  const mine = new Set([root])
  for (let n = 0; n !== mine.size;) { n = mine.size; for (const [pid, parent] of rows) if (mine.has(parent)) mine.add(pid) }
  return rows.filter(([pid]) => mine.has(pid)).reduce((n, r) => n + r[2], 0)
}
const most = { build: 0, prepare: 0, serve: 0 }, end = {}
async function start() {
  const began = Date.now()
  const p = spawn('npm run local', { shell: true, detached: !WIN, stdio: ['ignore', 'pipe', 'pipe'] }), s = { p, said: '', stage: 'prepare', on: true }
  for (const o of [p.stdout, p.stderr]) o.on('data', (d) => { s.said += d; process.stdout.write(d); s.stage = s.said.includes('Open this') ? 'serve' : s.said.includes('Preparing') || !s.said.includes('Building') ? 'prepare' : 'build' })
  s.watch = (async () => { while (s.on) { const stage = s.stage, m = memory(p.pid); most[stage] = Math.max(most[stage], m); end[stage] = m; await wait(WIN ? 1500 : 400) } })()
  for (let i = 0; !(s.link = /http:\/\/localhost:3401\/[\w-]+/.exec(s.said)?.[0]) || !s.said.includes('the clock goes'); i++) { if (p.exitCode !== null || i > 1800) { s.on = false; if (p.exitCode === null) await stop(s, true); throw new Error(`it did not start:\n${s.said}`) } await wait(500) }
  console.log(`ready after ${Math.round((Date.now() - began) / 1000)} s`)
  return s
}
async function stop(s, hard) {
  s.on = false; await s.watch
  const gone = new Promise((ok) => s.p.once('exit', ok))
  if (WIN) execFileSync('taskkill', ['/pid', String(s.p.pid), '/t', '/f']); else process.kill(-s.p.pid, hard ? 'SIGKILL' : 'SIGINT')
  await gone
  for (let i = 0; ; i++) { try { await fetch('http://localhost:3400/sutradhar/signin'); assert.ok(i < 40, 'it still answers') } catch (e) { if (e.code === 'ERR_ASSERTION') throw e; break } await wait(250) }
}
const HOST = 'http://localhost:3400', API = `${HOST}/sutradhar/api`
async function signIn(s) {
  assert.equal((await fetch('http://localhost:3401/wrong', { redirect: 'manual' })).status, 404)
  const r = await fetch(s.link, { redirect: 'manual' }); assert.deepEqual([r.status, r.headers.get('location')], [302, `${HOST}/sutradhar`])
  const cookie = r.headers.get('set-cookie').split(';')[0]
  return async (method, path, body) => { const a = await fetch(API + path, { method, headers: { cookie, ...(body ? { 'content-type': 'application/json', origin: HOST } : {}) }, body: body && JSON.stringify(body) }); return { status: a.status, body: await a.json() } }
}

let s = await start()
try {
  let ask = await signIn(s)
  const me = await ask('GET', '/me'); assert.equal(me.body.person.email, 'owner@example.org', JSON.stringify(me.body)); assert.ok(me.body.everywhere.includes('people'))
  assert.equal((await ask('POST', '/auth/dev', { email: 'owner@example.org' })).status, 404, 'the server itself has no such way in')
  assert.equal((await fetch(`${API}/me`)).status, 401)
  assert.ok((await fetch(`${HOST}/sutradhar`, { headers: { cookie: 'x=y' } })).status < 500)
  const own = JSON.parse(fs.readFileSync('museums/stone/content.json', 'utf8')).sculptures, work = own[0].id
  assert.equal((await ask('GET', '/museums/stone/records?type=sculptures&limit=200')).body.items.length, own.length, 'the real content')
  assert.ok((await ask('GET', '/museums/clay/files/options')).body.ready, 'files lie in a folder of this computer')
  // planned for a moment from now: nobody presses again
  const rec = (await ask('GET', `/museums/stone/records/sculptures/${work}`)).body, c = await ask('POST', '/museums/stone/changes', { edits: [{ type: 'sculptures', id: work, path: 'title', value: 'Said on the laptop', base: rec.base }] })
  assert.equal(c.status, 200, JSON.stringify(c.body))
  const ids = c.body.changes.map((x) => x.id)
  let k = await ask('POST', '/museums/stone/check', { ids }); for (let i = 0; !k.body.whole && i < 600; i++) { await wait(500); k = await ask('POST', '/museums/stone/check', { ids }) }
  assert.equal(k.body.ok, true, JSON.stringify(k.body.problems))
  assert.equal((await ask('POST', '/museums/stone/publish', { ids, digest: k.body.digest, at: new Date(Date.now() + 2000).toISOString() })).status, 200)
  const title = async () => (await ask('GET', `/museums/stone/records/sculptures/${work}`)).body.published.title
  for (let i = 0; (await title()) !== 'Said on the laptop'; i++) { assert.ok(i < 200, 'the clock published it'); await wait(1000) }
  // a second window
  const two = spawn('npm run local', { shell: true, stdio: ['ignore', 'pipe', 'pipe'] }); let no = ''; two.stderr.on('data', (d) => { no += d })
  assert.equal(await new Promise((ok) => two.once('exit', ok)), 1); assert.match(no, /runs? already/)
  // stopped in the middle, as when the laptop goes out
  await stop(s, true); s = await start(); ask = await signIn(s)
  assert.equal(await title(), 'Said on the laptop', 'what was published is still there')
  await wait(20_000); end.idle = memory(s.p.pid)
} finally { if (s.p.exitCode === null) await stop(s, false); fs.rmSync('.env.local') }

const mb = (n) => `${Math.round(n / MB)} MB`, table = `| ${process.platform}, Node ${process.version} | memory |\n|---|---|\n| building, at most | ${mb(most.build)} |\n| preparing, at most | ${mb(most.prepare)} |\n| running, at most (stone checked whole and published) | ${mb(most.serve)} |\n| running, after a new start, nobody asking | ${mb(end.idle)} |\n`
console.log(table)
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, table)
