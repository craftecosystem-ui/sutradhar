/** scripts/deploy/settings.mjs against stand-ins for `aws` and `vercel`, with invented values: no value is ever printed, and the seal is made once. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

// a program without .exe cannot be put in the way of `aws` on Windows
test('settings: everything arrives, the seal and the word are made once, and no value is printed', { skip: process.platform === 'win32' }, () => {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'settings-')), at = path.join(top, 'sutradhar'), bin = path.join(top, 'bin'), held = path.join(top, 'held.json')
  try {
    fs.cpSync('scripts/deploy', path.join(at, 'scripts/deploy'), { recursive: true }); fs.mkdirSync(path.join(at, '.vercel')); fs.mkdirSync(bin)
    fs.writeFileSync(path.join(at, '.vercel/project.json'), '{"projectName":"sutradhar"}'); fs.writeFileSync(held, '{"aws":{},"vercel":{}}')
    const secret = (m: string, n: string) => `VALUE-${m}-${n}`
    const put = (dir: string, m: string, names: string[]) => { fs.mkdirSync(path.join(top, dir), { recursive: true }); fs.writeFileSync(path.join(top, dir, '.env.local'), names.map((n) => `${n}="${secret(m, n)}"`).join('\n')) }
    const S3 = ['S3_BUCKET', 'S3_PREFIX', 'S3_PUBLIC_BASE_URL']
    put('virtual-walkthrough-stone', 'stone', ['DATABASE_URL', 'DIRECT_DATABASE_URL', 'MASTER_ADMIN_EMAILS', 'GOOGLE_CLIENT_ID', 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', ...S3].map((n) => `LIVE_${n}`))
    put('virtual-walkthrough-clay', 'clay', S3.map((n) => `REMOTE_${n}`)); put('virtual-walkthrough', 'cloth', S3); put('virtual-walkthrough-metal/museum', 'metal', S3.map((n) => `LIVE_${n}`))
    const stub = (name: string, code: string) => fs.writeFileSync(path.join(bin, name), `#!${process.execPath}\nconst fs = require('fs'), a = process.argv.slice(2), H = ${JSON.stringify(held)}, h = JSON.parse(fs.readFileSync(H)), save = () => fs.writeFileSync(H, JSON.stringify(h)), after = (k) => a[a.indexOf(k) + 1]\n${code}`, { mode: 0o755 })
    stub('aws', `if (a[1] === 'get-parameters-by-path') console.log(JSON.stringify(Object.keys(h.aws)))
else if (a[1] === 'get-parameter') console.log(h.aws[after('--name')])
else { const v = JSON.parse(fs.readFileSync(after('--cli-input-json').slice(7))); if (h.aws[v.Name] && !v.Overwrite) process.exit(3); h.aws[v.Name] = v.Value; save() }`)
    stub('vercel', `if (a[1] === 'ls') console.log(Object.keys(h.vercel).map((n) => ' ' + n + '  Encrypted').join('\\n'))
else { h.vercel[a[2]] = fs.readFileSync(0, 'utf8'); save() }`)
    const run = (...a: string[]) => { const r = spawnSync(process.execPath, ['scripts/deploy/settings.mjs', ...a], { cwd: at, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }, encoding: 'utf8' }); return { status: r.status, said: r.stdout + r.stderr } }
    const now = () => JSON.parse(fs.readFileSync(held, 'utf8')) as Record<'aws' | 'vercel', Record<string, string>>
    const quiet = (said: string) => { const h = now(); for (const v of [...Object.values(h.aws), ...Object.values(h.vercel)]) if (v.length > 20) assert.ok(!said.includes(v), 'a value was printed'); assert.doesNotMatch(said, /VALUE-/) }

    const before = run('--check'); assert.equal(before.status, 1); quiet(before.said); assert.deepEqual(now(), { aws: {}, vercel: {} }, 'a check changes nothing')
    const first = run('SUTRADHAR_ADDRESS=https://sutradhar.example.org'); assert.equal(first.status, 0, first.said); quiet(first.said)
    const h = now(), P = '/iit/sutradhar/'
    assert.equal(h.vercel.DATABASE_URL, secret('stone', 'LIVE_DATABASE_URL')); assert.equal(h.vercel.S3_PREFIX_CLAY, secret('clay', 'REMOTE_S3_PREFIX')); assert.equal(h.vercel.S3_BUCKET_HAND_BLOCK, secret('cloth', 'S3_BUCKET')); assert.equal(h.vercel.S3_PREFIX_METAL, secret('metal', 'LIVE_S3_PREFIX'))
    assert.equal(h.vercel.SUTRADHAR_LOOK_ONLY, '*, stone, metal'); assert.equal(h.vercel.SUTRADHAR_ADDRESS, 'https://sutradhar.example.org')
    assert.ok(h.aws[`${P}DIRECT_DATABASE_URL`]); assert.equal(h.vercel.DIRECT_DATABASE_URL, undefined, 'the site never gets the direct address')
    assert.ok(h.vercel.SUTRADHAR_SEAL.length >= 32); assert.notEqual(h.vercel.SUTRADHAR_SEAL, h.vercel.CRON_SECRET)
    assert.equal(run('--check').status, 0)
    assert.equal(run('SUTRADHAR_LOOK_ONLY=stone, metal').status, 0); assert.equal(now().vercel.SUTRADHAR_LOOK_ONLY, 'stone, metal')
    assert.equal(h.vercel.SUTRADHAR_DOORS, undefined, 'no museum’s address before somebody says one')
    for (const no of ['clay', 'clay=http://a.example.org', 'clay=https://a.example.org/x', 'clay=https://a.example.org,', 'other=https://a.example.org']) assert.equal(run(`SUTRADHAR_DOORS=${no}`).status, 1, no)
    const doors = 'clay=https://clay.example.org, hand-block=https://cloth.example.org'; assert.equal(run(`SUTRADHAR_DOORS=${doors}`).status, 0); assert.equal(now().vercel.SUTRADHAR_DOORS, doors)
    const again = run(); assert.equal(again.status, 0, again.said); quiet(again.said)
    for (const n of ['SUTRADHAR_SEAL', 'CRON_SECRET', 'SUTRADHAR_PREVIEW_SECRET']) assert.deepEqual([now().aws[P + n], now().vercel[n]], [h.aws[P + n], h.vercel[n]], `${n} stays`)
    assert.equal(now().vercel.SUTRADHAR_LOOK_ONLY, 'stone, metal', 'what was opened stays open'); assert.equal(now().vercel.SUTRADHAR_DOORS, doors)
    // the seal is on the site and the store has lost it: nobody makes another
    const lost = now(); delete lost.aws[`${P}SUTRADHAR_SEAL`]; fs.writeFileSync(held, JSON.stringify(lost))
    assert.equal(run('SUTRADHAR_SEAL').status, 1); assert.equal(now().vercel.SUTRADHAR_SEAL, h.vercel.SUTRADHAR_SEAL)
    assert.equal(run('SUTRADHAR_OPENAI_CHALLENGE=a word').status, 1); assert.equal(run('SUTRADHAR_OPENAI_CHALLENGE=a-word').status, 0); assert.equal(now().vercel.SUTRADHAR_OPENAI_CHALLENGE, 'a-word')
    assert.equal(run('DATABASE_URL=postgres://x').status, 1, 'no secret on the command line')
    fs.writeFileSync(path.join(at, '.vercel/project.json'), '{"projectName":"carved-mountain"}'); assert.equal(run().status, 1, 'another project’s folder')
  } finally { fs.rmSync(top, { recursive: true, force: true }) }
})
