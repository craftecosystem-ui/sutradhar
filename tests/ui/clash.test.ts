import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isMine, sayClash } from '../../src/ui/lib/clash'
import { newest, Outbox, sayState, type Answer, type Chain, type Edit } from '../../src/ui/lib/outbox'

const edit = (path: string, value: string, more: Partial<Edit> = {}): Edit => ({ museum: 'stone', type: 'piece', id: 'durga', path, value, base: 's1', ...more })
test('one’s own other window is not called somebody else', () => {
  assert.deepEqual([isMine([{ mine: true }]), isMine([{ mine: true }, {}]), isMine([]), isMine(undefined)], [true, false, false, false])
  assert.equal(sayClash([{ mine: true }]), 'You changed this in another window')
  assert.equal(sayClash([{}]), 'Somebody else changed this meanwhile')
})
test('the line of the state says the same', async () => {
  const o = new Outbox('p', null, async (): Promise<Answer> => ({ ok: false, kind: 'conflict', message: 'x', theirs: [{ mine: true } as never] }))
  o.put(edit('title', 'A'))
  await o.flush()
  o.stop()
  assert.equal(sayState({ ...o.state(), kept: true }, 0), 'You changed this in another window')
})
test('a window is never in conflict with itself: every save goes on top of its own last one', async () => {
  // a server that refuses whatever was not begun from the newest
  let now = 's1', n = 1
  const chain: Chain = new Map(), bad: string[] = []
  const take = (base: string) => { if (base !== now) bad.push(base + ' on ' + now); now = 's' + ++n; return now }
  let typed = false
  const o: Outbox = new Outbox('p', null, async (_m, edits): Promise<Answer> => {
    if (edits[0].id === 'first' && !typed) {
      typed = true
      // while another record is on its way, this window saves this one at once, as “Take away” and the lists do
      chain.set('stone//piece/durga|s1', take('s1'))
      return { ok: true, bases: { 'piece/first': 'f2' } }
    }
    return { ok: true, bases: { 'piece/durga': take(edits[0].base) } }
  }, 0, chain)
  o.put(edit('title', 'x', { id: 'first', base: 'f1' }))
  o.put(edit('title', 'A'))
  await o.flush()
  o.put(edit('year', '1200'))
  await o.flush()
  o.stop()
  assert.deepEqual([bad, o.state().edits.length, newest(chain, 'stone//piece/durga', 's1')], [[], 0, now])
})
