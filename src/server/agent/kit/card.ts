/**
 * The card a program with the MCP Apps extension shows beside an answer: proposals before and after, a record with its picture,
 * the plan of a room, jobs. One page without any outside script, style or font. It gets the tool's answer from the program that
 * shows it and writes everything as text, never as HTML: words of records and visitors are not ours. A press on "Take" goes
 * through the connection only where the person has allowed it to decide; otherwise it opens Sutradhar's own page, where the
 * person is signed in and presses there.
 */
import 'server-only'

export const UI = 'io.modelcontextprotocol/ui', CARD = 'ui://sutradhar/card.html', CARD_TYPE = 'text/html;profile=mcp-app'

const STYLE = `
:root{color-scheme:light dark;--ink:var(--color-text-primary,light-dark(#14161b,#eceef3));--mute:var(--color-text-secondary,light-dark(#585e6b,#a9afbd));--paper:var(--color-background-primary,light-dark(#fff,#16181d));--soft:var(--color-background-secondary,light-dark(#f4f5f7,#20232a));--line:var(--color-border-secondary,light-dark(#cdd1d9,#3a3f4a));--accent:light-dark(#2340b8,#a9b8ff);--fill:light-dark(#2340b8,#3f5bd6);--bad:var(--color-text-danger,light-dark(#b42318,#ff9c91));--good:var(--color-text-success,light-dark(#15703c,#7fd6a0))}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box}body{margin:0;padding:16px;background:var(--paper);color:var(--ink);font:400 14px/1.45 var(--font-sans,system-ui,sans-serif);overflow-wrap:anywhere}
h1{margin:0 0 4px;font-size:17px;font-weight:600;line-height:1.3}p{margin:0 0 8px}.mute{color:var(--mute);font-size:13px}.bad{color:var(--bad)}.good{color:var(--good)}
ul{list-style:none;margin:12px 0 0;padding:0}li{padding:10px 0;border-top:1px solid var(--line)}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:6px}.two>div{background:var(--soft);border-radius:8px;padding:8px 10px;white-space:pre-wrap}
.do{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}button{min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}button.main{background:var(--fill);border-color:var(--fill);color:#fff}button:disabled{opacity:.55;cursor:default}:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
img{display:block;max-width:100%;max-height:280px;margin:10px 0;border-radius:8px;background:var(--soft)}svg{display:block;width:100%;height:auto;max-height:360px;margin:10px 0}
dl{margin:10px 0 0}dl div{display:grid;grid-template-columns:minmax(90px,30%) 1fr;gap:10px;padding:6px 0;border-top:1px solid var(--line)}dt{color:var(--mute)}dd{margin:0;white-space:pre-wrap}`

const SCRIPT = String.raw`(() => {
'use strict'
const root = document.getElementById('card'), said = document.getElementById('said')
let n = 0, host = {}, args = {}
const waits = new Map()
const post = (m) => parent.postMessage({ jsonrpc: '2.0', ...m }, '*')
const ask = (method, params) => new Promise((ok, no) => { const id = ++n; waits.set(id, { ok, no }); post({ id, method, params }) })
const tell = (method, params) => post({ method, params: params || {} })
const el = (tag, props, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props || {})) if (v !== undefined && v !== null) { if (k === 'on') e.addEventListener('click', v); else if (k === 'class') e.className = v; else e.setAttribute(k, String(v)) } e.append(...kids.filter((x) => x !== null && x !== undefined && x !== '')); return e }
const words = (v) => v === null || v === undefined || v === '' ? 'Nothing' : typeof v === 'string' ? v : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : typeof v === 'number' ? String(v) : JSON.stringify(v, null, 1)
const short = (v, most) => { const s = words(v); return s.length > most ? s.slice(0, most) + ' …' : s }
const say = (s, bad) => { said.textContent = s; said.className = bad ? 'bad' : 'mute' }
const link = async (url) => { if (!/^https?:\/\//.test(url || '')) return say('There is no address to open.', true); try { const r = await ask('ui/open-link', { url }); if (r && r.isError) say('It was not opened. The address is: ' + url) } catch { say('This program does not open addresses. Open it yourself: ' + url) } }
const answer = (r) => { if (r.structuredContent) return r.structuredContent; try { return JSON.parse(r.content.find((c) => c.type === 'text').text) } catch { return null } }
const call = async (name, a) => { const r = await ask('tools/call', { name, arguments: a }), v = answer(r); if (r.isError) throw new Error((v && v.message) || 'It was refused.'); return v }
const button = (text, on, main) => el('button', { type: 'button', class: main ? 'main' : '', on }, text)
const OP = { create: 'New', delete: 'Taken away', restore: 'Put back' }

let mayDecide = false
function changes(v) {
  const all = v.changes || v.items || [], open = all.filter((c) => c.state === 'proposed'), most = 5
  const head = v.dryRun ? 'Tried, nothing is kept' : open.length ? (open.length === 1 ? 'One proposal' : open.length + ' proposals') : all.length === 1 ? 'One change' : all.length + ' changes'
  const list = el('ul', {}, ...all.slice(0, most).map((c) => el('li', {}, el('b', {}, c.title || c.item), el('div', { class: 'mute' }, [OP[c.op] || c.label || c.path || 'The whole record', c.why].filter(Boolean).join(' · ')), el('div', { class: 'two' }, el('div', {}, el('div', { class: 'mute' }, 'Now'), short(c.before, 400)), el('div', {}, el('div', { class: 'mute' }, 'After'), short(c.after, 400))))))
  root.replaceChildren(el('h1', {}, head), all.length > most ? el('p', { class: 'mute' }, 'The first ' + most + ' of ' + all.length + '. All of them are in Sutradhar.') : '', list)
  if (v.dryRun || !open.length) return
  const row = el('div', { class: 'do' }), ids = open.map((c) => c.id)
  const decide = async (take) => {
    // what is not shown here is not decided here
    if (!mayDecide || open.length > most || !args.museum) return link(v.decideAt)
    for (const b of row.children) b.disabled = true
    try { await call('decide_changes', { museum: args.museum, ids, take }); row.remove(); say(take ? 'Taken into the draft. Visitors see it when a person publishes.' : 'Refused. Nothing changes.'); void ask('ui/update-model-context', { content: [{ type: 'text', text: 'The person has ' + (take ? 'taken' : 'refused') + ' the proposals ' + ids.join(', ') + ' in the card.' }] }).catch(() => {}) }
    catch (e) { say(e.message, true); for (const b of row.children) b.disabled = false }
  }
  row.append(button('Take', () => decide(true), true), button('Refuse', () => decide(false)))
  root.append(row)
}
function record(v) {
  const shown = v.seen || v.draft || v.published || {}, skip = new Set(['id', 'title', 'i18n', 'sort'])
  const facts = Object.entries(shown).filter(([k, x]) => !skip.has(k) && x !== null && x !== '' && typeof x !== 'object').slice(0, 5)
  const img = /^https:\/\//.test(v.picture || '') ? el('img', { src: v.picture, alt: 'Picture of ' + v.title }) : null
  if (img) img.addEventListener('error', () => img.remove())
  root.replaceChildren(el('h1', {}, v.title || v.id), el('p', { class: 'mute' }, v.type + ' · ' + v.state + (v.changes && v.changes.length ? ' · ' + v.changes.length + ' waiting' : '')), img || '', el('dl', {}, ...facts.map(([k, x]) => el('div', {}, el('dt', {}, k), el('dd', {}, short(x, 300))))))
}
const NS = 'http://www.w3.org/2000/svg'
const draw = (tag, props, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, String(v)); if (text) e.textContent = text; return e }
function plan(v) {
  const pts = v.room.outline.flat(), xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, h = Math.max(...zs) - z0, u = Math.max(w, h) / 100, g = 3 * u
  const s = draw('svg', { viewBox: [x0 - g, z0 - g, w + 2 * g, h + 2 * g].join(' '), role: 'img', 'aria-label': 'Plan of ' + v.room.name + ' with ' + v.stands.length + ' stands' })
  s.append(draw('path', { d: v.room.outline.map((r) => 'M' + r.map((p) => p.join(' ')).join('L') + 'Z').join(''), fill: 'var(--soft)', stroke: 'var(--mute)', 'stroke-width': u * 0.8, 'fill-rule': 'evenodd' }))
  for (const d of v.doors) s.append(draw('circle', { cx: d.at[0], cy: d.at.length > 2 ? d.at[2] : d.at[1], r: u * 1.4, fill: 'var(--paper)', stroke: 'var(--mute)', 'stroke-width': u * 0.6 }))
  v.stands.forEach((t, i) => { const x = t.at[0], y = t.at.length > 2 ? t.at[2] : t.at[1], full = t.records.length > 0; s.append(draw('circle', { cx: x, cy: y, r: u * 2.4, fill: full ? 'var(--fill)' : 'var(--paper)', stroke: 'var(--accent)', 'stroke-width': u * 0.5 })); const l = draw('text', { x, y: y + u * 1, 'font-size': u * 2.8, 'text-anchor': 'middle', fill: full ? '#fff' : 'var(--ink)' }, String(i + 1)); s.append(l) })
  const free = v.stands.filter((t) => !t.records.length).length
  root.replaceChildren(el('h1', {}, v.room.name), el('p', { class: 'mute' }, v.stands.length + ' stands, ' + free + ' free'), s, el('ul', {}, ...v.stands.map((t, i) => [t, i]).filter(([t]) => t.records.length).slice(0, 12).map(([t, i]) => el('li', {}, el('b', {}, (i + 1) + '  '), t.records.map((r) => r.title).join(', ')))))
}
const STATE = { waiting: 'Waits', running: 'At work', proposed: 'Proposals wait for you', failed: 'Did not work', done: 'Done', stopped: 'Stopped' }
function jobs(v) {
  const all = v.items || [], row = el('div', { class: 'do' }, button('Look again', async (e) => { e.target.disabled = true; try { jobs(await call('list_jobs', args)) } catch (x) { say(x.message, true); e.target.disabled = false } }))
  root.replaceChildren(el('h1', {}, all.length === 1 ? 'One job' : all.length + ' jobs'), el('ul', {}, ...all.slice(0, 5).map((j) => { const last = (j.steps || []).at(-1), step = last && (last.text || last.says || last.step || last.what); return el('li', {}, el('b', {}, short(j.request, 200)), el('div', { class: j.state === 'failed' ? 'bad' : 'mute' }, [STATE[j.state] || j.state, j.agent, typeof step === 'string' ? short(step, 200) : ''].filter(Boolean).join(' · '))) })), row)
}
function show(r) {
  const v = answer(r)
  say('')
  const tool = host.toolInfo && host.toolInfo.tool && host.toolInfo.tool.name
  if (!v || r.isError) return root.replaceChildren(el('p', { class: 'bad' }, (v && v.message) || 'There is nothing to show.'))
  try { if (v.room && v.stands) plan(v); else if (tool === 'list_jobs' || (v.items && v.items[0] && 'request' in v.items[0])) jobs(v); else if (v.changes && v.bases || v.items) changes(v); else if (v.type && 'draft' in v) record(v); else root.replaceChildren(el('p', {}, 'Done.')) }
  catch { root.replaceChildren(el('p', { class: 'mute' }, 'This answer cannot be drawn. It is in the conversation as text.')) }
}
function look(c) {
  host = { ...host, ...c }
  if (c.theme) document.documentElement.dataset.theme = c.theme === 'dark' ? 'dark' : 'light'
  for (const [k, v] of Object.entries((c.styles && c.styles.variables) || {})) if (/^--[a-z0-9-]+$/.test(k) && typeof v === 'string') document.documentElement.style.setProperty(k, v)
}
addEventListener('message', (e) => {
  // only the program that shows this card may speak to it
  if (e.source !== parent) return
  const m = e.data
  if (!m || m.jsonrpc !== '2.0') return
  if (m.id !== undefined && !m.method) { const w = waits.get(m.id); waits.delete(m.id); if (w) { if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result) } return }
  const p = m.params || {}
  if (m.method === 'ui/notifications/tool-input') args = p.arguments || {}
  else if (m.method === 'ui/notifications/tool-result') show(p)
  else if (m.method === 'ui/notifications/tool-cancelled') root.replaceChildren(el('p', { class: 'mute' }, 'It was called off.'))
  else if (m.method === 'ui/notifications/host-context-changed') look(p)
  else if (m.id !== undefined) post(m.method === 'ping' || m.method === 'ui/resource-teardown' ? { id: m.id, result: {} } : { id: m.id, error: { code: -32601, message: 'Method not found' } })
})
const size = () => tell('ui/notifications/size-changed', { width: document.documentElement.scrollWidth, height: Math.ceil(document.body.getBoundingClientRect().height) })
ask('ui/initialize', { protocolVersion: '2026-01-26', appInfo: { name: 'Sutradhar', version: '1.0.0' }, clientInfo: { name: 'Sutradhar', version: '1.0.0' }, appCapabilities: { availableDisplayModes: ['inline'] } }).then((r) => {
  look(r.hostContext || {}); tell('ui/notifications/initialized'); new ResizeObserver(size).observe(document.body); size()
  if (r.hostCapabilities && r.hostCapabilities.serverTools) call('who_am_i', {}).then((w) => { mayDecide = (w.scopes || []).includes('draft') }).catch(() => {})
}).catch(() => say('This program did not answer.', true))
})()`

export const cardHtml = () => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sutradhar</title><style>${STYLE}</style></head>
<body><main id="card"><p class="mute">Reading</p></main><p id="said" role="status" class="mute"></p><script>${SCRIPT}</script></body></html>`

/** `pictures`: the origins of the museums, from where a record's picture comes. Nothing else may be fetched. */
export const readCard = (pictures: string[]) => [{ uri: CARD, mimeType: CARD_TYPE, text: cardHtml(), _meta: { ui: { csp: { connectDomains: [], resourceDomains: pictures, frameDomains: [], baseUriDomains: [] }, prefersBorder: true } } }]
export const originsOf = (addresses: (string | null | undefined)[]) => [...new Set(addresses.flatMap((a) => { try { const u = new URL(a ?? ''); return u.protocol === 'https:' ? [u.origin] : [] } catch { return [] } }))].sort()
