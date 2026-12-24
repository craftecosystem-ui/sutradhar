import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import type { Hit } from '../../src/shared/types'
import { hitHref } from '../../src/ui/lib/hits'

const SCREEN = { room: 'Plan', file: 'Files', task: 'Tasks', point: 'Review', setting: 'Settings' } as const
test('what is found opens with an address its screen really reads', () => {
  for (const [kind, screen] of Object.entries(SCREEN)) {
    const u = new URL(hitHref({ kind: kind as Hit['kind'], museum: 'a b', type: null, id: 'x/y' }), 'http://x')
    const [name, value] = [...u.searchParams][0]
    assert.equal(value, 'x/y')
    assert.ok(u.pathname.startsWith('/sutradhar/m/a%20b/'))
    assert.ok(fs.readFileSync(`src/ui/screens/${screen}.tsx`, 'utf8').includes(`url.get('${name}')`), `${screen} does not read “${name}”`)
  }
})
