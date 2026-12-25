/** The card: what the server gives of it, and the card itself in a real browser, shown as a program would show it: shut in, with the strict rules of the extension. */
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { CARD, CARD_TYPE, cardHtml, originsOf } from '../../src/server/agent/kit/card'
import { TOOLS } from '../../src/server/agent/tools'
import { before, serve, today, token, type Served } from './connector'
import { base, fullWorld } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, s: Served, me: string, all: string
first(async () => { db = await fullWorld(); me = await signIn(db, OWNER); s = await serve(); all = await token(db, OWNER) })
after(async () => { await s.close(); await db.close() })
type Out = { structuredContent: { decideAt?: string; changes: { id: number }[] } }

test('the tools that have a card name it, both ages can read it, and it may fetch only pictures of the museums', async () => {
  const c = await today(s.url, all), old = await before(s.url, all), with_ = (await c.listTools()).tools.filter((t) => (t._meta as { ui?: { resourceUri: string } } | undefined)?.ui?.resourceUri === CARD).map((t) => t.name)
  assert.deepEqual(with_, TOOLS.filter((t) => t.card).map((t) => t.name)); assert.ok(with_.includes('propose_changes') && with_.length === 7)
  for (const x of [c, old]) {
    const r = (await x.readResource({ uri: CARD })).contents[0] as unknown as { mimeType: string; text: string; _meta: { ui: { csp: Record<string, string[]>; permissions?: object } } }
    assert.equal(r.mimeType, CARD_TYPE); assert.equal(r.text, cardHtml())
    assert.deepEqual([r._meta.ui.csp.connectDomains, r._meta.ui.csp.frameDomains, r._meta.ui.permissions], [[], [], undefined]); assert.ok(r._meta.ui.csp.resourceDomains.every((d) => /^https:\/\/[^/*]+$/.test(d)))
  }
  assert.ok(!/<(script|link|img)[^>]+(src|href)=|innerHTML|insertAdjacentHTML|document\.write|eval\(/.test(cardHtml()), 'nothing from outside, nothing written as HTML')
  assert.deepEqual(originsOf(['https://a.example/x', 'http://b.example', null, 'nonsense', 'https://a.example/y']), ['https://a.example'])
  await c.close(); await old.close()
})

test('the page a proposal is decided on: the link names the proposals, and only a person’s own right decides', async () => {
  const t = await token(db, OWNER, ['read', 'propose']), c = await today(s.url, t)
  const r = await c.callTool({ name: 'propose_changes', arguments: { museum: 'clay', why: 'x', edits: [{ type: 'artwork', id: 'a1', path: 'title', value: 'New', base: await base(me, 'clay', 'artwork', 'a1') }] } }) as unknown as Out, id = r.structuredContent.changes[0].id
  assert.match(r.structuredContent.decideAt!, new RegExp(`/sutradhar/decide/clay\\?ids=${id}$`))
  assert.equal((await ask('POST', '/museums/clay/changes/decide', `Bearer ${t}`, { ids: [id], take: true })).status, 403)
  assert.equal((await ask('POST', '/museums/clay/changes/decide', me, { ids: [id], take: true })).status, 200)
  await c.close()
})

/** A program that shows the card. The probe stands in the card's page only here: from outside nobody can look into it. */
const PROBE = `<script>addEventListener('message',(e)=>{const p=e.data&&e.data.probe;if(!p)return;if(p.press!==undefined)[...document.querySelectorAll('button')].find((b)=>b.textContent===p.press).click();setTimeout(()=>parent.postMessage({seen:{text:document.body.innerText,html:document.getElementById('card').innerHTML,buttons:[...document.querySelectorAll('button')].map((b)=>b.textContent),circles:document.querySelectorAll('circle').length,ink:getComputedStyle(document.body).color,owned:window.owned===1}},'*'),60)})</script>`
const HOST = (card: string, scenes: unknown) => `<!DOCTYPE html><meta charset="utf-8"><body><script>
const CARD=${JSON.stringify(card).replaceAll('<', '\\u003c')},SCENES=${JSON.stringify(scenes).replaceAll('<', '\\u003c')},out=[]
const wait=(ms)=>new Promise((r)=>setTimeout(r,ms))
async function run(s){const f=document.createElement('iframe'),heard=[];let seen;f.setAttribute('sandbox','allow-scripts');f.srcdoc=CARD
const on=(e)=>{if(e.source!==f.contentWindow)return;const m=e.data;if(m.seen){seen(m.seen);return}heard.push(m);const say=(result)=>f.contentWindow.postMessage({jsonrpc:'2.0',id:m.id,result},'*')
if(m.method==='ui/initialize')say({protocolVersion:'2026-01-26',hostInfo:{name:'t',version:'1'},hostCapabilities:{serverTools:{},openLinks:{}},hostContext:{theme:s.theme,toolInfo:{tool:{name:s.tool}}}})
else if(m.method==='tools/call')say(m.params.name==='who_am_i'?{content:[],structuredContent:{scopes:s.scopes}}:{content:[],structuredContent:{}})
else if(m.id!==undefined&&m.method)say({})
else if(m.method==='ui/notifications/initialized'){f.contentWindow.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-input',params:{arguments:s.args}},'*');f.contentWindow.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:s.result},'*')}}
addEventListener('message',on);document.body.append(f);await wait(400)
const look=(press)=>new Promise((r)=>{seen=r;f.contentWindow.postMessage({probe:{press}},'*')});const a=await look(),b=s.press?await look(s.press):null
out.push({name:s.name,a,b,heard});f.remove();removeEventListener('message',on)}
(async()=>{for(const s of SCENES)await run(s);await fetch('/out',{method:'POST',body:JSON.stringify(out)})})()
</script>`
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p))
interface Seen { text: string; html: string; buttons: string[]; circles: number; ink: string; owned: boolean }
interface Scene { name: string; a: Seen; b: Seen | null; heard: { method?: string; params?: { url?: string; name?: string; arguments?: object; height?: number } }[] }

test('in a browser: every kind of card, dark and light, a press with and without the right, and words that would like to be a program', { skip: !chrome }, async () => {
  const evil = '<img src=x onerror="window.owned=1"><script>window.owned=1</script>', csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:"
  const change = { id: 7, type: 'artwork', item: 'a1', title: evil, path: 'title', label: 'Title', before: 'Old', after: evil, op: 'set', state: 'proposed', why: 'Clearer' }, of = (v: object) => ({ content: [{ type: 'text', text: JSON.stringify(v) }], structuredContent: v })
  const proposals = of({ changes: [change], bases: {}, decideAt: 'https://sutradhar.example/sutradhar/decide/clay?ids=7' }), S = { theme: 'light', args: { museum: 'clay' }, scopes: ['read', 'propose'], tool: 'propose_changes', result: proposals }
  const scenes = [
    { ...S, name: 'may not decide', press: 'Take' }, { ...S, name: 'may decide', scopes: ['read', 'propose', 'draft'], press: 'Refuse' }, { ...S, name: 'only text', theme: 'dark', result: { content: proposals.content } },
    { ...S, name: 'too many to see', scopes: ['draft'], press: 'Take', result: of({ changes: [1, 2, 3, 4, 5, 6].map((id) => ({ ...change, id })), bases: {}, decideAt: 'https://sutradhar.example/d' }) },
    { ...S, name: 'record', tool: 'read_record', result: of({ type: 'artwork', id: 'a1', title: 'A pot', state: 'live', draft: { title: 'A pot', maker: evil, year: 1900 }, published: null, changes: [], picture: 'javascript:alert(1)' }) },
    { ...S, name: 'room', tool: 'room_plan', result: of({ room: { id: 'h', name: 'Hall', outline: [[[0, 0], [10, 0], [10, 6], [0, 6]]] }, doors: [{ to: 'x', at: [5, 0] }], stands: [{ id: 's1', at: [2, 2], records: [{ title: evil }] }, { id: 's2', at: [8, 0, 2], records: [] }], elsewhere: [] }) },
    { ...S, name: 'jobs', tool: 'list_jobs', result: of({ items: [{ id: 'j', request: 'Translate the hall', state: 'running', steps: [{ text: 'Reading' }] }] }), press: 'Look again' },
    { ...S, name: 'refused', result: { isError: true, content: [{ type: 'text', text: JSON.stringify({ error: 'x', message: 'It was changed meanwhile.' }) }] } },
  ]
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-')), page = HOST(cardHtml().replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}">`).replace('</body>', `${PROBE}</body>`), scenes)
  // the page tells what it saw to a small server here
  let tell = (_: string) => {}
  const told = new Promise<string>((ok) => { tell = ok }), web = http.createServer((q, a) => { if (q.method !== 'POST') return void a.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page); let b = ''; q.setEncoding('utf8').on('data', (c: string) => { b += c }).on('end', () => { a.end(); tell(b) }) })
  await new Promise<void>((ok) => web.listen(0, '127.0.0.1', ok))
  const run = execFile(chrome!, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', `--user-data-dir=${dir}/p`, `http://127.0.0.1:${(web.address() as AddressInfo).port}/`]), late = setTimeout(() => tell(''), 60_000)
  const out = await told; clearTimeout(late); run.kill(); web.closeAllConnections(); web.close()
  assert.ok(out, 'the page did not come to its end')
  const got = new Map((JSON.parse(out) as Scene[]).map((x) => [x.name, x])), g = (n: string) => got.get(n)!, sent = (n: string, method: string) => g(n).heard.filter((x) => x.method === method).map((x) => x.params)
  assert.equal(got.size, scenes.length)
  for (const x of got.values()) { assert.ok(!x.a.owned && !x.b?.owned, `${x.name}: words became a program`); assert.ok(!/<(img|script)/.test(x.a.html), x.name); assert.ok(x.heard.some((h) => h.method === 'ui/notifications/size-changed' && h.params!.height! > 40), `${x.name}: tells its height`) }
  assert.match(g('may not decide').a.text, /One proposal[\s\S]*Old[\s\S]*onerror/); assert.deepEqual(g('may not decide').a.buttons, ['Take', 'Refuse'])
  assert.deepEqual(sent('may not decide', 'ui/open-link'), [{ url: 'https://sutradhar.example/sutradhar/decide/clay?ids=7' }]); assert.deepEqual(sent('may not decide', 'tools/call').map((p) => p!.name), ['who_am_i'])
  assert.deepEqual(sent('may decide', 'tools/call').at(-1), { name: 'decide_changes', arguments: { museum: 'clay', ids: [7], take: false } }); assert.match(g('may decide').b!.text, /Refused/); assert.deepEqual(g('may decide').b!.buttons, [])
  assert.match(g('only text').a.text, /One proposal/); assert.notEqual(g('only text').a.ink, g('may decide').a.ink, 'dark is not light')
  assert.equal(sent('too many to see', 'ui/open-link').length, 1, 'what is not shown is not decided here')
  assert.match(g('record').a.text, /A pot[\s\S]*1900/); assert.equal(g('room').a.circles, 3); assert.match(g('room').a.text, /2 stands, 1 free/)
  assert.match(g('jobs').a.text, /Translate the hall[\s\S]*At work/); assert.equal(sent('jobs', 'tools/call').at(-1)!.name, 'list_jobs')
  assert.match(g('refused').a.text, /changed meanwhile/); assert.deepEqual(g('refused').a.buttons, [])
})
