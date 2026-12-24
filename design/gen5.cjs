const fs = require('fs'), D = __dirname.replace(/\\/g, '/') + '/', P = D + 'project/'
const INK = '#15171c', MUTE = '#565c68', LINE = '#dadde3', ACC = '#2340b8', SOFT = '#f4f5f7', TINT = '#e9edfb'
const IMG = { stone: '/_blob/ae0e271cd0c554d9d3576b010c86fc0f', clay: '/_blob/e786ae303ab5f4faf9a87b8f6c0ec176', cloth: '/_blob/0ef618138b9790e42cd350caf3bcb483', metal: '/_blob/9a8a7ed1f218105cbdfcd24717798fc6', sanctum: '/_blob/783cc755a1173da396321c047cc56f13', marcus: '/_blob/8d744a4581c24350673a7f816218966f', map: '/_blob/09fb27ce0fac09ac0a10bb8004f369fc', lord: '/_blob/55dd522988522c1f2aadc5bf99f321c5', red: '/_blob/15c74ea9fb5f0b77dff9f318e6464126' }
const b0 = 'font: inherit; font-weight: 600; min-height: 44px; padding: 0 16px; border-radius: 6px; cursor: pointer; '
const pri = b0 + `border: 1px solid ${ACC}; background: ${ACC}; color: #ffffff`
const sec = b0 + `border: 1px solid #858b98; background: #ffffff; color: ${INK}`
const inp = `font: inherit; min-height: 44px; padding: 0 12px; border: 1px solid #858b98; border-radius: 6px; background: #ffffff; color: ${INK}; box-sizing: border-box; width: 100%; min-width: 0`
const lab = 'font-weight: 600; font-size: 15px'
const h1 = 'margin: 0; font-size: 32px; line-height: 1.15; font-weight: 600; letter-spacing: -0.01em'
const h2 = 'margin: 0; font-size: 19px; line-height: 1.3; font-weight: 600'
const th = `text-align: left; padding: 12px 14px; font-size: 14px; font-weight: 600; color: ${MUTE}; border-bottom: 1px solid ${INK}; white-space: nowrap`
const td = `padding: 10px 14px; border-bottom: 1px solid ${LINE}; vertical-align: middle`
const link = (href, text, style) => `<a href="${href}.dc.html" style="display: inline-flex; align-items: center; text-decoration: none; ${style}">${text}</a>`
const opts = (a, on) => a.map((o) => `<option${o === on ? ' selected' : ''}>${o}</option>`).join('')
let uid = 0
const field = (label, control, note = '') => { const id = 'f' + ++uid; return `<div style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><label for="${id}" style="${lab}">${label}</label>${control.replace('<input', `<input id="${id}"`).replace('<select', `<select id="${id}"`).replace('<textarea', `<textarea id="${id}"`)}${note ? `<div style="font-size: 14px; color: ${MUTE}">${note}</div>` : ''}</div>` }
const input = (v, extra = '') => `<input type="text" value="${v}" ${extra} style="${inp}">`
const select = (a, on, extra = '') => `<select ${extra} style="${inp}">${opts(a, on)}</select>`
const grid = (min, body, gap = 20) => `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(${min}px, 1fr)); gap: ${gap}px">${body}</div>`

const NAV = ['The museum', ['Content', 'Content'], ['Plan', 'Rooms and plan'], ['Director', 'Walks and films'], ['Files', 'Files'], ['Rules', 'Behaviour'], ['Look', 'Pages and look'], ['Words', 'Languages'], 'Make it better', ['Review', 'Walk and review'], ['Agents', 'Agents'], ['Tasks', 'Tasks'], ['Checks', 'Checks and speed'], 'Open it', ['Publish', 'Publishing'], ['Visitors', 'Visitors'], 'Manage', ['Settings', 'Settings'], ['Types', 'Content types'], ['People', 'People and access'], ['Connect', 'Connections'], ['System', 'System']]
/** The frame: everything above the museums on the dark strip, everything inside one museum on the left. */
const LOGO = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style="flex: none"><path d="M4 23c5 0 6-16 11-16s3 14-1 14-3-9 3-9 5 5 9 5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/><circle cx="26" cy="17" r="2.6" fill="#f0b429"/></svg>`
const shell = (on, body, inside = true) => `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding: 10px 24px; background-color: #1a1f4d; background-image: linear-gradient(100deg, #12163a 0%, #28308c 42%, #6a2360 74%, #9a3626 100%); color: #ffffff">
${link('Main', LOGO + '<span>Sutradhar</span>', 'min-height: 44px; gap: 10px; font-size: 21px; font-weight: 600; color: #ffffff')}
<label style="flex: 1 1 260px; max-width: 560px; margin: 0 auto"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">Search every museum</span><input type="search" placeholder="Search every museum, or press Ctrl K" style="font: inherit; width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 14px; border-radius: 6px; border: 1px solid #a9add0; background: rgba(10,12,34,0.62); color: #ffffff"></label>
${link('Agents', 'Ask an agent', 'min-height: 44px; padding: 0 16px; border-radius: 6px; border: 1px solid #ffffff; color: #ffffff; font-weight: 600')}
${link('People', 'Add people', 'min-height: 44px; color: #ffffff; font-weight: 600')}
<a href="Account.dc.html" aria-label="Your account" style="display: flex; align-items: center; gap: 10px; min-height: 44px; color: #ffffff; text-decoration: none; font-weight: 600"><span aria-hidden="true" style="width: 36px; height: 36px; border-radius: 50%; box-sizing: border-box; border: 2px solid #f0b429; background: rgba(10,12,34,0.62); display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="7" r="3.4" fill="#ffffff"/><path d="M3.5 17c.6-4 3.2-5.6 6.5-5.6s5.9 1.6 6.5 5.6z" fill="#ffffff"/></svg></span>You</a>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: stretch">
${inside ? `<aside style="flex: 0 0 232px; padding: 20px 12px; box-sizing: border-box; border-right: 1px solid ${LINE}; background: ${SOFT}">
<div style="padding: 0 0 16px">${field('Museum', select(['The Carved Mountain', 'Clay Traditions', 'Hand Block Printing', 'The Great Bell'], 'The Carved Mountain'))}</div>
<nav aria-label="Museum" style="display: flex; flex-direction: column; gap: 2px">
${NAV.map((x) => { if (typeof x === 'string') return `<div style="font-size: 14px; font-weight: 600; color: ${MUTE}; padding: 10px 12px 2px">${x}</div>`; const [f, n] = x; return `<a href="${f}.dc.html"${n === on ? ' aria-current="page"' : ''} style="display: flex; align-items: center; min-height: 38px; padding: 0 12px; border-radius: 6px; text-decoration: none; ${n === on ? `background: ${TINT}; color: ${ACC}; font-weight: 600` : `color: ${INK}`}">${n}</a>` }).join('\n')}
</nav></aside>` : ''}
<main style="flex: 1 1 560px; min-width: 0; padding: 28px 32px 36px; box-sizing: border-box; display: flex; flex-direction: column; gap: 22px">
${body}
</main></div>`
const head = (title, right = '') => `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px"><h1 style="${h1}; flex: 1 1 320px">${title}</h1>${right}</div>`

const boards = {}
const page = (name, title, w, h, body, script, fam = '') => {
  if (body.includes('</aside>') && body.includes('aria-label="Museum"')) h = Math.max(h, 1040)
  boards[name] = { w, h, title }
  fs.writeFileSync(P + name + '.dc.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700${fam}&display=swap">
<style>
body{margin:0}
a{color:${ACC}}a:hover{color:#142a82}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #b45309;outline-offset:2px}
input[type=range],input[type=checkbox],input[type=radio]{accent-color:${ACC}}
input[type=checkbox],input[type=radio]{width:20px;height:20px;flex:none}
</style>
</helmet>
<div style="background: #ffffff; color: ${INK}; font-family: 'Hanken Grotesk', system-ui, sans-serif; font-size: 16px; line-height: 1.45">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
${script || 'class Component extends DCLogic { renderVals() { return {}; } }'}
</script>
</body>
</html>
`)
}

require('./more.cjs')({ page, shell, head, field, select, link, opts, pri, sec, inp, lab, h1, h2, th, td, b0, INK, MUTE, LINE, ACC, SOFT, TINT, IMG })

// ================================================================ 2 New museum
page('New', 'New museum', 1440, 1010, shell('', `${head('New museum')}
<div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
<div style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 28px">
<section style="display: flex; flex-direction: column; gap: 14px"><h2 style="${h2}">Name</h2>
${grid(230, field('Name', '<input type="text" value="{{name}}" onInput="{{ rename }}" style="' + inp + '">') + field('Craft', input('Weaving')) + field('Web address', '<input type="text" value="{{slug}}" readonly style="' + inp + '">', 'Made from the name. You can change it until the museum opens.'))}</section>
<section style="display: flex; flex-direction: column; gap: 14px"><h2 style="${h2}" id="from">Start from</h2>
<div role="group" aria-labelledby="from" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px">
<sc-for list="{{bases}}" as="b" hint-placeholder-count="3"><button type="button" onClick="{{b.pick}}" aria-pressed="{{b.on}}" style="font: inherit; text-align: left; padding: 14px 16px; min-height: 104px; border-radius: 6px; cursor: pointer; border: 2px solid {{b.edge}}; background: {{b.bg}}; color: ${INK}"><span style="display: block; font-weight: 600">{{b.name}}</span><span style="display: block; font-size: 15px; color: ${MUTE}">{{b.text}}</span></button></sc-for>
</div></section>
<section style="display: flex; flex-direction: column; gap: 6px"><h2 style="${h2}">What it has</h2>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 0 28px">
<sc-for list="{{parts}}" as="p" hint-placeholder-count="12"><label style="display: flex; align-items: center; gap: 12px; min-height: 48px; border-bottom: 1px solid ${LINE}; cursor: pointer"><input type="checkbox" checked="{{p.on}}" onChange="{{p.flip}}"><span>{{p.name}}</span></label></sc-for>
</div></section>
</div>
<aside aria-label="What will be made" style="flex: 1 1 300px; max-width: 400px; box-sizing: border-box; padding: 22px 24px; background: ${SOFT}; border-radius: 8px; display: flex; flex-direction: column; gap: 14px">
<h2 style="${h2}">{{name}}</h2>
<dl style="margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 10px 20px">
<dt style="color: ${MUTE}">Rooms</dt><dd style="margin: 0">{{rooms}}</dd>
<dt style="color: ${MUTE}">Features</dt><dd style="margin: 0">{{n}} chosen</dd>
<dt style="color: ${MUTE}">Languages</dt><dd style="margin: 0">English and 22 more</dd>
<dt style="color: ${MUTE}">Sign-in</dt><dd style="margin: 0">The same Google sign-in</dd>
<dt style="color: ${MUTE}">Storage</dt><dd style="margin: 0">Its own part of the shared database and files</dd>
<dt style="color: ${MUTE}">Visitors</dt><dd style="margin: 0">See nothing until you open it</dd>
</dl>
${link('Settings', 'Create as a draft', pri + '; justify-content: center')}
</aside></div>`, false), `const B = [['A museum you have', 'Takes its rooms, settings and content types. Works stay behind.', '21, from The Carved Mountain'], ['A plan file', 'Rooms, doors and stands come from the drawing.', 'Read from the file'], ['Empty', 'One room, all settings at their usual values.', '1']];
const F = ['Guided walks', 'Films', 'Games', 'Workshop you can use', 'Shop', 'Meet the maker', 'Visitor prints', 'Comments', 'Hours of the day', 'Weather', 'Sound and music', 'Headset (VR)', 'Live tours', 'Text-only guide'];
class Component extends DCLogic {
  state = { name: 'Woven India', base: 0, off: { 4: true, 6: true } };
  renderVals() {
    const { name, base, off } = this.state;
    return { name, slug: (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'museum'), rooms: B[base][2], n: F.filter((_, i) => !off[i]).length, rename: (e) => this.setState({ name: e.target.value }),
      bases: B.map((b, i) => ({ name: b[0], text: b[1], on: i === base, edge: i === base ? '${ACC}' : '${LINE}', bg: i === base ? '${TINT}' : '#ffffff', pick: () => this.setState({ base: i }) })),
      parts: F.map((f, i) => ({ name: f, on: !off[i], flip: () => this.setState({ off: { ...off, [i]: !off[i] } }) })) };
  }
}`)

// ================================================================ 3 Content: table with bulk edit
const WORKS = [['Marcus Aurelius', 'Sculpture', 'The White Gallery', 'marble-n7', 1.05, 1, 'Live'], ['The Empress Claudia Octavia', 'Sculpture', 'The White Gallery', 'marble-s7', 1.15, 1, 'Live'], ['Torso of a Kouros', 'Sculpture', 'The White Gallery', 'marble-n6', 1.5, 1, 'Live'], ['Torso of Dionysos', 'Sculpture', 'The White Gallery', 'marble-s6', 1.6, 1, 'Changed'], ['Inscribed Block Statue', 'Sculpture', 'The White Gallery', 'marble-n2', 1.25, 1.6, 'Live'], ['The Goddess Sekhmet', 'Sculpture', 'The White Gallery', 'marble-n4', 2.3, 1.3, 'Live'], ['Durga Slaying Mahisha', 'Sculpture', 'The Sanctum', 'sanctum-1', 1.75, 1.25, 'Changed'], ['Buddha Calling on Earth to Witness', 'Sculpture', 'Hall of Pillars', 'hall-w1', 1.75, 1.5, 'Live'], ['Colossal Head 6, San Lorenzo', 'Sculpture', 'The Descent', 'well-north', 2.9, 1, 'Live'], ['Krishna with the Flute', 'Sculpture', 'The Bazaar', 'bazaar-c2', 2, 1, 'Facts missing']]
page('Content', 'Content', 1440, 1010, shell('Content', `${head('Content', `<button type="button" style="${sec}">Import</button><button type="button" style="${sec}">Export</button>${link('Editor', 'New work', pri)}`)}
<div role="group" aria-label="Kind of content" style="display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 1px solid ${LINE}">
${['Sculptures', 'Pictures', 'Objects', 'Panels', 'Videos', 'Walks and films', 'Rooms', 'Makers', 'Shop', 'Files'].map((t, i) => `<button type="button" onClick="{{ k${i} }}" aria-pressed="{{ o${i} }}" style="font: inherit; min-height: 44px; padding: 0 12px; border: 0; border-bottom: 3px solid {{ c${i} }}; background: transparent; color: ${INK}; cursor: pointer">${t}</button>`).join('')}
</div>
<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end">
<div style="flex: 2 1 220px">${field('Search', '<input type="search" value="{{q}}" onInput="{{ find }}" placeholder="Title or stand" style="' + inp + '">')}</div>
<div style="flex: 1 1 170px">${field('Room', '<select onChange="{{ pickRoom }}" style="' + inp + '">' + opts(['Every room', 'The White Gallery', 'The Sanctum', 'Hall of Pillars', 'The Descent', 'The Bazaar']) + '</select>')}</div>
<div style="flex: 1 1 150px">${field('State', '<select onChange="{{ pickState }}" style="' + inp + '">' + opts(['Any state', 'Live', 'Changed', 'Facts missing']) + '</select>')}</div>
<div style="flex: 1 1 170px">${field('Saved view', select(['Everything', 'No Tamil label yet', 'Without a licence', 'My changes'], 'Everything'))}</div>
<button type="button" onClick="{{ dense }}" aria-pressed="{{tight}}" style="${sec}">Closer rows</button>
</div>
<sc-if value="{{some}}" hint-placeholder-val="{{ true }}">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 16px; background: ${TINT}; border-radius: 6px">
<div role="status" style="font-weight: 600; min-height: 44px; display: flex; align-items: center; margin-right: 8px">{{picked}}</div>
<div style="flex: 0 1 200px">${field('Change', '<select onChange="{{ pickField }}" style="' + inp + '">' + opts(['Light', 'Height as shown (m)']) + '</select>')}</div>
<div style="flex: 0 1 120px">${field('To', '<input type="number" step="0.05" min="0" value="{{to}}" onInput="{{ setTo }}" style="' + inp + '">')}</div>
<button type="button" onClick="{{ apply }}" style="${pri}">Change all chosen</button>
<button type="button" onClick="{{ undo }}" style="${sec}">Undo</button>
</div></sc-if>
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 900px">
<thead><tr><th style="${th}; width: 24px"><input type="checkbox" aria-label="Choose all" checked="{{all}}" onChange="{{ flipAll }}"></th>${['Title', 'Room', 'Stand', 'Height (m)', 'Light', 'State'].map((t) => `<th scope="col" style="${th}">${t}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{rows}}" as="r" hint-placeholder-count="10"><tr style="background: {{r.bg}}">
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}"><input type="checkbox" aria-label="{{r.say}}" checked="{{r.on}}" onChange="{{r.flip}}"></td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}"><a href="Editor.dc.html" style="font-weight: 600">{{r.title}}</a></td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}">{{r.room}}</td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}; color: ${MUTE}">{{r.stand}}</td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}; font-variant-numeric: tabular-nums">{{r.height}}</td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}; font-variant-numeric: tabular-nums">{{r.light}}</td>
<td style="padding: {{pad}} 14px; border-bottom: 1px solid ${LINE}">{{r.state}}</td>
</tr></sc-for></tbody></table></div>
<div role="status" style="color: ${MUTE}">{{count}}</div>`), `const W = ${JSON.stringify(WORKS)};
class Component extends DCLogic {
  state = { q: '', room: 'Every room', st: 'Any state', on: { 0: true, 1: true, 2: true }, set: {}, field: 5, to: 1.2, tight: false, kind: 0 };
  renderVals() {
    const s = this.state, w = s.q.toLowerCase();
    const val = (i, f) => (s.set[i] && s.set[i][f] !== undefined ? s.set[i][f] : W[i][f]);
    const list = s.kind === 0 ? W.map((r, i) => i).filter((i) => (W[i][0] + ' ' + W[i][3]).toLowerCase().includes(w) && (s.room === 'Every room' || W[i][2] === s.room) && (s.st === 'Any state' || W[i][6] === s.st || (s.st === 'Changed' && s.set[i]))) : [];
    const chosen = list.filter((i) => s.on[i]), out = {};
    for (let k = 0; k < 10; k++) { out['o' + k] = s.kind === k; out['c' + k] = s.kind === k ? '${ACC}' : 'transparent'; out['k' + k] = () => this.setState({ kind: k }); }
    return { ...out, q: s.q, to: s.to, tight: s.tight, pad: s.tight ? '5px' : '13px', some: chosen.length > 0, picked: chosen.length + ' chosen', all: list.length > 0 && chosen.length === list.length,
      count: s.kind ? 'The same table, with the fields of this kind.' : list.length + ' shown. This example holds 10 works.',
      find: (e) => this.setState({ q: e.target.value }), pickRoom: (e) => this.setState({ room: e.target.value }), pickState: (e) => this.setState({ st: e.target.value }), dense: () => this.setState({ tight: !s.tight }),
      pickField: (e) => this.setState({ field: e.target.value === 'Light' ? 5 : 4 }), setTo: (e) => this.setState({ to: e.target.value }), undo: () => this.setState({ set: {} }),
      apply: () => { const set = { ...s.set }; chosen.forEach((i) => { set[i] = { ...set[i], [s.field]: Number(s.to) }; }); this.setState({ set }); },
      flipAll: () => { const on = { ...s.on }, to = chosen.length !== list.length; list.forEach((i) => { on[i] = to; }); this.setState({ on }); },
      rows: list.map((i) => ({ title: W[i][0], room: W[i][2], stand: W[i][3], height: Number(val(i, 4)).toFixed(2), light: Number(val(i, 5)).toFixed(2), state: s.set[i] ? 'Changed' : W[i][6], say: 'Choose ' + W[i][0], on: !!s.on[i], bg: s.on[i] ? '#f5f7fe' : '#ffffff', flip: () => this.setState({ on: { ...s.on, [i]: !s.on[i] } }) })) };
  }
}`)

// ================================================================ 4 Editor: every field
const num = (key, label, unit, note) => `<div style="display: grid; grid-template-columns: minmax(0, 1fr) 118px; gap: 4px 14px; align-items: center">
<label for="n-${key}" style="${lab}; grid-column: 1 / -1">${label}</label>
<input type="range" aria-label="${label}, slider" min="{{${key}Min}}" max="{{${key}Max}}" step="{{${key}Step}}" value="{{${key}}}" onInput="{{ ${key}Set }}" style="width: 100%; height: 44px; margin: 0">
<span style="display: flex; align-items: center; gap: 6px"><input id="n-${key}" type="number" min="{{${key}Min}}" max="{{${key}Max}}" step="{{${key}Step}}" value="{{${key}}}" onInput="{{ ${key}Set }}" style="${inp}; padding: 0 8px"><span style="color: ${MUTE}; width: 20px">${unit}</span></span>
<div style="grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 28px; font-size: 14px; color: ${MUTE}"><span>{{${key}From}}</span><sc-if value="{{${key}Own}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{ ${key}Back }}" aria-label="Use the ${note} value for ${label}" style="font: inherit; font-weight: 600; color: ${ACC}; background: none; border: 0; min-height: 28px; padding: 0 4px; cursor: pointer; text-decoration: underline">Use that value</button></sc-if></div>
</div>`
var tick = (t, on = true) => `<label style="display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer"><input type="checkbox"${on ? ' checked' : ''}><span>${t}</span></label>`
const TABS = {
  Label: `${field('Title', input('Durga Slaying Mahisha'))}${field('Story', `<textarea rows="5" style="${inp}; padding: 10px 12px; line-height: 1.45; resize: vertical">The goddess stands over the buffalo demon, a weapon in every raised hand. The whole struggle has been cut from a single upright slab, and the slab is still there behind it.</textarea>`)}${grid(150, field('Place', input('')) + field('Date', input('')) + field('Material', input('')) + field('Maker', select(['No maker card', 'Choose from Makers'], 'No maker card')), 14)}${field('Described for people who cannot see it', `<textarea rows="3" style="${inp}; padding: 10px 12px; line-height: 1.45; resize: vertical"></textarea>`, 'Empty. Screen readers and the text-only guide use this.')}${tick('These facts are confirmed', false)}`,
  Place: `${grid(150, field('Room', select(['The Sanctum', 'Hall of Pillars', 'The White Gallery'], 'The Sanctum')) + field('Stand', select(['sanctum-1'], 'sanctum-1')), 14)}${num('height', 'Height as shown', 'm', 'model’s own')}${num('turn', 'Turn', '°', 'stand’s')}${num('side', 'Left or right on the stand', 'm', 'stand’s')}${num('real', 'Real height', 'm', 'empty')}`,
  Light: `${num('light', 'Light', '×', 'room’s')}${num('warmth', 'Warmth', 'K', 'room’s')}${num('polish', 'Polish', '', 'museum’s')}${field('Stone colour', input('As in the scan'), 'Only for scans that came without colour.')}`,
  Model: `${field('3D model', input('/pieces/durga'))}${grid(150, field('Licence', select(['Workshop', 'CC0', 'CC BY 4.0'], 'Workshop')) + field('Credit', input('The workshop collection')), 14)}${field('Link to the original', input(''))}${field('Picture shown before it loads', select(['Made from the model', 'Choose a file'], 'Made from the model'))}${field('Which model on a weak computer', select(['The same, full model', 'A lighter copy'], 'The same, full model'))}`,
  Rules: `${tick('On show')}${tick('On hold: hide it from visitors at once', false)}${tick('Visitors can look at it closely')}${tick('Visitors can bring their own lamp')}${tick('Part of the guided walk')}${tick('Can be a copy in the Bazaar', false)}${grid(150, field('Show from', '<input type="date" style="' + inp + '">') + field('Show until', '<input type="date" style="' + inp + '">'), 14)}${field('Extra data', `<textarea rows="4" spellcheck="false" style="${inp}; padding: 10px 12px; font-family: ui-monospace, Consolas, monospace; font-size: 14px; resize: vertical">{ "room": "sanctum" }</textarea>`)}`,
}
const TK = Object.keys(TABS)
page('Editor', 'Edit a work', 1440, 830, `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 24px; border-bottom: 1px solid ${LINE}">
${link('Content', 'Back to Content', 'min-height: 44px; font-weight: 600')}
<h1 style="margin: 0; font-size: 22px; font-weight: 600; flex: 1 1 260px">Durga Slaying Mahisha</h1>
<div role="status" style="color: ${MUTE}">{{note}}</div>
<button type="button" onClick="{{ undo }}" style="${sec}">Undo all</button>
${link('Publish', 'Review and publish', pri)}
</div>
<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<nav aria-label="Works by room" style="flex: 0 0 230px; box-sizing: border-box; padding: 18px 12px; background: ${SOFT}; border-right: 1px solid ${LINE}; display: flex; flex-direction: column; gap: 2px">
<div style="padding: 0 0 12px">${field('Find a work', '<input type="search" placeholder="Title or stand" style="' + inp + '">')}</div>
${[['The Sanctum', ['Durga Slaying Mahisha']], ['Hall of Pillars', ['Buddha Calling on Earth to Witness']], ['The White Gallery', ['Marcus Aurelius', 'The Goddess Sekhmet', 'Torso of a Kouros', 'Torso of Dionysos']], ['The Descent', ['Colossal Head 6, San Lorenzo']], ['The Bazaar', ['Krishna with the Flute']]].map(([r, w]) => `<div style="font-size: 14px; font-weight: 600; color: ${MUTE}; padding: 12px 10px 2px">${r}</div>${w.map((t) => `<a href="Editor.dc.html"${t.startsWith('Durga') ? ' aria-current="page"' : ''} style="display: flex; align-items: center; min-height: 40px; padding: 2px 10px; border-radius: 6px; text-decoration: none; line-height: 1.25; ${t.startsWith('Durga') ? `background: ${TINT}; color: ${ACC}; font-weight: 600` : `color: ${INK}`}">${t}</a>`).join('')}`).join('\n')}
</nav>
<section aria-label="The work in its room" style="flex: 3 1 480px; min-width: 0; background: #1b1713; display: flex; flex-direction: column">
<div style="display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; padding: 10px 16px; color: #ffffff">
<label style="display: flex; align-items: center; gap: 8px">Hour <select style="font: inherit; min-height: 44px; padding: 0 10px; border-radius: 6px; border: 1px solid #8b8f99; background: #2b2622; color: #ffffff">${opts(['Day', 'Evening', 'Night'])}</select></label>
<label style="display: flex; align-items: center; gap: 8px">Picture <select style="font: inherit; min-height: 44px; padding: 0 10px; border-radius: 6px; border: 1px solid #8b8f99; background: #2b2622; color: #ffffff">${opts(['High', 'Medium', 'Low', 'Phone', 'Headset'])}</select></label>
<label style="display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; margin-left: auto"><input type="checkbox" checked="{{old}}" onChange="{{ flipOld }}">Show what visitors see now</label>
</div>
<div style="position: relative; overflow: hidden; flex: 1 1 auto; min-height: 610px">
<img src="${IMG.sanctum}" alt="The Sanctum: the carved slab of Durga on a dark stand, one lamp beside it" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: {{shine}}">
</div>
<div style="padding: 12px 16px; color: #ffffff; display: flex; flex-wrap: wrap; gap: 6px 24px; font-size: 15px"><span>{{line}}</span><span style="color: #c9ccd4">Arrow keys move it, plus and minus change its height.</span></div>
</section>
<section aria-label="Everything about this work" style="flex: 1 1 380px; max-width: 460px; min-width: 0; box-sizing: border-box; border-left: 1px solid ${LINE}">
<div role="group" aria-label="Part" style="display: flex; flex-wrap: wrap; border-bottom: 1px solid ${LINE}; padding: 0 10px">
${TK.map((t, i) => `<button type="button" onClick="{{ g${i} }}" aria-pressed="{{ p${i} }}" style="font: inherit; min-height: 48px; padding: 0 12px; border: 0; border-bottom: 3px solid {{ u${i} }}; background: transparent; color: ${INK}; cursor: pointer">${t}</button>`).join('')}
</div>
${TK.map((t, i) => `<sc-if value="{{ p${i} }}" hint-placeholder-val="{{ ${i === 2} }}"><div style="padding: 20px 22px; display: flex; flex-direction: column; gap: 18px">${TABS[t]}</div></sc-if>`).join('\n')}
<div style="padding: 0 22px 22px; display: flex; flex-wrap: wrap; gap: 8px">${link('Words', 'Its words in 22 languages', sec)}${link('Agents', 'Ask an agent', sec)}<button type="button" onClick="{{ hist }}" aria-expanded="{{open}}" style="${sec}">Earlier versions</button></div>
<sc-if value="{{open}}" hint-placeholder-val="{{ false }}"><ol style="margin: 0; padding: 0 22px 22px 40px; display: flex; flex-direction: column; gap: 8px"><li>Light 1.00 became 1.25</li><li>Moved from the Hall to the Sanctum</li><li>Added</li></ol></sc-if>
</section></div>`, `const F = { light: [1.25, 1, 0, 3, 0.05, 'the room'], warmth: [2500, 3400, 1800, 6500, 100, 'the room'], polish: [0.08, 0.08, 0, 1, 0.01, 'the museum'], height: [1.75, 1.75, 0.1, 6, 0.05, 'the model'], turn: [0, 0, -180, 180, 1, 'the stand'], side: [0, 0, -0.6, 0.6, 0.01, 'the stand'], real: [0, 0, 0, 20, 0.01, 'nothing stated'] };
class Component extends DCLogic {
  state = { tab: 2, v: {}, old: false, open: false };
  renderVals() {
    const { tab, v, old, open } = this.state, out = {};
    for (let i = 0; i < ${TK.length}; i++) { out['p' + i] = tab === i; out['u' + i] = tab === i ? '${ACC}' : 'transparent'; out['g' + i] = () => this.setState({ tab: i }); }
    for (const k in F) { const f = F[k], x = v[k] === undefined ? f[0] : v[k];
      out[k] = x; out[k + 'Min'] = f[2]; out[k + 'Max'] = f[3]; out[k + 'Step'] = f[4]; out[k + 'Own'] = Number(x) !== f[1];
      out[k + 'From'] = Number(x) === f[1] ? 'Comes from ' + f[5] : 'Set for this work. From ' + f[5] + ': ' + f[1];
      out[k + 'Set'] = (e) => this.setState({ v: { ...v, [k]: e.target.value } }); out[k + 'Back'] = () => this.setState({ v: { ...v, [k]: f[1] } }); }
    const n = Object.keys(v).filter((k) => Number(v[k]) !== F[k][0]).length, L = old ? 1.25 : Number(out.light), K = old ? 2500 : Number(out.warmth);
    return { ...out, old, open, hist: () => this.setState({ open: !open }), flipOld: () => this.setState({ old: !old }), undo: () => this.setState({ v: {} }),
      note: n === 0 ? 'No changes' : n === 1 ? '1 change, kept as a draft' : n + ' changes, kept as a draft',
      shine: 'brightness(' + (0.45 + L * 0.44).toFixed(2) + ') saturate(' + Math.max(0.35, 1.3 - (K - 1800) / 5000).toFixed(2) + ')',
      line: old ? 'What visitors see now' : Number(out.height).toFixed(2) + ' m high, turned ' + out.turn + '°, ' + Number(out.side).toFixed(2) + ' m from the middle' };
  }
}`)

// ================================================================ 5 Settings
const S = require('./deep.cjs')({ page, shell, head, field, select, link, opts, tick, pri, sec, inp, lab, h1, h2, th, td, b0, INK, MUTE, LINE, ACC, SOFT, TINT, IMG })
page('Settings', 'Settings', 1440, 900, shell('Settings', `${head('Settings', `<div role="status" style="color: ${MUTE}">{{note}}</div>${link('Publish', 'Review and publish', pri)}`)}
<div style="display: flex; flex-wrap: wrap; gap: 28px 40px; align-items: flex-start">
<div style="flex: 0 1 230px; display: flex; flex-direction: column; gap: 14px">
${field('Find a setting', '<input type="search" value="{{q}}" onInput="{{ find }}" placeholder="For example: speed" style="' + inp + '">')}
<div role="group" aria-label="Settings" style="display: flex; flex-direction: column; gap: 2px"><sc-for list="{{groups}}" as="g" hint-placeholder-count="7"><button type="button" onClick="{{g.pick}}" aria-pressed="{{g.on}}" style="font: inherit; text-align: left; min-height: 44px; padding: 0 12px; border: 0; border-radius: 6px; cursor: pointer; background: {{g.bg}}; color: {{g.ink}}">{{g.name}}</button></sc-for></div>
</div>
<section aria-label="Values" style="flex: 1 1 480px; min-width: 0">
<div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; padding-bottom: 16px; border-bottom: 1px solid ${INK}">
<h2 style="${h2}; flex: 1 1 200px; min-height: 44px; display: flex; align-items: center">{{title}}</h2>
<div style="flex: 0 1 260px">${field('Set for', '<select onChange="{{ level }}" style="' + inp + '">' + opts(['This museum', 'One room: The Sanctum', 'All museums']) + '</select>')}</div></div>
<sc-for list="{{rows}}" as="r" hint-placeholder-count="5"><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 24px; padding: 14px 0; border-bottom: 1px solid ${LINE}">
<div style="flex: 1 1 260px"><label for="{{r.id}}" style="${lab}; font-size: 16px">{{r.name}}</label><div style="font-size: 14px; color: ${MUTE}">{{r.from}}</div></div>
<div style="flex: 0 1 270px; display: flex; align-items: center; min-height: 44px">
<sc-if value="{{r.isNum}}" hint-placeholder-val="{{ true }}"><input id="{{r.id}}" type="number" step="any" value="{{r.v}}" onInput="{{r.set}}" style="${inp}; max-width: 130px"></sc-if>
<sc-if value="{{r.isBool}}" hint-placeholder-val="{{ false }}"><input id="{{r.id}}" type="checkbox" checked="{{r.v}}" onChange="{{r.flip}}" style="width: 24px; height: 24px"></sc-if>
<sc-if value="{{r.isSel}}" hint-placeholder-val="{{ false }}"><select id="{{r.id}}" value="{{r.v}}" onChange="{{r.set}}" style="${inp}"><sc-for list="{{r.opts}}" as="o" hint-placeholder-count="3"><option value="{{o}}">{{o}}</option></sc-for></select></sc-if>
</div>
<div style="flex: 0 0 130px; min-height: 44px"><sc-if value="{{r.own}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{r.back}}" aria-label="{{r.say}}" style="${sec}">Reset</button></sc-if></div>
</div></sc-for>
</section></div>`), `const S = ${JSON.stringify(S)}, NAMES = Object.keys(S);
class Component extends DCLogic {
  state = { g: 'Walking', q: '', v: {}, lv: 'This museum' };
  renderVals() {
    const { g, q, v, lv } = this.state, w = q.trim().toLowerCase();
    const up = lv === 'All museums' ? 'the usual value' : lv === 'This museum' ? 'all museums' : 'this museum';
    const list = (w ? NAMES.flatMap((n) => S[n].map((s) => [n, s])) : S[g].map((s) => [g, s])).filter(([, s]) => s[0].toLowerCase().includes(w));
    return { q, title: w ? 'Found: ' + list.length : g, find: (e) => this.setState({ q: e.target.value }), level: (e) => this.setState({ lv: e.target.value.split(':')[0] }),
      note: Object.keys(v).length ? Object.keys(v).length + ' changed, kept as a draft' : 'No changes',
      groups: NAMES.map((n) => ({ name: n, on: n === g && !w, bg: n === g && !w ? '${TINT}' : 'transparent', ink: n === g && !w ? '${ACC}' : '${INK}', pick: () => this.setState({ g: n, q: '' }) })),
      rows: list.map(([n, s], i) => { const key = lv + n + s[0], multi = Array.isArray(s[2]), base = s[3], first = lv === 'This museum' && !multi ? s[2] : base, x = key in v ? v[key] : first, own = String(x) !== String(base);
        const put = (y) => this.setState({ v: { ...v, [key]: y } });
        return { id: 'set' + i, name: s[0], v: x, opts: multi ? s[2] : [], isNum: s[1] === 'n', isBool: s[1] === 'b', isSel: multi, own, say: 'Reset ' + s[0], from: own ? 'Set here. From ' + up + ': ' + (base === true ? 'on' : base === false ? 'off' : base) : 'Comes from ' + up, set: (e) => put(e.target.value), flip: () => put(!x), back: () => put(base) }; }) };
  }
}`)

// ================================================================ 6 Content types
page('Types', 'Content types', 1440, 900, shell('Content types', `${head('Content types', `<button type="button" style="${sec}">New type</button>`)}
<div style="display: flex; flex-wrap: wrap; gap: 28px 40px; align-items: flex-start">
<section aria-label="Fields" style="flex: 2 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px"><div style="flex: 0 1 260px">${field('Type', select(['Sculpture', 'Picture', 'Object', 'Panel', 'Video', 'Room', 'Shop item'], 'Sculpture'))}</div><div role="status" style="min-height: 44px; display: flex; align-items: center; color: ${MUTE}">{{count}}</div></div>
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 620px"><thead><tr>${['Field', 'Kind', 'Must be filled', 'In every language', 'Order'].map((t) => `<th scope="col" style="${th}">${t}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{fields}}" as="f" hint-placeholder-count="9"><tr>
<td style="${td}; font-weight: 600">{{f.name}}</td><td style="${td}">{{f.kind}}</td>
<td style="${td}"><input type="checkbox" aria-label="{{f.sayMust}}" checked="{{f.must}}" onChange="{{f.flipMust}}"></td>
<td style="${td}"><input type="checkbox" aria-label="{{f.sayAll}}" checked="{{f.all}}" onChange="{{f.flipAll}}"></td>
<td style="${td}"><button type="button" onClick="{{f.up}}" aria-label="{{f.sayUp}}" style="${sec}; padding: 0 12px">Up</button></td>
</tr></sc-for></tbody></table></div></section>
<section aria-labelledby="add" style="flex: 1 1 300px; max-width: 400px; box-sizing: border-box; padding: 22px 24px; background: ${SOFT}; border-radius: 8px; display: flex; flex-direction: column; gap: 16px">
<h2 id="add" style="${h2}">Add a field</h2>
${field('Name', '<input type="text" value="{{name}}" onInput="{{ rename }}" style="' + inp + '">')}
${field('Kind', '<select value="{{kind}}" onChange="{{ pickKind }}" style="' + inp + '">' + opts(['Number', 'Short text', 'Long text', 'Yes or no', 'Choice from a list', 'Date', 'Colour', 'Picture, sound or model', 'Link to another item', 'Place in the museum', 'Group of fields'], 'Number') + '</select>')}
${field('Used by', select(['Only this museum', 'All museums'], 'Only this museum'))}
<button type="button" onClick="{{ add }}" style="${pri}">Add field</button>
<div style="font-size: 15px; color: ${MUTE}">The field appears at once in the editor, the table, the import file and the languages.</div>
</section></div>`), `class Component extends DCLogic {
  state = { name: 'Weight (kg)', kind: 'Number', f: [['Title', 'Short text', 1, 1], ['Story', 'Long text', 1, 1], ['Place', 'Short text', 0, 1], ['Date', 'Short text', 0, 1], ['Material', 'Short text', 0, 1], ['Stand', 'Place in the museum', 1, 0], ['Height as shown', 'Number', 1, 0], ['3D model', 'Picture, sound or model', 1, 0], ['Licence', 'Choice from a list', 1, 0]] };
  renderVals() {
    const { name, kind, f } = this.state;
    const put = (i, k) => () => this.setState({ f: f.map((r, j) => (j === i ? r.map((x, n) => (n === k ? 1 - x : x)) : r)) });
    return { name, kind, count: f.length + ' fields shown', rename: (e) => this.setState({ name: e.target.value }), pickKind: (e) => this.setState({ kind: e.target.value }),
      add: () => { if (name.trim()) this.setState({ f: [[name.trim(), kind, 0, 0], ...f], name: '' }); },
      fields: f.map((r, i) => ({ name: r[0], kind: r[1], must: !!r[2], all: !!r[3], sayMust: r[0] + ' must be filled', sayAll: r[0] + ' in every language', sayUp: 'Move ' + r[0] + ' up', flipMust: put(i, 2), flipAll: put(i, 3), up: () => { if (i) { const g = f.slice(); [g[i - 1], g[i]] = [g[i], g[i - 1]]; this.setState({ f: g }); } } })) };
  }
}`)

// ================================================================ 7 Languages
const W = JSON.parse(fs.readFileSync(D + 'words.json')), N = { as: ['Assamese', 'অসমীয়া'], bn: ['Bengali', 'বাংলা'], brx: ['Bodo', 'बर’'], doi: ['Dogri', 'डोगरी'], gu: ['Gujarati', 'ગુજરાતી'], hi: ['Hindi', 'हिन्दी'], kn: ['Kannada', 'ಕನ್ನಡ'], ks: ['Kashmiri', 'کٲشُر'], kok: ['Konkani', 'कोंकणी'], mai: ['Maithili', 'मैथिली'], ml: ['Malayalam', 'മലയാളം'], mni: ['Manipuri', 'ꯃꯤꯇꯩꯂꯣꯟ'], mr: ['Marathi', 'मराठी'], ne: ['Nepali', 'नेपाली'], or: ['Odia', 'ଓଡ଼ିଆ'], pa: ['Punjabi', 'ਪੰਜਾਬੀ'], sa: ['Sanskrit', 'संस्कृतम्'], sat: ['Santali', 'ᱥᱟᱱᱛᱟᱲᱤ'], sd: ['Sindhi', 'سنڌي'], ta: ['Tamil', 'தமிழ்'], te: ['Telugu', 'తెలుగు'], ur: ['Urdu', 'اردو'] }
const fam = ['Noto+Sans+Devanagari', 'Noto+Sans+Bengali', 'Noto+Sans+Gujarati', 'Noto+Sans+Gurmukhi', 'Noto+Sans+Kannada', 'Noto+Sans+Malayalam', 'Noto+Sans+Oriya', 'Noto+Sans+Tamil', 'Noto+Sans+Telugu', 'Noto+Naskh+Arabic', 'Noto+Sans+Meetei+Mayek', 'Noto+Sans+Ol+Chiki'].map((f) => `&family=${f}:wght@400;600`).join('')
const FF = "font-family: 'Hanken Grotesk', 'Noto Sans Devanagari', 'Noto Sans Bengali', 'Noto Sans Gujarati', 'Noto Sans Gurmukhi', 'Noto Sans Kannada', 'Noto Sans Malayalam', 'Noto Sans Oriya', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Naskh Arabic', 'Noto Sans Meetei Mayek', 'Noto Sans Ol Chiki', sans-serif"
page('Words', 'Languages', 1440, 960, shell('Languages', `${head('Languages', `<button type="button" style="${sec}">Export for a translator</button>`)}
<div style="${FF}; display: flex; flex-wrap: wrap; gap: 28px 36px; align-items: flex-start">
<div role="group" aria-label="Language" style="flex: 1 1 380px; max-width: 460px; display: grid; grid-template-columns: repeat(auto-fill, minmax(136px, 1fr)); gap: 6px">
<sc-for list="{{langs}}" as="l" hint-placeholder-count="22"><button type="button" onClick="{{l.pick}}" aria-pressed="{{l.on}}" style="font: inherit; text-align: left; min-height: 62px; padding: 6px 12px; border-radius: 6px; cursor: pointer; border: 1px solid {{l.edge}}; background: {{l.bg}}; color: ${INK}"><span style="display: block; font-weight: 600; line-height: 1.4">{{l.native}}</span><span style="display: block; font-size: 14px; color: ${MUTE}">{{l.name}}{{l.mark}}</span></button></sc-for>
</div>
<section aria-label="Words" style="flex: 2 1 480px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; align-items: center; gap: 16px"><img src="${IMG.marcus}" alt="Marble head of Marcus Aurelius" style="width: 84px; height: 84px; object-fit: cover; border-radius: 6px"><div style="flex: 1"><h2 style="${h2}; font-size: 22px">Marcus Aurelius</h2><div style="color: ${MUTE}">The White Gallery, stand marble-n7</div></div></div>
${[['Title', 'Marcus Aurelius', 'title', 2], ['Story', 'The beard was made with a drill: hundreds of holes, joined into curls.', 'text', 4]].map(([l, en, k, r]) => `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 8px 20px; padding-top: 16px; border-top: 1px solid ${LINE}"><div><div style="${lab}">${l}, English</div><div style="padding-top: 8px">${en}</div></div><div style="display: flex; flex-direction: column; gap: 6px"><label for="w-${k}" style="${lab}">${l}, {{name}}</label><textarea id="w-${k}" lang="{{id}}" dir="{{dir}}" rows="${r}" value="{{${k}}}" onInput="{{ ${k}Set }}" style="${inp}; ${FF}; padding: 10px 12px; font-size: 18px; line-height: 1.6; resize: vertical"></textarea></div></div>`).join('')}
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><button type="button" onClick="{{ read }}" style="${pri}">{{action}}</button><button type="button" style="${sec}">Listen</button><button type="button" onClick="{{ next }}" style="${sec}">Next language</button><div role="status">{{state}}</div></div>
</section></div>`), `const L = ${JSON.stringify(Object.keys(N).map((k) => [k, ...N[k], ...W[k]]))};
class Component extends DCLogic {
  state = { id: 'ta', done: {}, own: {} };
  renderVals() {
    const { id, done, own } = this.state, i = L.findIndex((l) => l[0] === id), c = L[i], o = own[id] || {};
    const put = (k) => (e) => this.setState({ own: { ...own, [id]: { ...o, [k]: e.target.value } }, done: { ...done, [id]: false } });
    return { id, name: c[1], title: o.title === undefined ? c[3] : o.title, text: o.text === undefined ? c[4] : o.text, titleSet: put('title'), textSet: put('text'), dir: ['ks', 'sd', 'ur'].includes(id) ? 'rtl' : 'ltr',
      state: done[id] ? 'Read by a person.' : 'Draft. No fluent reader has read it yet.', action: done[id] ? 'Back to draft' : 'Mark as read and right', read: () => this.setState({ done: { ...done, [id]: !done[id] } }), next: () => this.setState({ id: L[(i + 1) % L.length][0] }),
      langs: L.map((l) => ({ name: l[1], native: l[2], mark: done[l[0]] ? ', read' : ', draft', on: l[0] === id, bg: l[0] === id ? '${TINT}' : '#ffffff', edge: l[0] === id ? '${ACC}' : '${LINE}', pick: () => this.setState({ id: l[0] }) })) };
  }
}`, fam)

// ================================================================ 8 Publishing
page('Publish', 'Publishing', 1440, 960, shell('Publishing', `${head('{{head}}', `<button type="button" onClick="{{ later }}" aria-pressed="{{night}}" style="${sec}">{{laterLabel}}</button><button type="button" onClick="{{ go }}" style="${pri}">{{goLabel}}</button>`)}
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 820px"><thead><tr><th style="${th}; width: 24px"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">Include</span></th>${['Where', 'What', 'Now', 'After', 'By', 'Checks'].map((t) => `<th scope="col" style="${th}">${t}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{rows}}" as="r" hint-placeholder-count="6"><tr style="color: {{r.ink}}"><td style="${td}"><input type="checkbox" aria-label="{{r.say}}" checked="{{r.on}}" onChange="{{r.flip}}"></td><td style="${td}; font-weight: 600">{{r.where}}</td><td style="${td}">{{r.what}}</td><td style="${td}; color: ${MUTE}">{{r.now}}</td><td style="${td}; font-weight: 600">{{r.after}}</td><td style="${td}">{{r.by}}</td><td style="${td}">{{r.check}}</td></tr></sc-for></tbody></table></div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 28px 40px">
<section aria-labelledby="tr" style="display: flex; flex-direction: column; gap: 12px"><h2 id="tr" style="${h2}">Durga in the Sanctum, before and after</h2>
<div role="img" aria-label="The Sanctum darker on the left as now, lighter on the right as after" style="position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 6px"><img src="${IMG.sanctum}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(1.2)"><div style="position: absolute; inset: 0; clip-path: {{cut}}"><img src="${IMG.sanctum}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.75)"></div><div style="position: absolute; top: 0; bottom: 0; left: {{at}}; width: 2px; background: #ffffff"></div></div>
<label style="display: flex; align-items: center; gap: 14px">Now<input type="range" min="0" max="100" value="{{pos}}" onInput="{{ slide }}" aria-label="Compare now and after" style="flex: 1; height: 44px">After</label></section>
<section aria-labelledby="old"><h2 id="old" style="${h2}; padding-bottom: 10px; border-bottom: 1px solid ${INK}">Earlier releases</h2>
<sc-for list="{{past}}" as="d" hint-placeholder-count="4"><div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 10px 0; border-bottom: 1px solid ${LINE}"><span>{{d.text}}</span><button type="button" onClick="{{d.back}}" aria-label="{{d.say}}" style="${sec}">Put back</button></div></sc-for></section></div>`), `const R = [['Durga Slaying Mahisha', 'Light', '1.00', '1.25', 'You', 'Good'], ['Durga Slaying Mahisha', 'Warmth', '3400 K', '2500 K', 'You', 'Good'], ['Marcus Aurelius', 'Story, Tamil', 'English shown', 'Tamil', 'A translator', 'Not read by a person'], ['Settings, Walking', 'Walking speed', '1.4 m/s', '1.6 m/s', 'You', 'Good'], ['Torso of Dionysos', 'Height as shown', '1.55 m', '1.60 m', 'A curator', 'Good']];
const P = ['Release 12: lamps in the Nave', 'Release 11: new cloths in the Bazaar', 'Release 10: Hindi labels'];
class Component extends DCLogic {
  state = { off: { 2: true }, pos: 50, night: false, live: false, back: -1 };
  renderVals() {
    const { off, pos, night, live, back } = this.state, n = R.filter((_, i) => !off[i]).length, busy = live || back >= 0;
    return { pos, night, at: pos + '%', cut: 'inset(0 ' + (100 - pos) + '% 0 0)', head: back >= 0 ? P[back].split(':')[0] + ' is on show again' : live ? 'On show now' : n + (n === 1 ? ' change' : ' changes') + (night ? ', on show tonight at 9' : ' to publish'),
      goLabel: busy ? 'Take it back' : 'Publish now', laterLabel: night ? 'Not tonight' : 'Tonight at 9', go: () => this.setState(busy ? { live: false, back: -1 } : { live: n > 0 }), later: () => this.setState({ night: !night }), slide: (e) => this.setState({ pos: Number(e.target.value) }),
      rows: R.map((r, i) => ({ where: r[0], what: r[1], now: r[2], after: r[3], by: r[4], check: r[5], on: !off[i], ink: '${INK}', say: 'Include ' + r[1] + ' of ' + r[0], flip: () => this.setState({ off: { ...off, [i]: !off[i] }, live: false }) })),
      past: P.map((text, i) => ({ text, say: 'Put back ' + text, back: () => this.setState({ back: i, live: false }) })) };
  }
}`)

// ================================================================ 9 People
const RIGHTS = ['Read everything', 'Edit works', 'Edit words', 'Change settings', 'Change content types', 'See visitors’ figures', 'Manage the shop', 'Publish']
const ROLE = { Viewer: [1, 0, 0, 0, 0, 0, 0, 0], Translator: [1, 0, 1, 0, 0, 0, 0, 0], Curator: [1, 1, 1, 0, 0, 1, 0, 0], Editor: [1, 1, 1, 1, 0, 1, 1, 1], Owner: [1, 1, 1, 1, 1, 1, 1, 1] }
page('Account', 'Your account', 1440, 1040, shell('', `${head('Your account', '<button type="button" style="' + sec + '">Sign out</button>')}
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 32px 48px">
<section style="min-width: 0; display: flex; flex-direction: column; gap: 14px"><h2 style="${h2}">You</h2>${field('Name shown to others', '<input type="text" value="Your name" style="' + inp + '">')}${field('Signed in with Google as', '<input type="text" readonly value="you@example.org" style="' + inp + '">')}${field('Language of this CMS', select(['English', 'हिन्दी', 'বাংলা', 'தமிழ்'], 'English'))}<div><button type="button" style="${pri}">Save</button></div></section>
<section style="min-width: 0"><h2 style="${h2}; padding-bottom: 8px">What you may do</h2>${['The Carved Mountain', 'Clay Traditions', 'Hand Block Printing', 'The Great Bell'].map((m) => '<div style="display: flex; gap: 12px; padding: 13px 0; border-top: 1px solid ' + LINE + '"><span style="flex: 1; font-weight: 600">' + m + '</span><span>Owner</span></div>').join('')}<div style="padding-top: 10px">${link('People', 'Add people', sec)}</div></section>
<section style="min-width: 0; display: flex; flex-direction: column; gap: 4px"><h2 style="${h2}; padding-bottom: 8px">Tell me by email when</h2>${tick('Something waits for my yes')}${tick('An agent has finished')}${tick('A visitor writes or orders')}${tick('A museum becomes slow or breaks')}${tick('Anything is published', false)}</section>
<section style="min-width: 0"><h2 style="${h2}; padding-bottom: 8px">Where you are signed in</h2>${[['This computer', 'Now'], ['Phone', 'Yesterday']].map(([a, b]) => '<div style="display: flex; align-items: center; gap: 12px; padding: 9px 0; border-top: 1px solid ' + LINE + '"><span style="flex: 1"><span style="display: block; font-weight: 600">' + a + '</span><span style="color: ' + MUTE + '; font-size: 15px">' + b + '</span></span><button type="button" aria-label="Sign out ' + a + '" style="' + sec + '">Sign out</button></div>').join('')}</section>
<section style="min-width: 0; display: flex; flex-direction: column; gap: 14px"><h2 style="${h2}">Your agents</h2><div>Claude is connected. ChatGPT is not.</div><div>${link('Connect', 'Connections', sec)}</div></section>
<section style="min-width: 0; display: flex; flex-direction: column; gap: 4px"><h2 style="${h2}; padding-bottom: 8px">Comfort</h2>${tick('Larger text', false)}${tick('Stronger contrast', false)}${tick('No movement', false)}${tick('Shortcuts on the keyboard')}</section></div>`))

page('People', 'People and access', 1440, 960, shell('People and access', `${head('People and access')}
<section aria-label="Add people" style="padding: 18px 20px; background: ${SOFT}; border-radius: 8px; display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end"><div style="flex: 2 1 280px">${field('Add by Google address', '<input type="email" value="{{mail}}" onInput="{{ setMail }}" placeholder="name@example.org, or @example.org for everybody there" style="' + inp + '">')}</div><div style="flex: 1 1 170px">${field('Museum', '<select value="{{where}}" onChange="{{ setWhere }}" style="' + inp + '">' + opts(['Every museum', 'The Carved Mountain', 'Clay Traditions', 'Hand Block Printing', 'The Great Bell']) + '</select>')}</div><div style="flex: 1 1 140px">${field('Role', '<select value="{{role}}" onChange="{{ setRole }}" style="' + inp + '">' + opts(Object.keys(ROLE)) + '</select>')}</div><button type="button" onClick="{{ add }}" style="${pri}">Add</button><div role="status" style="flex: 1 1 100%; color: ${MUTE}">{{note}}</div></section>
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 860px"><thead><tr><th scope="col" style="${th}">Person</th>${['The Carved Mountain', 'Clay Traditions', 'Hand Block Printing', 'The Great Bell'].map((t) => `<th scope="col" style="${th}">${t}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{people}}" as="p" hint-placeholder-count="4"><tr><th scope="row" style="${td}; text-align: left; font-weight: 600">{{p.name}}</th><sc-for list="{{p.cells}}" as="c" hint-placeholder-count="4"><td style="${td}"><select aria-label="{{c.say}}" value="{{c.v}}" onChange="{{c.set}}" style="${inp}; min-width: 140px"><option>No access</option>${Object.keys(ROLE).map((r) => `<option>${r}</option>`).join('')}</select></td></sc-for></tr></sc-for></tbody></table></div>
<section aria-labelledby="ro" style="display: flex; flex-direction: column; gap: 12px"><h2 id="ro" style="${h2}">What each role may do</h2>
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 860px"><thead><tr><th scope="col" style="${th}">Role</th>${RIGHTS.map((t) => `<th scope="col" style="${th}; white-space: normal; vertical-align: bottom">${t}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{roles}}" as="r" hint-placeholder-count="5"><tr><th scope="row" style="${td}; text-align: left; font-weight: 600">{{r.name}}</th><sc-for list="{{r.cells}}" as="c" hint-placeholder-count="8"><td style="${td}"><input type="checkbox" aria-label="{{c.say}}" checked="{{c.on}}" onChange="{{c.flip}}"></td></sc-for></tr></sc-for></tbody></table></div></section>
<div style="color: ${MUTE}">People here are examples. Everybody signs in with Google.</div>`), `const Q = ${JSON.stringify(RIGHTS)}, M = ['The Carved Mountain', 'Clay Traditions', 'Hand Block Printing', 'The Great Bell'];
class Component extends DCLogic {
  state = { mail: '', where: 'Every museum', role: 'Editor', note: 'They can sign in as soon as you add them.', p: [['You', 'Owner', 'Owner', 'Owner', 'Owner'], ['Stone curator', 'Curator', 'No access', 'No access', 'Viewer'], ['Tamil reader', 'Translator', 'Translator', 'Translator', 'Translator'], ['Shop manager', 'Editor', 'Editor', 'Viewer', 'No access']], r: ${JSON.stringify(ROLE)} };
  renderVals() {
    const { p, r, mail, where, role, note } = this.state;
    return { mail, where, role, note, setMail: (e) => this.setState({ mail: e.target.value }), setWhere: (e) => this.setState({ where: e.target.value }), setRole: (e) => this.setState({ role: e.target.value }),
      add: () => { const m = mail.trim(); const d = (m.split('@')[1] || '').split('.'); if (m.split('@').length !== 2 || m.includes(' ') || d.length < 2 || d.includes('')) return this.setState({ note: 'Please write a whole address.' }); this.setState({ p: [...p, [m, ...M.map((x) => (where === 'Every museum' || where === x ? role : 'No access'))]], mail: '', note: m + ' was added as ' + role + '.' }); },
      people: p.map((x, i) => ({ name: x[0], cells: M.map((m, k) => ({ v: x[k + 1], say: x[0] + ' in ' + m, set: (e) => { const v = e.target.value; this.setState({ p: p.map((y, j) => (j === i ? y.map((z, n) => (n === k + 1 ? v : z)) : y)) }); } })) })),
      roles: Object.keys(r).map((name) => ({ name, cells: Q.map((q, k) => ({ on: !!r[name][k], say: name + ': ' + q, flip: () => this.setState({ r: { ...r, [name]: r[name].map((z, n) => (n === k ? 1 - z : z)) } }) })) })) };
  }
}`)

// ================================================================ 10 Visitors
const V = [['Court of the Monolith', 49.5, 58, 13, 'Nearly everybody stops here.', '6 min'], ['Hall of Pillars', 49.5, 35.3, 9, 'People stay long, and turn round often.', '4 min'], ['The Descent', 49.5, 14.8, 10, 'Many walk down to the water.', '5 min'], ['The White Gallery', 21.5, 57, 6, 'Labels are read more here than elsewhere.', '3 min'], ['The Colossus', 81, 26.7, 6, 'Half the people who see the door go in.', '3 min'], ['The Quarry', 84, 64, 3.5, 'Few find the way. A sign in the Nave would help.', '1 min']]
page('Visitors', 'Visitors', 1440, 1010, shell('Visitors', `${head('Visitors', `<div style="min-width: 190px">${field('Time', select(['Last 7 days', 'Last 30 days', 'This year'], 'Last 30 days'))}</div><div style="min-width: 210px">${field('Compare with', select(['Nothing', 'Clay Traditions', 'All museums'], 'Nothing'))}</div>`)}
<div style="display: flex; flex-wrap: wrap; gap: 32px 48px; align-items: flex-start">
<div style="flex: 1 1 320px; max-width: 500px; position: relative"><img src="${IMG.map}" alt="Plan of The Carved Mountain" style="width: 100%; display: block; border-radius: 6px"><sc-for list="{{rooms}}" as="r" hint-placeholder-count="6"><div aria-hidden="true" style="position: absolute; left: {{r.x}}; top: {{r.y}}; width: {{r.d}}; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: {{r.fill}}; border: 2px solid ${ACC}; box-sizing: border-box"></div></sc-for></div>
<section aria-label="Rooms" style="flex: 1 1 440px; min-width: 0; display: flex; flex-direction: column; gap: 18px">
<table style="border-collapse: collapse; width: 100%"><thead><tr><th scope="col" style="${th}">Room</th><th scope="col" style="${th}; text-align: right">Usual stay</th></tr></thead><tbody><sc-for list="{{rooms}}" as="r" hint-placeholder-count="6"><tr style="background: {{r.bg}}"><td style="border-bottom: 1px solid ${LINE}; padding: 0"><button type="button" onClick="{{r.pick}}" aria-pressed="{{r.on}}" style="font: inherit; text-align: left; width: 100%; min-height: 50px; padding: 0 14px; border: 0; background: none; color: ${INK}; cursor: pointer; font-weight: {{r.weight}}">{{r.name}}</button></td><td style="${td}; text-align: right; font-variant-numeric: tabular-nums">{{r.stay}}</td></tr></sc-for></tbody></table>
<div role="status" style="font-size: 21px; font-weight: 600; line-height: 1.35">{{say}}</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px">${link('Editor', 'Open this room', pri)}<button type="button" style="${sec}">Export the figures</button></div>
<div style="color: ${MUTE}">Example figures.</div>
</section></div>`), `const R = ${JSON.stringify(V)};
class Component extends DCLogic {
  state = { i: 5 };
  renderVals() {
    const { i } = this.state;
    return { say: R[i][4], rooms: R.map((r, k) => ({ name: r[0], stay: r[5], x: r[1] + '%', y: r[2] + '%', d: r[3] * 2 + '%', on: k === i, weight: k === i ? 600 : 400, fill: k === i ? 'rgba(35,64,184,0.55)' : 'rgba(35,64,184,0.2)', bg: k === i ? '${TINT}' : '#ffffff', pick: () => this.setState({ i: k }) })) };
  }
}`)

// ================================================================ 11 Phone
page('Phone', 'A maker’s phone', 390, 844, `<main style="width: 390px; height: 844px; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column">
<img src="${IMG.red}" alt="Red printed cloth with a pattern of white diamonds" style="width: 100%; height: 372px; object-fit: cover; display: block">
<div style="flex: 1; display: flex; flex-direction: column; padding: 24px 20px; box-sizing: border-box">
<h1 style="${h1}">{{head}}</h1><div role="status" style="font-size: 19px; margin-top: 8px; color: ${MUTE}">{{line}}</div>
<div aria-hidden="true" style="display: flex; align-items: center; gap: 5px; height: 48px; margin-top: 20px"><sc-for list="{{bars}}" as="b" hint-placeholder-count="24"><div style="flex: 1; height: {{b.h}}; background: {{b.c}}; border-radius: 2px"></div></sc-for></div>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px"><button type="button" onClick="{{ press }}" style="${pri}; min-height: 64px; font-size: 21px">{{button}}</button><sc-if value="{{again}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{ redo }}" style="${sec}; min-height: 56px">Speak again</button></sc-if></div>
</div></main>`, `class Component extends DCLogic {
  state = { step: 0 };
  renderVals() {
    const { step } = this.state;
    const T = [['Tell us about this cloth', 'Speak in your own language.', 'Speak'], ['We are listening', 'How did you make it? Who taught you?', 'Stop'], ['Is this right?', 'Listen to your words, then send them.', 'Send to the museum'], ['Thank you', 'You will see it before anyone else does.', 'Tell another story']][step];
    return { head: T[0], line: T[1], button: T[2], again: step === 2, press: () => this.setState({ step: (step + 1) % 4 }), redo: () => this.setState({ step: 1 }),
      bars: Array.from({ length: 24 }, (_, i) => ({ h: step === 0 ? '6px' : 10 + Math.round(34 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))) + 'px', c: step === 1 ? '#b91c1c' : '${ACC}' })) };
  }
}`)

// ================================================================ canvas
const c = JSON.parse(fs.readFileSync(P + 'canvas.json')), T = { Main: 'Museums', Review: 'Walk and review: point at what is wrong', Agents: 'Agents do the heavy work, you decide', Editor: 'One work, every detail by hand', Content: 'Content: many at once', Plan: 'Rooms and plan', Director: 'Walks and films', Files: 'Files and 3D models', Rules: 'Behaviour and games', Look: 'Pages and look', Words: 'Languages', Tasks: 'Tasks and approval', Checks: 'Checks and speed', Publish: 'Publishing', Visitors: 'Visitors', Settings: 'Settings, by level', Types: 'Content types and fields', People: 'People and access', Connect: 'Connect Claude or ChatGPT', System: 'Versions, copies, data', Account: 'Your account', New: 'A new museum', Phone: 'A maker’s phone' }
c.title = 'Sutradhar: the CMS that holds every museum'; c.boards = {}; c.order = []
let i = 0, y = 0, tall = 0
for (const k of Object.keys(T)) { if (i && i % 4 === 0) { y += tall + 120; tall = 0 } const b = boards[k]; c.boards[k + '.dc.html'] = { x: (i % 4) * 1520, y, w: b.w, h: b.h, title: (i + 1) + ' ' + T[k], is_interactive: true, ...(k === 'Phone' ? {} : { expand: 'fill' }) }; c.order.push(k + '.dc.html'); tall = Math.max(tall, b.h); i++ }
fs.writeFileSync(P + 'canvas.json', JSON.stringify(c))
if (fs.existsSync(P + 'Walk.dc.html')) fs.unlinkSync(P + 'Walk.dc.html')
// check: every hole has a value, every script runs
for (const f of fs.readdirSync(P).filter((f) => f.endsWith('.html'))) {
  const s = fs.readFileSync(P + f, 'utf8'), j = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1]
  const C = new Function('DCLogic', j + ';return Component')(class { setState(p) { Object.assign(this.state, p) } }), o = new C(), v = o.renderVals()
  const loops = [...s.matchAll(/sc-for list="[^"]*" as="(\w+)"/g)].map((m) => m[1])
  const bad = [...s.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1]).filter((h) => !['true', 'false'].includes(h) && !loops.includes(h.split('.')[0]) && !(h in v))
  console.log(f, s.length, bad.length ? 'MISSING ' + bad : 'ok')
}
