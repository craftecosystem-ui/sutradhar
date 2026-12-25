import assert from 'node:assert/strict'
import { test } from 'node:test'
import { namedIn, placeOf } from '../../src/ui/lib/remarks'

test('an address with an @ before it names somebody; one without does not', () => {
  assert.deepEqual(namedIn('@Meera@example.org, please look with @ravi@example.org. And @ravi@example.org again.'), ['meera@example.org', 'ravi@example.org'])
  assert.deepEqual(namedIn('Write to meera@example.org, at 5 @ home, or @meera'), [])
})
test('a remark leads to the place where it stands', () => {
  const at = { museum: 'clay', type: null, exhibition: null, id_of: 'a/b' }
  assert.match(placeOf({ ...at, kind: 'record', type: 'works' }), /clay\/content\?type=works&open=%2Fa%2Fb$/)
  assert.match(placeOf({ ...at, kind: 'task' }), /clay\/tasks\?id=a%2Fb$/)
  assert.match(placeOf({ ...at, kind: 'point' }), /clay\/review\?point=a%2Fb$/)
})
