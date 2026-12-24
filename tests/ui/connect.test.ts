import assert from 'node:assert/strict'
import { test } from 'node:test'
import { levels } from '../../src/ui/lib/connect'

test('an agent is offered only what it asked for, and reading always', () => {
  const l = (...s: Parameters<typeof levels>[0][number][]) => levels(s).map((x) => [x.id, x.scopes.join()])
  assert.deepEqual(l('read'), [['read', 'read']])
  assert.deepEqual(l('read', 'propose', 'draft'), [['read', 'read'], ['propose', 'read,propose'], ['draft', 'read,propose,draft']])
  assert.deepEqual(l('read', 'draft'), [['read', 'read'], ['draft', 'read,draft']])
})
