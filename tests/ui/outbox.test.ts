import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Outbox, sayState, type Answer, type Edit, type Shelf } from '../../src/ui/lib/outbox'

class Mem implements Shelf {
  m = new Map<string, string>()
  full = false
  getItem = (k: string) => this.m.get(k) ?? null
  setItem = (k: string, v: string) => {
    if (this.full) throw new Error('full')
    this.m.set(k, v)
  }
  removeItem = (k: string) => void this.m.delete(k)
  key = (i: number) => [...this.m.keys()][i] ?? null
  get length() {
    return this.m.size
  }
}
const edit = (path: string, value: string | number, more: Partial<Edit> = {}): Edit => ({ museum: 'stone', type: 'piece', id: 'durga', path, value, base: 's1', ...more })
function box(answers: (Answer | (() => Promise<Answer>))[], shelf: Shelf = new Mem(), person = 'p1') {
  const sent: { museum: string; edits: Edit[] }[] = []
  const o = new Outbox(person, shelf, async (museum, edits) => {
    sent.push({ museum, edits })
    const a = answers.shift() ?? { ok: true }
    return typeof a === 'function' ? a() : a
  })
  return { o, sent, shelf }
}

test('an edit is in the browser before it is sent, and leaves it when the server has it', async () => {
  const shelf = new Mem()
  const { o, sent } = box([], shelf)
  o.put(edit('title', 'Durga'))
  assert.equal(shelf.length, 1)
  await o.flush()
  o.stop()
  assert.equal(shelf.length, 0)
  assert.deepEqual(sent, [{ museum: 'stone', edits: [edit('title', 'Durga')] }])
  assert.equal(sayState(o.state(), 1), '1 change, kept as a draft')
})

test('a reload loses nothing, also in the middle of sending', async () => {
  const shelf = new Mem()
  const { o } = box([() => new Promise<Answer>(() => undefined)], shelf)
  o.put(edit('title', 'Durga'))
  void o.flush()
  await new Promise((r) => setImmediate(r))
  o.stop()
  const { o: later, sent } = box([], shelf)
  assert.equal(later.state().edits[0].state, 'waiting')
  await later.flush()
  later.stop()
  assert.equal(sent[0].edits[0].value, 'Durga')
})

test('a dropped line keeps the edit and says so', async () => {
  const { o } = box([{ ok: false, kind: 'lost' }])
  o.put(edit('title', 'Durga'))
  await o.flush()
  o.stop()
  assert.equal(o.state().edits[0].state, 'waiting')
  assert.match(sayState(o.state(), 0), /No connection.*kept in this browser/)
  await o.flush()
  o.stop()
  assert.equal(o.state().edits.length, 0)
})

test('what is typed while the older text travels is sent afterwards, not forgotten', async () => {
  let go: (a: Answer) => void = () => undefined
  const { o, sent } = box([() => new Promise<Answer>((r) => (go = r))])
  o.put(edit('title', 'Dur'))
  const first = o.flush()
  await new Promise((r) => setImmediate(r))
  o.put(edit('title', 'Durga'))
  go({ ok: true })
  await first
  assert.equal(o.state().edits[0].value, 'Durga')
  await o.flush()
  o.stop()
  assert.deepEqual(sent.map((s) => s.edits[0].value), ['Dur', 'Durga'])
})

test('our own save is no conflict: later edits carry the stamp it gave', async () => {
  const { o, sent } = box([{ ok: true, bases: { 'piece/durga': 's2' } }, { ok: true, bases: { 'piece/durga': 's3' } }])
  o.put(edit('title', 'a'))
  await o.flush()
  o.put(edit('title', 'b')) // the page still holds s1
  await o.flush()
  o.put(edit('title', 'c'))
  await o.flush()
  o.stop()
  assert.deepEqual(sent.map((s) => s.edits[0].base), ['s1', 's2', 's3'])
})

test('two museums and two records never travel in one request', async () => {
  const { o, sent } = box([])
  o.put(edit('title', 'a'))
  o.put(edit('title', 'b', { museum: 'clay' }))
  o.put(edit('title', 'c', { id: 'marcus' }))
  await o.flush()
  o.stop()
  assert.deepEqual(sent.map((s) => [s.museum, s.edits.length]), [['stone', 1], ['clay', 1], ['stone', 1]])
})

test('one person’s edits are never sent as another', () => {
  const shelf = new Mem()
  const { o } = box([], shelf, 'p1')
  o.put(edit('title', 'mine'))
  o.stop()
  assert.equal(box([], shelf, 'p2').o.state().edits.length, 0)
  assert.equal(box([], shelf, 'p1').o.state().edits.length, 1)
})

test('a conflict waits for a decision; "mine" goes again on the new stamp, "theirs" forgets mine', async () => {
  const clash: Answer = { ok: false, kind: 'conflict', message: 'x', theirs: [] }
  const a = box([clash])
  a.o.put(edit('title', 'M'))
  await a.o.flush()
  await a.o.flush()
  assert.equal(a.sent.length, 1, 'not sent again by itself')
  a.o.settle(edit('title', 'M'), 'mine', 's2')
  await a.o.flush()
  a.o.stop()
  assert.equal(a.sent[1].edits[0].base, 's2')
  const b = box([clash])
  b.o.put(edit('title', 'M'))
  await b.o.flush()
  b.o.settle(edit('title', 'M'), 'theirs', 's2')
  b.o.stop()
  assert.equal(b.o.state().edits.length, 0)
  assert.equal(b.shelf.length, 0)
})

test('one refused field does not hold up the others of the record', async () => {
  const { o, sent } = box([{ ok: false, kind: 'refused', field: 'height', message: 'Too high.' }])
  o.put(edit('title', 'Durga'))
  o.put(edit('height', 99))
  await o.flush()
  await o.flush()
  o.stop()
  assert.deepEqual(sent[1].edits.map((e) => e.path), ['title'])
  assert.deepEqual(o.state().edits.map((e) => [e.path, e.state, e.message]), [['height', 'refused', 'Too high.']])
})

test('a browser that cannot keep anything says so', () => {
  const shelf = new Mem()
  shelf.full = true
  const { o } = box([], shelf)
  o.put(edit('title', 'Durga'))
  o.stop()
  assert.match(sayState(o.state(), 0), /cannot keep/)
})
