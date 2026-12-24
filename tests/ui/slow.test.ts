import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Batch, CheckAnswer } from '../../src/shared/types'
import { outcome, settled, wholeCheck } from '../../src/ui/lib/slow'

const now = async () => undefined
const answers = (list: unknown[]) => { let i = 0; const f = async () => list[Math.min(i++, list.length - 1)]; return Object.assign(f as never, { times: () => i }) }
const c = (o: object) => ({ whole: true, ok: true, problems: [], ...o }) as unknown as CheckAnswer
const b = (o: object) => ({ number: 7, state: 'planned', checking: false, failure: null, ...o }) as unknown as Batch

test('a check is asked until it is whole, and not longer once something blocks', async () => {
  const seen: boolean[] = []
  assert.equal((await wholeCheck('stone', {}, (a) => seen.push(a.whole), answers([c({ whole: false }), c({ whole: false }), c({ digest: 'x' })]), now)).digest, 'x')
  assert.deepEqual(seen, [false, false])
  const f = answers([c({ whole: false, ok: false })])
  assert.equal((await wholeCheck('stone', {}, undefined, f, now)).ok, false)
  assert.equal((f as unknown as { times: () => number }).times(), 1)
})
test('a publication being checked is followed to its end, and a failure is said as one', async () => {
  const end = await settled('stone', b({ checking: true }), answers([{ items: [b({ checking: true })] }, { items: [b({ state: 'failed', failure: 'The nave is blocked.' })] }]), now)
  assert.deepEqual(outcome(end), { text: 'Publication 7 did not go out. The nave is blocked.', bad: true })
  assert.equal(outcome(b({ state: 'published' })).bad, false)
  assert.equal(outcome(await settled('stone', b({ checking: true }), answers([{ items: [] }]), now)).bad, false)
})
