/**
 * `npm run local`: the built Sutradhar on this computer, with the museums' real content, its clock and a test owner. docs/LOCAL.md
 * says how it is used. It has a database of its own in .data/local and never opens another one, whatever .env.local says.
 */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'))
const PORT = Number(process.env.PORT) || 3400, DOOR = PORT + 1, DATA = '.data/local', OWNER = 'owner@example.org'
const stop = (m) => { console.error(`\n${m}\n`); process.exit(1) }
if (Number(process.versions.node.split('.')[0]) < 24) stop(`This needs Node 24; here is ${process.version}.`)
if (!fs.existsSync('node_modules/next')) stop('Type `npm ci` first.')

/** Next reads .env.local by itself, but not over what is set here. */
const env = { ...process.env, SUTRADHAR_LOCAL: '1', SUTRADHAR_LOCAL_CONTENT: 'real', SUTRADHAR_DATA: DATA, MASTER_ADMIN_EMAILS: OWNER, SUTRADHAR_USE_DATABASE: '0', SUTRADHAR_DEV_SIGNIN: '0', SUTRADHAR_DOORS: ' ', SUTRADHAR_ADDRESS: `http://localhost:${PORT}`, SUTRADHAR_SEAL: 'in its own file', NEXT_TELEMETRY_DISABLED: '1' }
for (const k of ['VERCEL', 'DATABASE_URL']) delete env[k]
let going
const run = (args, o = {}) => new Promise((ok, no) => {
  let said = ''
  going = spawn(process.execPath, args, { env, stdio: ['ignore', o.read ? 'pipe' : 'inherit', 'inherit'] })
  going.stdout?.on('data', (d) => { said += d })
  going.on('error', no); going.on('exit', (code) => (code === 0 ? ok(said) : no(new Error(`it ended with ${code}`))))
})
const NEXT = 'node_modules/next/dist/bin/next'

// the way in: a link that gives this browser the owner's session. Taking its port first also keeps a second start away from the database
const word = randomBytes(24).toString('base64url')
let session = ''
const door = http.createServer((q, a) => {
  const mine = q.method === 'GET' && session && q.url === `/${word}` && q.headers.host === `localhost:${DOOR}`
  a.writeHead(mine ? 302 : 404, { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', ...(mine ? { location: `http://localhost:${PORT}/sutradhar`, 'set-cookie': `sutradhar_session=${session}; Path=/sutradhar; HttpOnly; SameSite=Lax` } : {}) }); a.end()
})
const free = (server, port) => new Promise((ok) => server.once('error', () => ok(false)).listen(port, 'localhost', () => ok(true)))
if (!(await free(door, DOOR))) stop(`Port ${DOOR} is taken. Does Sutradhar run already in another window?`)
const probe = http.createServer()
if (!(await free(probe, PORT))) stop(`Port ${PORT} is taken by another program. Stop it, or set PORT to another number.`)
await new Promise((ok) => probe.close(ok))

// Ctrl+C reaches the server too: it ends first, then this
let ending = false
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { ending = true; if (going?.exitCode === null) going.kill(s); else process.exit(0) })

try {
  if (process.argv.includes('--build') || !fs.existsSync('.next/BUILD_ID')) { console.log('Building. This takes a few minutes, the first time and with --build only.'); await run([NEXT, 'build']) }
  else {
    const built = fs.statSync('.next/BUILD_ID').mtimeMs, newer = ['src', 'app', 'museums', 'public'].flatMap((d) => fs.readdirSync(d, { recursive: true }).map((f) => path.join(d, f))).concat('package-lock.json', 'next.config.ts').some((f) => fs.statSync(f).mtimeMs > built)
    if (newer) console.log('Some files are newer than the build. `npm run local -- --build` builds it again.')
  }
  fs.mkdirSync(DATA, { recursive: true })
  // locks what is entered here, such as a museum's key for agents: the same at every start
  const seal = `${DATA}/seal`
  if (!fs.existsSync(seal)) fs.writeFileSync(seal, randomBytes(32).toString('hex'), { mode: 0o600 })
  env.SUTRADHAR_SEAL = fs.readFileSync(seal, 'utf8').trim()
  console.log('Preparing the database of this computer.')
  session = /^session ([\w-]{43})$/m.exec(await run(['--import', 'tsx', '--conditions=react-server', 'src/server/dev/owner.ts'], { read: true }))?.[1] ?? stop('The test owner could not be signed in.')
  console.log(`\n  Open this, in this computer's browser:  http://localhost:${DOOR}/${word}\n  It signs you in as the test owner and goes on to http://localhost:${PORT}/sutradhar\n  To stop: Ctrl+C in this window.\n`)
  await run([NEXT, 'start', '-p', String(PORT), '-H', 'localhost'])
} catch (e) { if (!ending) { console.error(e.message); process.exitCode = 1 } }
door.closeAllConnections(); door.close()
