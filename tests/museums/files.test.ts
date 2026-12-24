/** What lies under museums/ can be read by everybody who needs it: the server, the screens, an import. */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { Manifest } from '../../src/shared/manifest'

const DIR = new URL('../../museums/', import.meta.url)
const files = readdirSync(DIR, { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/'))

test('every JSON file is JSON, and every manifest is a manifest', () => {
  const json = files.filter((f) => f.endsWith('.json'))
  assert.ok(json.length >= 3)
  for (const f of json) {
    const read = (): unknown => JSON.parse(readFileSync(new URL(f, DIR), 'utf8'))
    assert.doesNotThrow(read, f)
    if (f.endsWith('manifest.json')) assert.equal(Manifest.parse(read()).id, f.split('/')[0])
  }
})

test('what is undefined is left out, as JSON.stringify leaves it out', async () => {
  const at = '../../scripts/museums/make.mjs'
  const { print } = (await import(at)) as { print: (v: unknown) => string }
  const long = 'x'.repeat(200)
  const v = { a: undefined, b: [1, { c: undefined, d: long }], e: { f: undefined }, g: long }
  assert.deepEqual(JSON.parse(print(v)), JSON.parse(JSON.stringify(v)))
})
