/** Keys of companies: what the screens say of them, and that one that is typed is kept nowhere. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { MyService, MyServices, UseState } from '../../src/shared/types'
import { asKnown, byPeople, forWhat, hasMoney, mayMake, mineSaid, museumHas, OWN_KEYS, usesShown, whoDoes, whoPays } from '../../src/ui/lib/services'
import { KeyCards, Spent } from '../../src/ui/screens/services/Keys'

const company = (id: MyService['id'], name: string, more: Partial<MyService> = {}): MyService => ({ id, name, usable: true, why: null, uses: ['translate'], sends: `Sent to ${name}.`, looks: 'one long word', from: 'https://example.org/keys', key: null, ...more })
const use = (more: Partial<UseState> = {}): UseState => ({ use: 'translate', name: 'Translation', usable: true, why: null, service: 'sarvam', model: 'example', voices: {}, chosen: false, offers: [{ service: 'sarvam', name: 'Sarvam', models: [] }], allowed: null, pays: 'museum', withheld: null, ...more })
const money = (more: Partial<MyServices['money']> = {}) => ({ limit: null, spent: 0, held: 0, rupeesPerDollar: 90, ...more })

test('on one’s own page Claude, ChatGPT and Gemini stand first under the names people know', () => {
  const l = asKnown([company('sarvam', 'Sarvam'), company('google', 'Google'), company('elevenlabs', 'ElevenLabs', { usable: false }), company('openai', 'OpenAI'), company('anthropic', 'Anthropic')])
  assert.deepEqual(l.map((x) => x.name), ['Anthropic (Claude)', 'OpenAI (ChatGPT)', 'Google (Gemini)', 'Sarvam'])
  assert.deepEqual(l.map((x) => /alone is not one\.$/.test(x.not)), [true, true, true, false])
  assert.match(l[1].not, /platform\.openai\.com.*ChatGPT subscription/)
})
test('what a key is for, in a sentence', () => {
  assert.equal(forWhat(['agent', 'translate', 'pictures']), 'It works for the museum’s own agent, translation and describing pictures.')
  assert.equal(forWhat(['guide']), 'It works for the spoken guide.')
  assert.equal(forWhat([]), '')
})
test('who pays is said for each of the three, and nothing where nobody does', () => {
  assert.match(whoPays(use({ pays: 'me' })), /you pay, with your own key/)
  assert.match(whoPays(use()), /the museum pays/)
  assert.match(whoPays(use({ pays: 'all' })), /key for all museums/)
  assert.equal(whoPays(use({ pays: null })), '')
})
test('with my own key no company is named as the one in use', () => {
  assert.equal(whoDoes(use()), 'Now Sarvam, example')
  assert.equal(whoDoes(use({ pays: 'me', service: null, model: null })), '')
  assert.equal(whoDoes(use({ pays: 'me' })), 'For others here Sarvam, example')
  assert.equal(whoDoes(use({ usable: false, pays: null, why: 'There is no key.' })), 'There is no key.')
})
test('what only my own key can do is shown too', () => {
  const l = [use(), use({ use: 'guide', offers: [], pays: 'me' }), use({ use: 'sounds', offers: [], pays: null }), use({ use: 'listen', offers: [], pays: null, allowed: true })]
  assert.deepEqual(usesShown(l).map((u) => u.use), ['translate', 'guide', 'listen'])
})
test('a translator needs an owner’s yes for the museum’s money, and none for their own', () => {
  assert.equal(mayMake(use(), true, false), 'ask')
  assert.equal(mayMake(use(), true, true), 'go')
  assert.equal(mayMake(use({ pays: 'me' }), true, false), 'go')
  assert.equal(mayMake(use(), false, false), 'go')
  // a key of their own, but for something else
  assert.equal(mayMake(use({ usable: false, pays: null, why: 'Your key is for another company.' }), true, true), 'why')
  assert.equal(mayMake(use({ usable: false, pays: null, why: 'There is no key.' }), false, true), 'none')
})
test('my own key does not make the museum one that has an agent', () => {
  assert.equal(museumHas(use()), true)
  assert.equal(museumHas(use({ pays: 'me' })), true)
  assert.equal(museumHas(use({ pays: 'me', offers: [] })), false)
  assert.equal(museumHas(use({ usable: false, pays: null })), false)
  assert.equal(museumHas(undefined), false)
})
test('where a screen says that there is no key yet, it names one’s own too', () => {
  for (const [f, says] of [['screens/guide/Make', 'the museum’s or one of your own'], ['shell/AgentPanel', 'the museum’s or one of your own'], ['screens/Services', 'one of your own is enough'], ['screens/agents/Askers', 'a key of their own']]) assert.ok(fs.readFileSync(`src/ui/${f}.tsx`, 'utf8').includes(says), f)
})
test('what people paid themselves is one sum, and is not there without one', () => {
  assert.equal(byPeople({ byPeople: 1234.5 }), 'Paid by people with their own keys: ₹1,234.5')
  assert.equal(byPeople({ byPeople: 0 }), '')
  assert.equal(byPeople(undefined), '')
})
test('money is shown with a key, and after it while something was spent or a limit holds', () => {
  const s = (key: MyService['key'], m = money()): MyServices => ({ ready: true, items: [company('openai', 'OpenAI', { key })], money: m })
  assert.equal(hasMoney(s(null)), false)
  assert.equal(hasMoney(s({ last4: 'wxyz', at: '2027-01-01T05:00:00.000Z' })), true)
  assert.equal(hasMoney(s(null, money({ spent: 3 }))), true)
  assert.equal(hasMoney(s(null, money({ limit: 100 }))), true)
  assert.match(mineSaid(money()), /only once you have set a limit/)
  assert.match(mineSaid(money({ limit: 500, spent: 12 })), /₹12 this month of ₹500/)
})
const cards = (can: boolean, key: MyService['key']) => renderToStaticMarkup(createElement(KeyCards<MyService>, { items: [company('openai', 'OpenAI', { key })], can, now: () => '', gone: () => '', onKey: async () => undefined, onAway: async () => undefined }))
test('who may not change a key gets no button for it; each button names its company', () => {
  assert.doesNotMatch(cards(false, { last4: 'wxyz', at: '' }), /<button/)
  assert.match(cards(true, null), /aria-label="Add a key of OpenAI"/)
  assert.match(cards(true, { last4: 'wxyz', at: '' }), /aria-label="Change the key of OpenAI".*aria-label="Take the key of OpenAI away"/)
})
test('without a limit it is said that nothing begins; at the limit, that nothing more does', () => {
  const html = (m: MyServices['money']) => renderToStaticMarkup(createElement(Spent, { mine: true, money: m, onChange: () => undefined }))
  assert.match(html(money()), /nothing that costs money begins.*Set a limit/)
  assert.match(html(money({ limit: 100, spent: 90, held: 10 })), /nothing more begins with your keys/)
})
test('the link leads to the part with this name, and a key that is typed goes nowhere but into the request', () => {
  const at = (f: string) => fs.readFileSync(`src/ui/screens/services/${f}.tsx`, 'utf8')
  assert.equal(OWN_KEYS, '/sutradhar/account#own-keys')
  assert.ok(at('OwnKeys').includes('id="own-keys"'))
  assert.match(at('Keys'), /type="password"/)
  for (const f of ['Keys', 'OwnKeys']) assert.doesNotMatch(at(f), /localStorage|sessionStorage|console\.|history\.|router\./, f)
})
