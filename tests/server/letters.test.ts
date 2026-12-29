/** Every letter as it is read: no address torn inside a word, none written out in the news, and in the text each alone on its line. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { admitted, changed, forgotten, invitation, news, secondStep, shownAddress, wanted } from '../../src/server/letters'

process.env.SUTRADHAR_ADDRESS = 'https://sutradhar-museums.vercel.app'
const HOME = 'https://sutradhar-museums.vercel.app/sutradhar', LINK = `${HOME}/set-password#${'aB3-_xYz9'.repeat(5).slice(0, 43)}`, TO = 'curator@example.org', BY = 'owner@example.org'
const bell = { id: 'metal', name: 'The Great Bell', lines: ['Something breaks at visitors: 25 faults in a day <b>', 'Published 2 records (owner@example.org)'] }, hill = { id: 'stone', name: 'The Carved Mountain', lines: ['3 new comments'] }
const DOOR = [invitation(TO, BY, 'You may edit.', LINK), invitation(TO, BY, 'You may edit.', null), forgotten(TO, BY, LINK), changed(TO, null, 'today'), secondStep(TO, 'recovery', 2), secondStep(TO, 'taken', 0, BY), wanted(TO, 'a@example.org', 'Please'), admitted(TO, BY, 'You may read.')]
const NEWS = [news(TO, [bell]), news(TO, [bell, hill])], plain = (h: string) => h.replace(/<[^>]*>/g, '').replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
const body = (h: string) => h.slice(h.indexOf('<body'))

test('no letter shows an address torn inside a word', () => {
  for (const l of [...DOOR, ...NEWS]) assert.ok(!/word-break|break-all|overflow-wrap:anywhere/.test(l.html!), l.subject)
  for (const l of DOOR) {
    const a = /into your browser:<br>(<a .*?<\/a>)/.exec(l.html!)![1], to = plain(/href="([^"]*)"/.exec(a)![1]), parts = a.replace(/^<a [^>]*>|<\/a>$/g, '').split('<wbr>')
    assert.equal(plain(a), to, 'what is read is where it leads'); assert.equal(parts[0], `<span style="white-space:nowrap">${parts[0].replace(/<[^>]*>/g, '')}</span>`); assert.equal(plain(parts[0]), 'https://sutradhar-museums.vercel.app/')
    for (const [i, p] of parts.entries()) { if (i < parts.length - 1) assert.match(plain(p), /[/#]$/, l.subject); assert.ok(p.includes('white-space:nowrap') || plain(p).length > 40, 'only the secret of a link may break') }
  }
  assert.equal(plain(shownAddress('https://a.example/b/?c=<d>&e')), 'https://a.example/b/?c=<d>&e')
})

test('in the text an address stands alone on its line', () => {
  for (const l of [...DOOR, ...NEWS]) { const lines = l.text.split('\n').filter((x) => x.includes('://')); assert.ok(lines.length, l.subject); for (const x of lines) assert.match(x, /^https:\/\/\S+$/, l.subject) }
})

test('the news: a part and one button for each museum, and no address written out', () => {
  for (const [l, of] of [[NEWS[0], [bell]], [NEWS[1], [bell, hill]]] as const) {
    assert.ok(!/https?:|vercel/.test(plain(body(l.html!))), plain(body(l.html!)))
    assert.deepEqual([...l.html!.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1]), of.map((m) => m.name)); assert.equal(l.html!.match(/<li /g)!.length, of.flatMap((m) => m.lines as string[]).length)
    assert.deepEqual([...l.html!.matchAll(/<a href="([^"]*)"[^>]*>(Open [^<]*)<\/a>/g)].map((x) => [plain(x[1]), x[2]]), of.map((m) => [`${HOME}/m/${m.id}`, `Open ${m.name} in Sutradhar`]))
    for (const m of of) assert.ok(l.text.includes(`${m.name}\n- ${m.lines[0]}`)); assert.ok(!l.html!.includes('<b>'))
  }
  assert.deepEqual(NEWS.map((l) => l.subject), ['The Great Bell: news from Sutradhar', 'News from your museums'])
})
