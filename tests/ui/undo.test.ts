import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Batch } from '../../src/shared/types'
import { undoPublication } from '../../src/ui/lib/undo'

const b = (number: number, state = 'published', exhibition: string | null = null) => ({ number, state, exhibition, checking: false, failure: null }) as unknown as Batch
function museum(pages: Batch[][]) {
  const sent: string[] = []
  const ask = (async (to: string, how?: { method?: string }) => {
    const u = new URL(to, 'http://x'), i = Number(u.searchParams.get('cursor') ?? 0)
    if (how?.method === 'POST') { sent.push(u.pathname.split('/museums/')[1] + u.search); return b(99) }
    return { items: pages[i], next: i + 1 < pages.length ? String(i + 1) : null }
  }) as unknown as Parameters<typeof undoPublication>[2]
  return { sent, undo: (n: number) => undoPublication('stone', n, ask, async (_, x) => x) }
}
test('undoing the last publication puts back the published one before it, of the same exhibition', async () => {
  const m = museum([[b(7, 'published', 'monsoon'), b(6, 'cancelled'), b(5, 'failed')], [b(4)]]); await m.undo(7)
  assert.deepEqual(m.sent, ['stone/batches/4/back?exhibition=monsoon'])
})
test('undoing the first one puts back what was there before it', async () => {
  const m = museum([[b(1)]]); await m.undo(1); assert.deepEqual(m.sent, ['stone/batches/0/back'])
})
test('nothing is undone when somebody has published since', async () => {
  const m = museum([[b(8), b(7)]]); await assert.rejects(m.undo(7), /something was published after/); assert.deepEqual(m.sent, [])
})
