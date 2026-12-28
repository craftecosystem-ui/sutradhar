/**
 * Sutradhar's settings on the server. Prints names only, never a value. Run from this folder, linked to the Vercel project
 * "sutradhar", with the aws and vercel command lines signed in.
 *
 *   node scripts/deploy/settings.mjs --check                      which names are where; changes nothing
 *   node scripts/deploy/settings.mjs SUTRADHAR_ADDRESS=https://…  everything, and this address
 *   node scripts/deploy/settings.mjs NAME …                       only these names
 *   node scripts/deploy/settings.mjs "SUTRADHAR_LOOK_ONLY=stone, metal"   opens the museums that are not named
 *   node scripts/deploy/settings.mjs "SUTRADHAR_MAIL_FROM=Sutradhar <no-reply@…>" SUTRADHAR_MAIL_REGION=ap-south-1   e-mails go out
 *   node scripts/deploy/settings.mjs "SUTRADHAR_DOORS=clay=https://…, hand-block=https://…"   each museum's own address, all of them each time
 *
 * Shared values come from the museums' own .env.local (values.mjs). SUTRADHAR_SEAL, CRON_SECRET and
 * SUTRADHAR_PREVIEW_SECRET are made here once, at random, and never made again: with another seal every key kept in the database
 * would be lost, and with another preview secret the museums, which have the same one, would show no drafts.
 */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { live } from './values.mjs'

const PATH = '/iit/sutradhar/', REGION = 'ap-south-1', PROJECT = 'sutradhar', LOOK_ONLY = '*, stone, metal'
const SHARED = ['DATABASE_URL', 'DATABASE_SSL', 'DATABASE_CA_CERT', 'DIRECT_DATABASE_URL', 'MASTER_ADMIN_EMAILS', 'GOOGLE_CLIENT_ID', 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'S3_ENDPOINT']
const STORES = ['stone', 'clay', 'hand-block', 'metal'].flatMap((m) => ['S3_BUCKET', 'S3_PREFIX', 'S3_PUBLIC_BASE_URL'].map((n) => ({ name: `${n}_${m.toUpperCase().replace('-', '_')}`, from: m, of: n })))
const MADE = ['SUTRADHAR_SEAL', 'CRON_SECRET', 'SUTRADHAR_PREVIEW_SECRET'], SAID = ['SUTRADHAR_ADDRESS', 'SUTRADHAR_LOOK_ONLY', 'SUTRADHAR_DOORS', 'SUTRADHAR_MAIL_FROM', 'SUTRADHAR_MAIL_REGION', 'SUTRADHAR_OPENAI_CHALLENGE']
/** Need not be there. */
const MAY_LACK = /^(SUTRADHAR_DOORS|SUTRADHAR_MAIL_FROM|SUTRADHAR_MAIL_REGION|SUTRADHAR_OPENAI_CHALLENGE|DATABASE_SSL|DATABASE_CA_CERT|S3_ENDPOINT|S3_PREFIX_.*)$/
/** For `npm run db:migrate` only: the running site never gets it. */
const NOT_ON_SITE = new Set(['DIRECT_DATABASE_URL'])
const ALL = [...SHARED.map((name) => ({ name, from: 'stone', of: name })), ...STORES, ...MADE.map((name) => ({ name, made: true })), ...SAID.map((name) => ({ name, said: true }))]

const args = process.argv.slice(2), check = args.includes('--check'), words = args.filter((a) => !a.startsWith('-'))
const given = new Map(words.filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1).trim()])), only = words.filter((a) => !a.includes('='))
const stop = (why) => { console.error(why); process.exit(1) }
for (const n of given.keys()) if (!SAID.includes(n)) stop(`Only ${SAID.join(', ')} may be written on the command line: other values would stay in its history.`)
for (const n of only) if (!ALL.some((x) => x.name === n)) stop(`There is no setting ${n}.`)
if (given.has('SUTRADHAR_ADDRESS') && !/^https:\/\/[a-z0-9.-]+$/.test(given.get('SUTRADHAR_ADDRESS'))) stop('SUTRADHAR_ADDRESS is https://… without a path.')
if (given.has('SUTRADHAR_LOOK_ONLY') && !/^[a-z0-9*, -]+$/.test(given.get('SUTRADHAR_LOOK_ONLY'))) stop('SUTRADHAR_LOOK_ONLY names museums, or *.')
if (given.get('SUTRADHAR_DOORS') && !given.get('SUTRADHAR_DOORS').split(',').every((d) => /^\s*(stone|clay|hand-block|metal)=https:\/\/[a-z0-9.-]+\s*$/.test(d))) stop('SUTRADHAR_DOORS is museum=https://…, museum=https://…, each address without a path.')
if (given.get('SUTRADHAR_MAIL_FROM') && !/^([\w .-]+ <[^\s<>@]+@[a-z0-9.-]+>|[^\s<>@]+@[a-z0-9.-]+)$/.test(given.get('SUTRADHAR_MAIL_FROM'))) stop('SUTRADHAR_MAIL_FROM is an address, or “Name <address>”.')
if (given.get('SUTRADHAR_MAIL_REGION') && !/^[a-z]{2}(-[a-z]+)+-\d$/.test(given.get('SUTRADHAR_MAIL_REGION'))) stop('SUTRADHAR_MAIL_REGION is a region of Amazon, such as ap-south-1.')
if (given.get('SUTRADHAR_OPENAI_CHALLENGE') && !/^[\x21-\x7e]{1,500}$/.test(given.get('SUTRADHAR_OPENAI_CHALLENGE'))) stop('SUTRADHAR_OPENAI_CHALLENGE is the one word the directory gives.')

const env = { ...process.env, MSYS_NO_PATHCONV: '1' }
function run(cmd, a, input) {
  const r = spawnSync(cmd, a, { input, env, encoding: 'utf8', shell: cmd === 'vercel' && process.platform === 'win32' })
  if (r.error || r.status !== 0) {
    // only the kind of error: a command line's own words may hold what it was given
    const code = /\((\w+)\) when calling/.exec(r.stderr ?? '')?.[1]
    throw Object.assign(new Error(`${cmd} ${a[0]} ${a[1] ?? ''} failed (${code ?? r.error?.code ?? r.status})`), { code })
  }
  return r.stdout
}
const linked = () => { try { return JSON.parse(fs.readFileSync('.vercel/project.json', 'utf8')).projectName } catch { return undefined } }
if (linked() !== PROJECT) stop(`This folder is not linked to the Vercel project "${PROJECT}": npx vercel link --project ${PROJECT}`)

const inStore = new Set(JSON.parse(run('aws', ['ssm', 'get-parameters-by-path', '--path', PATH.slice(0, -1), '--region', REGION, '--query', 'Parameters[].Name', '--output', 'json'])).map((n) => n.slice(PATH.length)))
const onSite = new Set(run('vercel', ['env', 'ls', 'production']).split('\n').map((l) => l.trim().split(/\s/)[0]))
const stored = (n) => run('aws', ['ssm', 'get-parameter', '--name', PATH + n, '--with-decryption', '--region', REGION, '--query', 'Parameter.Value', '--output', 'text']).replace(/\r?\n$/, '')

const list = ALL.filter((x) => (only.length || given.size ? only.includes(x.name) || given.has(x.name) || (!only.length && given.has('SUTRADHAR_ADDRESS')) : true))
if (check) {
  let lacks = 0
  for (const x of list) {
    const from = x.from ? live(x.from, x.of) : null, no = [from && !from.as && `${x.from}'s .env.local`, !inStore.has(x.name) && 'Parameter Store', !NOT_ON_SITE.has(x.name) && !onSite.has(x.name) && 'Vercel'].filter(Boolean)
    const free = MAY_LACK.test(x.name) && !from?.as
    if (no.length && !free) lacks++
    console.log(`${no.length ? (free ? 'empty   ' : 'missing ') : 'ok      '} ${x.name}${from?.as ? ` (${x.from}: ${from.as})` : ''}${no.length ? `: ${free ? (x.name === 'SUTRADHAR_DOORS' ? 'nobody can work here from a museum’s own address' : x.name === 'SUTRADHAR_OPENAI_CHALLENGE' ? 'needed only while ChatGPT’s directory proves the address' : x.said ? 'without a sender no e-mail goes out; without a region AWS_REGION is used' : 'the museum itself has none; right only if it runs without it') : no.join(', ')}` : ''}`)
  }
  for (const m of ['clay', 'hand-block', 'metal']) for (const n of ['S3_BUCKET', 'S3_PUBLIC_BASE_URL']) { const a = live('stone', n).value, b = live(m, n).value; if (a && b) console.log(`${a === b ? 'ok      ' : 'LOOK    '} ${m} and stone have ${a === b ? 'the same' : 'another'} ${n} (the museums' docs say: the same)`) }
  process.exit(lacks ? 1 : 0)
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sutradhar-')), file = path.join(tmp, 'v.json')
const keep = (name, value, overwrite) => {
  fs.writeFileSync(file, JSON.stringify({ Name: PATH + name, Value: value, Type: 'SecureString', Overwrite: overwrite }), { mode: 0o600 })
  run('aws', ['ssm', 'put-parameter', '--region', REGION, '--cli-input-json', `file://${file.replace(/\\/g, '/')}`])
}
let failed = 0
try {
  for (const x of list) {
    let value, said = ''
    if (x.made) {
      if (inStore.has(x.name)) { value = stored(x.name); said = 'kept as it was' }
      else if (onSite.has(x.name)) { console.log(`STOPPED  ${x.name}: it is on Vercel and not in Parameter Store. A new one would lock out what was made with it.`); failed++; continue }
      // Overwrite false: should somebody make one at the same moment, this ends here
      else { value = randomBytes(48).toString('base64url'); keep(x.name, value, false); said = 'made now' }
    } else if (x.said) {
      if (given.has(x.name)) { value = given.get(x.name); if (value) keep(x.name, value, true) }
      else if (inStore.has(x.name)) { value = stored(x.name); said = 'kept as it was' }
      else if (x.name === 'SUTRADHAR_LOOK_ONLY') { value = LOOK_ONLY; keep(x.name, value, true); said = 'every museum' }
      if (!value) { console.log(`skipped  ${x.name}: nothing was given`); if (x.name === 'SUTRADHAR_ADDRESS') failed++; continue }
    } else {
      const from = live(x.from, x.of)
      value = from.value; said = `from ${x.from}: ${from.as}`
      if (!value) { const free = MAY_LACK.test(x.name); console.log(`${free ? 'empty   ' : 'MISSING '} ${x.name}: not in ${x.from}'s .env.local`); if (!free) failed++; continue }
      keep(x.name, value, true)
    }
    if (!NOT_ON_SITE.has(x.name)) run('vercel', ['env', 'add', x.name, 'production', '--force', '--sensitive'], value)
    console.log(`set      ${x.name}: Parameter Store${NOT_ON_SITE.has(x.name) ? '' : ', Vercel'}${said ? ` (${said})` : ''}`)
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }) }
console.log('A deployment that is running keeps the settings it was made with: deploy again for these to count.')
process.exit(failed ? 1 : 0)
