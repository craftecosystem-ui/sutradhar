/** Every address of the server can be the first one loaded after a start: files that need each other must not fall over it. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

for (const file of ['src/server/api/handle.ts', 'src/server/agent/tools.ts', 'src/server/agent/own.ts', 'src/server/agent/oauth.ts', 'src/server/museum/work.ts', 'src/server/museum/clock.ts']) test(`${file} loads by itself`, () => {
  const r = spawnSync(process.execPath, ['--conditions=react-server', '--import', 'tsx', '--input-type=module', '-e', `await import('./${file}')`], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr.slice(0, 800))
})
