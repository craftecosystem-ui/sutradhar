module.exports = ({ page, shell, head, field, select, link, opts, pri, sec, inp, lab, h1, h2, th, td, b0, INK, MUTE, LINE, ACC, SOFT, TINT, IMG }) => {
  const LOTUS = '/_blob/333bc2d058416223c181916ce19b2a18', RED = '#b42318', GREEN = '#15703c', AMBER = '#8a5300'

  // ============================================================== Museums: list left, the chosen museum large
  page('Main', 'Museums', 1440, 900, shell('', `<div style="display: flex; flex-wrap: wrap; gap: 28px 36px; align-items: stretch">
<section aria-label="Museums" style="flex: 1 1 360px; max-width: 470px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px"><h1 style="${h1}; flex: 1 1 160px">Museums</h1>${link('New', 'New museum', sec)}</div>
${field('Find a museum', '<input type="search" value="{{q}}" onInput="{{ find }}" placeholder="Name, craft or state" style="' + inp + '">')}
<div role="group" aria-label="Choose a museum" style="display: flex; flex-direction: column">
<sc-for list="{{rows}}" as="m" hint-placeholder-count="6"><button type="button" onClick="{{m.pick}}" aria-pressed="{{m.on}}" style="font: inherit; text-align: left; display: flex; align-items: center; gap: 14px; padding: 10px 12px; min-height: 80px; border: 0; border-bottom: 1px solid ${LINE}; background: {{m.bg}}; color: ${INK}; cursor: pointer">
<span aria-hidden="true" style="width: 84px; height: 58px; flex: none; border-radius: 4px; background-color: #d5d9e1; background-image: {{m.pic}}; background-size: cover; background-position: center"></span>
<span style="flex: 1; min-width: 0"><span style="display: block; font-weight: 600; font-size: 17px">{{m.name}}</span><span style="display: block; color: ${MUTE}; font-size: 15px">{{m.craft}}, {{m.state}}</span></span></button></sc-for>
</div>
<div role="status" style="color: ${MUTE}; font-size: 15px">{{count}} Weaving and Woodwork are examples of museums to come.</div>
</section>
<section aria-live="polite" aria-label="The chosen museum" style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 22px">
<div role="img" aria-label="{{name}}" style="aspect-ratio: 16 / 9; border-radius: 8px; background-color: #d5d9e1; background-image: {{pic}}; background-size: cover; background-position: center"></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px"><div style="flex: 1 1 260px"><h2 style="${h1}">{{name}}</h2><div style="color: ${MUTE}">{{address}}</div></div>
${link('Content', 'Open', pri)}${link('Review', 'Walk and review', sec)}</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 0 36px">
<sc-for list="{{jobs}}" as="j" hint-placeholder-count="4"><a href="{{j.href}}" style="display: flex; align-items: center; gap: 14px; min-height: 62px; border-top: 1px solid ${LINE}; text-decoration: none; color: ${INK}"><span style="font-size: 26px; font-weight: 600; min-width: 40px; font-variant-numeric: tabular-nums">{{j.n}}</span><span>{{j.t}}</span></a></sc-for>
</div>
</section></div>`, false), `const M = [
  ['The Carved Mountain', 'carved-mountain.vercel.app', 'Stone', 'live', '${IMG.stone}', [2, 3, 5, 1]], ['Clay Traditions', 'clay-traditions.vercel.app', 'Clay', 'live', '${IMG.clay}', [0, 1, 0, 0]],
  ['Hand Block Printing', 'hand-block-museum.vercel.app', 'Cloth', 'live', '${IMG.cloth}', [1, 0, 0, 1]], ['The Great Bell', 'No address yet', 'Metal', 'being built', '${IMG.metal}', [4, 2, 8, 0]],
  ['Weaving', 'No address yet', 'Cloth', 'draft', '', [0, 0, 0, 0]], ['Woodwork', 'No address yet', 'Wood', 'draft', '', [0, 0, 0, 0]]];
class Component extends DCLogic {
  state = { q: '', i: 0 };
  renderVals() {
    const { q, i } = this.state, w = q.trim().toLowerCase(), c = M[i], bg = (p) => (p ? 'url(' + p + ')' : 'none');
    const rows = M.map((m, k) => [m, k]).filter(([m]) => (m[0] + ' ' + m[2] + ' ' + m[3]).toLowerCase().includes(w));
    return { q, name: c[0], address: c[1], pic: bg(c[4]), find: (e) => this.setState({ q: e.target.value }), count: rows.length + ' of ' + M.length + '.',
      jobs: [['faults to look at', 'Review.dc.html'], ['agents’ proposals to decide', 'Agents.dc.html'], ['changes ready to publish', 'Publish.dc.html'], ['stories from makers', 'Phone.dc.html']].map((t, k) => ({ n: c[5][k], t: t[0], href: t[1] })),
      rows: rows.map(([m, k]) => ({ name: m[0], craft: m[2], state: m[3], pic: bg(m[4]), on: k === i, bg: k === i ? '${TINT}' : '#ffffff', pick: () => this.setState({ i: k }) })) };
  }
}`)

  // ============================================================== Walk and review
  const ROOMS = ['The Cleft', 'Court of the Monolith', 'The Sanctum', 'The Ambulatory', 'The Upper Walk', 'Hall of Pillars', 'Court of the Moon', 'Court of the Morning', 'The Descent', 'The Star Chamber', 'Nine Cells', 'Gallery of Reliefs', 'The Dark Room', 'The Colossus', 'The Nave', 'The Quarry', 'The Workshop', 'The Bazaar', 'The White Gallery', 'The Lotus Court', 'The Rim']
  page('Review', 'Walk and review', 1440, 960, shell('Walk and review', `${head('The Lotus Court', `<div role="status" style="color: ${MUTE}">{{walked}}</div><button type="button" onClick="{{ good }}" style="${sec}">This room is right</button><button type="button" onClick="{{ next }}" style="${pri}">Next room</button>`)}
<div role="group" aria-label="Rooms walked" style="display: flex; gap: 4px"><sc-for list="{{rooms}}" as="r" hint-placeholder-count="21"><button type="button" onClick="{{r.pick}}" aria-label="{{r.say}}" title="{{r.say}}" style="flex: 1; min-width: 0; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; display: flex; align-items: center"><span style="display: block; width: 100%; height: {{r.h}}; border-radius: 3px; background: {{r.c}}"></span></button></sc-for></div>
<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
<div style="flex: 3 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<div onClick="{{ point }}" style="position: relative; cursor: crosshair; border-radius: 8px; overflow: hidden"><img src="${LOTUS}" alt="A white marble lotus in a pool. A ring of thin brown spikes stands up in front of its petals." style="width: 100%; display: block">
<sc-for list="{{pins}}" as="p" hint-placeholder-count="2"><span aria-hidden="true" style="position: absolute; left: {{p.x}}; top: {{p.y}}; transform: translate(-50%, -50%); width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; color: #ffffff; background: {{p.c}}; border: 3px solid #ffffff; box-sizing: border-box">{{p.n}}</span></sc-for></div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><div style="flex: 1 1 260px; color: ${MUTE}">Click anything in the picture to point at it. Walk on with the arrow keys.</div><button type="button" onClick="{{ middle }}" style="${sec}">Point at the middle</button></div>
</div>
<section aria-label="What you pointed at" style="flex: 1 1 330px; max-width: 420px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
<div role="group" aria-label="Points" style="display: flex; flex-wrap: wrap; gap: 8px"><sc-for list="{{pins}}" as="p" hint-placeholder-count="2"><button type="button" onClick="{{p.pick}}" aria-pressed="{{p.on}}" style="${b0}padding: 0 14px; border: 2px solid {{p.edge}}; background: #ffffff; color: ${INK}">Point {{p.n}}</button></sc-for></div>
<div role="group" aria-label="Your verdict" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px"><sc-for list="{{verdicts}}" as="v" hint-placeholder-count="3"><button type="button" onClick="{{v.pick}}" aria-pressed="{{v.on}}" style="${b0}padding: 0 6px; border: 2px solid {{v.c}}; background: {{v.bg}}; color: {{v.ink}}">{{v.t}}</button></sc-for></div>
${field('What is it about', '<select value="{{kind}}" onChange="{{ setKind }}" style="' + inp + '">' + opts(['Shape or damage', 'Light', 'Colour or material', 'Place or size', 'Words or facts', 'Sound', 'Walking', 'Something missing']) + '</select>')}
${field('In your words', '<textarea rows="4" value="{{text}}" onInput="{{ write }}" style="' + inp + '; padding: 10px 12px; line-height: 1.45; resize: vertical"></textarea>')}
<button type="button" style="${sec}">Say it instead</button>
${field('Who mends it', '<select value="{{who}}" onChange="{{ setWho }}" style="' + inp + '">' + opts(['An agent proposes, I decide', 'I do it myself', 'The stone curator', 'Nobody yet']) + '</select>')}
<div style="display: flex; flex-wrap: wrap; gap: 8px"><button type="button" onClick="{{ send }}" style="${pri}">{{sendLabel}}</button><button type="button" onClick="{{ drop }}" style="${sec}">Remove point</button></div>
<div role="status" style="color: ${MUTE}; font-size: 15px">Kept with each point: the place, where you looked, the hour, the picture quality and a photograph.</div>
</section></div>`), `const ROOMS = ${JSON.stringify(ROOMS)}, C = { Wrong: '${RED}', Right: '${GREEN}', Unsure: '${AMBER}' };
class Component extends DCLogic {
  state = { sel: 0, done: { 0: 1, 1: 1, 2: 1, 3: 1, 5: 1, 8: 2 }, pins: [{ x: 41, y: 43, v: 'Wrong', kind: 'Shape or damage', text: 'Brown spikes stand all round the flower. They do not belong here.', who: 'An agent proposes, I decide' }, { x: 42, y: 16, v: 'Right', kind: 'Shape or damage', text: 'The petals are just right.', who: 'Nobody yet' }] };
  renderVals() {
    const s = this.state, p = s.pins[s.sel] || { v: '', kind: 'Shape or damage', text: '', who: 'Nobody yet' };
    const put = (o) => this.setState({ pins: s.pins.map((q, i) => (i === s.sel ? { ...q, sent: false, ...o } : q)) });
    const add = (x, y) => this.setState({ pins: [...s.pins, { x, y, v: 'Wrong', kind: 'Shape or damage', text: '', who: 'An agent proposes, I decide' }], sel: s.pins.length });
    const mark = (i, v) => this.setState({ done: { ...s.done, [i]: v } });
    return { kind: p.kind, text: p.text, who: p.who, walked: Object.keys(s.done).length + ' of 21 rooms walked', sendLabel: p.sent ? 'Handed over' : 'Hand over',
      point: (e) => { const r = e.currentTarget.getBoundingClientRect(); add(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); }, middle: () => add(50, 50),
      good: () => mark(19, 1), next: () => mark(19, s.pins.some((q) => q.v === 'Wrong') ? 2 : 1), write: (e) => put({ text: e.target.value }), setKind: (e) => put({ kind: e.target.value }), setWho: (e) => put({ who: e.target.value }), send: () => put({ sent: true }),
      drop: () => this.setState({ pins: s.pins.filter((_, i) => i !== s.sel), sel: 0 }),
      pins: s.pins.map((q, i) => ({ n: i + 1, x: q.x + '%', y: q.y + '%', c: C[q.v], on: i === s.sel, edge: i === s.sel ? C[q.v] : '${LINE}', pick: () => this.setState({ sel: i }) })),
      verdicts: ['Wrong', 'Right', 'Unsure'].map((t) => ({ t, on: p.v === t, c: C[t], bg: p.v === t ? C[t] : '#ffffff', ink: p.v === t ? '#ffffff' : C[t], pick: () => put({ v: t }) })),
      rooms: ROOMS.map((n, i) => ({ say: n + (i === 19 ? ', you are here' : s.done[i] === 1 ? ', right' : s.done[i] === 2 ? ', has faults' : ', not walked yet'), h: i === 19 ? '18px' : '8px', c: s.done[i] === 1 ? '${GREEN}' : s.done[i] === 2 ? '${RED}' : i === 19 ? '${ACC}' : '#c3c8d1', pick: () => mark(i, ((s.done[i] || 0) + 1) % 3) })) };
  }
}`)

  // ============================================================== Agents
  const JOBS = [
    ['Mend the spikes round the stone lotus', 'Claude', 'Your point 1 in the Lotus Court', ['Looked at your photograph and stood in the same place', 'Found 144 triangles of an older, plain drum in front of the carved one', 'Checked that good stone lies behind them'], [['The Lotus Court', 'Faces drawn', 'Plain drum shown', '144 faces left out']]],
    ['Describe works for people who cannot see them', 'ChatGPT', 'From the list “No description yet”', ['Read the label and looked at the work from three sides', 'Wrote only what can be seen'], [['Durga Slaying Mahisha', 'Description', 'Empty', 'An upright carved slab. A goddess with many arms stands over a buffalo.'], ['Marcus Aurelius', 'Description', 'Empty', 'A marble head of a man with thick curls and a full, curled beard.']]],
    ['Find works without a confirmed licence', 'Claude', 'Asked by you', ['Read the licence and the source of every work', 'Changed nothing'], [['Krishna with the Flute', 'Note for you', 'None', 'The workshop has not confirmed stone or date.']]]]
  page('Agents', 'Agents', 1440, 960, shell('Agents', `${head('Agents', link('Connect', 'Connections', sec))}
<div style="padding: 18px 20px; background: ${SOFT}; border-radius: 8px; display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end">
<div style="flex: 3 1 360px">${field('What should be done', '<input type="text" value="{{ask}}" onInput="{{ setAsk }}" placeholder="For example: make the labels in the Nave shorter" style="' + inp + '">')}</div>
<div style="flex: 1 1 150px">${field('Where', select(['This museum', 'This room', 'Chosen works', 'All museums'], 'This museum'))}</div>
<div style="flex: 1 1 130px">${field('Agent', '<select value="{{by}}" onChange="{{ setBy }}" style="' + inp + '">' + opts(['Claude', 'ChatGPT']) + '</select>')}</div>
<button type="button" onClick="{{ start }}" style="${pri}">Start</button></div>
<div style="display: flex; flex-wrap: wrap; gap: 28px 36px; align-items: flex-start">
<div role="group" aria-label="Jobs" style="flex: 1 1 280px; max-width: 360px; display: flex; flex-direction: column"><sc-for list="{{jobs}}" as="j" hint-placeholder-count="3"><button type="button" onClick="{{j.pick}}" aria-pressed="{{j.on}}" style="font: inherit; text-align: left; padding: 14px; min-height: 84px; border: 0; border-bottom: 1px solid ${LINE}; background: {{j.bg}}; color: ${INK}; cursor: pointer"><span style="display: block; font-weight: 600; line-height: 1.3">{{j.name}}</span><span style="display: block; color: ${MUTE}; font-size: 15px; padding-top: 2px">{{j.by}}, {{j.state}}</span></button></sc-for></div>
<section aria-live="polite" aria-label="The chosen job" style="flex: 3 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<div><h2 style="${h2}; font-size: 24px">{{name}}</h2><div style="color: ${MUTE}">{{from}}</div></div>
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px"><sc-for list="{{steps}}" as="s" hint-placeholder-count="3"><li style="display: flex; gap: 12px; align-items: flex-start"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="flex: none; margin-top: 1px"><circle cx="11" cy="11" r="10" fill="${ACC}"/><path d="M6.5 11.5l3 3 6-6.5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>{{s.t}}</span></li></sc-for></ol>
<div style="overflow-x: auto"><table style="border-collapse: collapse; width: 100%; min-width: 560px"><thead><tr>${['Take', 'Where', 'What', 'Now', 'Proposal'].map((t) => `<th scope="col" style="${th}">${t}</th>`).join('')}</tr></thead><tbody><sc-for list="{{props}}" as="p" hint-placeholder-count="2"><tr><td style="${td}"><input type="checkbox" aria-label="{{p.say}}" checked="{{p.on}}" onChange="{{p.flip}}"></td><td style="${td}; font-weight: 600">{{p.where}}</td><td style="${td}">{{p.what}}</td><td style="${td}; color: ${MUTE}">{{p.now}}</td><td style="${td}">{{p.after}}</td></tr></sc-for></tbody></table></div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><button type="button" onClick="{{ take }}" style="${pri}">{{takeLabel}}</button><button type="button" onClick="{{ refuse }}" style="${sec}">Not like this</button>${link('Editor', 'Do it by hand', sec)}<div role="status" style="color: ${MUTE}">{{note}}</div></div>
</section></div>`), `const J = ${JSON.stringify(JOBS)};
class Component extends DCLogic {
  state = { i: 0, ask: '', by: 'Claude', own: [], off: {}, end: {} };
  renderVals() {
    const s = this.state, all = [...s.own, ...J], k = s.i, j = all[k], id = j[0], e = s.end[id];
    return { ask: s.ask, by: s.by, name: j[0], from: j[2], setAsk: (x) => this.setState({ ask: x.target.value }), setBy: (x) => this.setState({ by: x.target.value }),
      start: () => { if (s.ask.trim()) this.setState({ own: [[s.ask.trim(), s.by, 'Asked by you', ['Reading what is there'], []], ...s.own], ask: '', i: 0 }); },
      steps: j[3].map((t) => ({ t })), props: j[4].map((p, n) => ({ where: p[0], what: p[1], now: p[2], after: p[3], say: 'Take the proposal for ' + p[0], on: !s.off[id + n], flip: () => this.setState({ off: { ...s.off, [id + n]: !s.off[id + n] } }) })),
      take: () => this.setState({ end: { ...s.end, [id]: e === 'y' ? '' : 'y' } }), refuse: () => this.setState({ end: { ...s.end, [id]: 'n' } }), takeLabel: e === 'y' ? 'Take it back' : 'Take into my draft',
      note: e === 'y' ? 'In your draft. Visitors see it when you publish.' : e === 'n' ? 'Sent back. Say in the field above what to do instead.' : j[4].length ? 'Nothing is changed until you decide.' : 'Working.',
      jobs: all.map((q, n) => ({ name: q[0], by: q[1], state: s.end[q[0]] === 'y' ? 'taken' : s.end[q[0]] === 'n' ? 'sent back' : q[4].length ? 'waits for you' : 'working', on: n === k, bg: n === k ? '${TINT}' : '#ffffff', pick: () => this.setState({ i: n }) })) };
  }
}`)

  // ============================================================== Connections
  const CAN = [['Read the museum and walk through it', 1], ['Propose changes', 1], ['Write into my draft without asking', 0], ['Upload files', 0]]
  page('Connect', 'Connections', 1440, 960, shell('Connections', `${head('Connect your agent')}
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 0 48px">
${[['Claude', 'c', ['In Claude, open Settings, then Connectors', 'Choose “Add custom connector” and paste the address', 'Sign in with Google, as you do here'], 'The work counts against your own Claude plan. In a team, an owner of the team adds it first.'], ['ChatGPT', 'g', ['In ChatGPT, add a custom MCP server', 'Paste the address', 'Sign in with Google, as you do here'], 'Whether ChatGPT may also change things depends on your plan. If it may only read, its proposals come as text.']].map(([n, k, st, note]) => `<section aria-labelledby="t-${k}" style="border-top: 2px solid ${INK}; padding: 20px 0 28px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 12px"><h2 id="t-${k}" style="${h2}; font-size: 24px; flex: 1">${n}</h2><div role="status" style="font-weight: 600; color: {{${k}Ink}}">{{${k}State}}</div></div>
<ol style="margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 6px">${st.map((t) => `<li>${t}</li>`).join('')}</ol>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end"><div style="flex: 1 1 200px">${field('Address for ' + n, `<input type="text" readonly value="https://sutradhar.example/agent" style="${inp}">`)}</div><button type="button" onClick="{{ ${k}Copy }}" style="${sec}">{{${k}CopyLabel}}</button></div>
<div style="color: ${MUTE}; font-size: 15px">${note}</div>
<div><button type="button" onClick="{{ ${k}Flip }}" style="${pri}">{{${k}Button}}</button></div></section>`).join('\n')}
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 28px 48px">
<section aria-labelledby="may"><h2 id="may" style="${h2}; padding-bottom: 8px">What agents may do for you</h2>
<sc-for list="{{can}}" as="c" hint-placeholder-count="4"><label style="display: flex; align-items: center; gap: 14px; min-height: 50px; border-top: 1px solid ${LINE}; cursor: pointer"><input type="checkbox" checked="{{c.on}}" onChange="{{c.flip}}"><span>{{c.t}}</span></label></sc-for>
<div style="padding: 14px 0; border-top: 1px solid ${LINE}"><span style="font-weight: 600">Always left to a person:</span> publishing, deleting for good, money, and who has access.</div></section>
<section aria-labelledby="in" style="display: flex; flex-direction: column; gap: 14px"><h2 id="in" style="${h2}">Agents inside Sutradhar</h2>
<div>So that people can ask an agent on any page here, the museum needs its own key from Anthropic or OpenAI. The work is then paid by use, not by your plan.</div>
${field('Company', select(['Anthropic (Claude)', 'OpenAI (ChatGPT)'], 'Anthropic (Claude)'))}
${field('Stop at this much a month', '<input type="number" min="0" step="500" value="5000" style="' + inp + '">', 'In rupees. Agents stop and tell you.')}
<div><button type="button" style="${sec}">Add the key</button></div></section></div>`), `const CAN = ${JSON.stringify(CAN)};
class Component extends DCLogic {
  state = { c: true, g: false, cc: false, gc: false, can: CAN.map((x) => !!x[1]) };
  renderVals() {
    const s = this.state, o = {};
    for (const k of ['c', 'g']) { o[k + 'State'] = s[k] ? 'Connected' : 'Not connected'; o[k + 'Ink'] = s[k] ? '${GREEN}' : '${MUTE}'; o[k + 'Button'] = s[k] ? 'Disconnect' : 'I have added it'; o[k + 'Flip'] = () => this.setState({ [k]: !s[k] }); o[k + 'CopyLabel'] = s[k + 'c'] ? 'Copied' : 'Copy'; o[k + 'Copy'] = () => { try { navigator.clipboard.writeText('https://sutradhar.example/agent'); } catch (e) {} this.setState({ [k + 'c']: true }); }; }
    return { ...o, can: CAN.map((x, i) => ({ t: x[0], on: s.can[i], flip: () => this.setState({ can: s.can.map((y, j) => (j === i ? !y : y)) }) })) };
  }
}`)
}
