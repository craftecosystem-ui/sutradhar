import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, test } from 'node:test'
import { again, onAgain } from '../../src/ui/lib/again'
import { api } from '../../src/ui/lib/api'
import { pageOf, to } from '../../src/ui/lib/base'
import { doorOf } from '../../src/ui/lib/door'
import { inside } from '../../src/ui/screens/SignIn'

const real = globalThis.fetch
afterEach(() => {
  globalThis.fetch = real
})
test('an address and its page are the same thing seen from two sides', () => {
  assert.equal(to('/'), '/sutradhar')
  for (const p of ['/', '/account', '/m/clay/content']) assert.equal(pageOf(to(p)), p)
  assert.equal(pageOf('/sutradharx/m'), '/sutradharx/m')
})
test('a door is known by its exact origin only', () => {
  const doors = [{ museum: 'clay', origin: 'https://clay.example' }]
  assert.equal(doorOf(doors, 'https://clay.example'), 'clay')
  for (const o of ['', 'http://clay.example', 'https://clay.example.evil.example', 'https://clay.example:8443']) assert.equal(doorOf(doors, o), null)
  assert.equal(doorOf(undefined, 'https://clay.example'), null)
})
test('after signing in only a page of Sutradhar is opened, not the museum’s and not another site’s', () => {
  const o = 'https://clay.example'
  assert.equal(inside('/sutradhar/m/clay/content?type=x', o), '/sutradhar/m/clay/content?type=x')
  for (const bad of ['/', '/admin', '/sutradharx', '/sutradhar/../admin', '//evil.example/sutradhar', '/\\evil.example/sutradhar', 'https://evil.example/sutradhar', '/sutradhar/signin?to=/sutradhar', '/sutradhar/api/me']) assert.equal(inside(bad, o), '/sutradhar', bad)
})
test('a sign-in that is too old is asked for once, and the same request goes again', async () => {
  const sent: string[] = []
  let fresh = false
  globalThis.fetch = (async (u: string, i: RequestInit) => {
    sent.push(`${i.method} ${u} ${String(i.body)}`)
    return fresh ? Response.json({ ok: true }) : Response.json({ error: 'sign_in_again', message: 'Sign in again.' }, { status: 401 })
  }) as typeof fetch
  let asked = 0
  const stop = onAgain(async () => {
    asked++
    await new Promise((r) => setTimeout(r, 5))
    return (fresh = true)
  })
  await Promise.all([api('/people', { method: 'PUT', body: { a: 1 } }), api('/people', { method: 'PUT', body: { a: 2 } })])
  assert.equal(asked, 1)
  assert.equal(sent.length, 4)
  assert.ok(sent.every((s) => s.startsWith('PUT /sutradhar/api/people')))
  // refused again although signed in: it is said, not asked for ever
  fresh = false
  const stay = onAgain(async () => true)
  await assert.rejects(api('/people'), { status: 401 })
  stay()
  stop()
  assert.equal(await again(), false)
  await assert.rejects(api('/people'), { code: 'sign_in_again' })
})
test('no address in the screens forgets where Sutradhar lies', () => {
  const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.(tsx?|css)$/.test(e.name) ? [path.join(d, e.name)] : []))
  const wrong: string[] = []
  for (const f of [...files('src/ui'), ...files('app/sutradhar/(screens)'), 'app/layout.tsx', 'app/not-found.tsx'])
    fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      // "/" alone is the museum itself, and is meant where it stands beside the words "Back to the museum"
      const rest = l.replace(/<a (className="[^"]*" )?href="\/">Back to the museum<\/a>/, '')
      if (/(href=|src=|fetch\(|router\.\w+\(|assign\(|redirect\(|url\()\{?\s*['"`]\/(?!sutradhar)/.test(rest) || /window\.location\.origin \+/.test(rest)) wrong.push(`${f}:${i + 1} ${l.trim()}`)
    })
  assert.deepEqual(wrong, [])
})
