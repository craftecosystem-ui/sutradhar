import assert from 'node:assert/strict'
import { test } from 'node:test'
import { outside } from './look/outside.mjs'

test('the browser test sees an address that forgot /sutradhar, and nothing else', () => {
  const at = (p: string, doc = false) => outside('http://localhost:3401' + p, 'http://localhost:3401', doc)
  assert.equal(at('/fonts/a.woff2'), '/fonts/a.woff2')
  assert.equal(at('/api/me'), '/api/me')
  assert.equal(at('/sutradharx/a'), '/sutradharx/a')
  for (const p of ['/sutradhar', '/sutradhar/api/me', '/sutradhar/_next/a.js', '/oauth/register']) assert.equal(at(p), null)
  assert.equal(at('/', true), null)
  assert.equal(outside('blob:http://localhost:3401/x', 'http://localhost:3401', false), null)
  assert.equal(outside('https://elsewhere.example/a', 'http://localhost:3401', false), null)
})
