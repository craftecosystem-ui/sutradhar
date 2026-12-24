/**
 * What is photographed. `act` brings the page into a state; `test` proves that a control does what it says, on the real API.
 * `route`: only when the server has that address. `museum`: only when the server has that museum's manifest; otherwise the scene is named as not run.
 */
const M = '/m/hand-block', A = '/museums/hand-block'
const must = (ok, what) => { if (!ok) throw new Error(what) }
/** One waiting change on the first sample, so that the screens of a draft have something true to show. */
const draft = async ({ api }, value = 'Sample cloth 1, renamed') => {
  const r = await api('GET', `${A}/records/artworks/sample-1`)
  must(r.status === 200, 'the sample cannot be read: ' + JSON.stringify(r.body))
  const w = await api('POST', `${A}/changes`, { edits: [{ type: 'artworks', id: 'sample-1', path: 'title', value, base: r.body.base }] })
  must(w.status === 200, 'the change was refused: ' + JSON.stringify(w.body))
}
const clear = async ({ api }) => { const l = await api('GET', `${A}/changes?state=draft&limit=200`); for (const c of [...(l.body?.items ?? [])].reverse()) await api('DELETE', `${A}/changes/${c.id}`) }

/** What an agent's program does: it registers, and sends the person's browser with a question. */
const asks = async ({ page, quiet }) => {
  const to = await page.evaluate(async () => {
    const back = 'http://localhost:9/back'
    const c = await (await fetch('/oauth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'A sample agent', redirect_uris: [back] }) })).json()
    return '/oauth/authorize?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: back, response_type: 'code', state: 's', code_challenge_method: 'S256', code_challenge: 'a'.repeat(43) })
  })
  await page.goto(new URL(to, page.url()).href, { waitUntil: 'load' }); await quiet()
  must(page.url().includes('/connect/'), 'the question did not open: ' + page.url())
}

/**
 * A maker's telephone with a PRETEND server (the real one has nothing at /tell yet): proves the page, not the server.
 * To be taken out as soon as the server answers.
 */
const SECRET = 'pretend-secret-of-forty-letters-0123456789', told = { museum: 'Hand Block', title: 'this cloth', picture: null, lang: 'en', ends: '2027-01-24T00:00:00Z', most: { seconds: 300, bytes: 4000000 }, stories: [] }
let sent = null, line = true
const pretend = async (r) => {
  const u = new URL(r.url())
  if (!u.pathname.startsWith('/sutradhar/api/tell')) return r.continue()
  const say = (status, b) => r.respond({ status, contentType: 'application/json', body: JSON.stringify(b) })
  if (r.headers()['x-tell'] !== SECRET) return say(404, { error: 'not_found', message: 'no' })
  if (r.method() === 'POST' && u.pathname === '/sutradhar/api/tell/stories') { if (!line) return r.abort('internetdisconnected'); sent = { key: u.searchParams.get('key'), type: r.headers()['content-type'], seconds: Number(u.searchParams.get('seconds')) }; return say(200, { id: '1' }) }
  if (u.pathname === '/sutradhar/api/tell') return say(200, told)
  return say(404, { error: 'not_found', message: 'no' })
}
const phone = { before: async ({ page }) => { sent = null; line = true; await page.setRequestInterception(true); page.on('request', pretend) }, after: async ({ page }) => { page.off('request', pretend); await page.setRequestInterception(false) } }
const loud = async ({ page, quiet }) => { await page.reload({ waitUntil: 'load' }); await quiet() }

export const scenes = [
  { name: 'tell-pretend', at: '/tell#' + SECRET, ...phone, act: loud },
  { name: 'tell-check-pretend', at: '/tell#' + SECRET, ...phone, act: async (k) => { await loud(k); if (!(await k.text()).includes('Is this right?')) { await k.click('Speak'); await k.wait(1500); await k.click('Stop') } await k.has('Is this right?') }, test: async (k) => {
    line = false; await k.click('Send to the museum'); await k.has('There is no connection'); await loud(k); await k.has('Is this right?') // still there after a reload
    line = true; await k.click('Send to the museum'); await k.has('Thank you'); must(sent?.key && /^audio\//.test(sent.type), 'no sound arrived: ' + JSON.stringify(sent))
    await loud(k); await k.has('Tell us about this cloth')
  } },
  { name: 'tell-no-link', at: '/tell' },
  { name: 'stories', at: M + '/stories' },
  { name: 'signin', at: '/signin' },
  { name: 'museums', at: '/', test: async ({ fill, has }) => { await fill('Find a museum', 'zzz'); await has('0 of') } },
  { name: 'search', at: '/', act: async ({ page, wait }) => { await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control'); await wait(400) } },
  { name: 'account', at: '/account', test: async (k) => {
    await k.click('Larger text', 'label')
    must((await k.api('GET', '/me')).body.prefs.largerText === true, 'larger text was not kept')
    await k.click('Larger text', 'label')
  } },
  { name: 'people', route: '/people', at: M + '/people', test: async (k) => {
    await k.fill('Add by Google address', 'new.person@example.org'); await k.click('Add', 'form button'); await k.has('new.person@example.org was added')
    must((await k.api('GET', '/people')).body.people.some((p) => p.pattern === 'new.person@example.org'), 'the person was not kept')
  } },
  { name: 'content', museum: 'hand-block', at: M + '/content', before: clear, test: async (k) => {
    await k.fill('Search', 'cloth 2'); await k.has('Sample cloth 2'); must(!(await k.text()).includes('Sample cloth 3'), 'the search does not narrow the list')
  } },
  { name: 'content-chosen', museum: 'hand-block', at: M + '/content', before: clear, act: async ({ page, quiet }) => { await page.click('thead input[type=checkbox]'); await quiet() } },
  { name: 'content-new', museum: 'hand-block', at: M + '/content', act: async ({ click }) => click('New: ') },
  { name: 'editor', museum: 'hand-block', at: M + '/edit/artworks/sample-1', before: clear, test: async (k) => {
    await k.fill('Title', 'Typed in the editor'); await k.wait(2500)
    const r = (await k.api('GET', `${A}/records/artworks/sample-1`)).body
    must(r.draft.title === 'Typed in the editor' && r.published.title !== r.draft.title, 'what was typed is not in the draft')
    await k.page.reload(); await k.quiet(); await k.has('Typed in the editor')
  } },
  { name: 'editor-place', museum: 'hand-block', at: M + '/edit/artworks/sample-1', act: async ({ click }) => click('Place', '[role=tab]') },
  { name: 'publishing', museum: 'hand-block', at: M + '/publishing', before: async (k) => { await clear(k); await draft(k) }, act: async ({ click }) => click('Check', '#page button') },
  { name: 'publishing-empty', museum: 'hand-block', at: M + '/publishing', before: clear },
  { name: 'languages', museum: 'hand-block', at: M + '/languages', before: clear, test: async (k) => {
    await k.fill('Title, Hindi', 'नमूना कपड़ा'); await k.wait(2500)
    must((await k.api('GET', `${A}/records/artworks/sample-1`)).body.draft.i18n?.hi?.title === 'नमूना कपड़ा', 'the Hindi title is not in the draft')
  } },
  { name: 'files', museum: 'hand-block', route: A + '/files', at: M + '/files' },
  { name: 'tasks', route: A + '/tasks', at: M + '/tasks', test: async (k) => {
    await k.click('New task'); await k.fill('What is to be done', 'Look at the lamps'); await k.click('Save', 'dialog button')
    const t = (await k.api('GET', A + '/tasks')).body.items.find((x) => x.title === 'Look at the lamps'); must(t, 'the task was not kept')
    await k.click('Begin: Look at the lamps'); must((await k.api('GET', A + '/tasks')).body.items.find((x) => x.id === t.id).column === 'work', 'the task did not move')
  } },
  { name: 'agents', route: A + '/jobs', at: M + '/agents', test: async (k) => {
    await k.fill('What should be done', 'Make the labels shorter'); await k.click('Start', 'form button')
    must((await k.api('GET', A + '/jobs')).body.items.some((j) => j.request === 'Make the labels shorter'), 'the request was not kept')
  } },
  { name: 'connections', route: '/connections', at: M + '/connections' },
  { name: 'connect', route: '/connections', at: M + '/connections', act: asks, test: async (k) => {
    await asks(k); await k.has('a program on this computer'); await k.has('A sample agent')
    // nothing listens there: what counts is where the browser is sent
    const sent = k.page.waitForRequest((r) => r.url().startsWith('http://localhost:9/back'), { timeout: 15000 })
    await k.click('Connect', 'main button'); const u = new URL((await sent).url())
    must(u.searchParams.get('code') && u.searchParams.get('state') === 's', 'the program got no answer: ' + u)
    await k.wait(500)
  } },
  { name: 'review', museum: 'hand-block', route: A + '/points', at: M + '/review', act: async ({ click }) => click('Point at the middle'), test: async (k) => {
    await k.click('Point at the middle'); await k.fill('In your words', 'Too dark here'); await k.page.reload(); await k.quiet()
    await k.click('Hand over'); must((await k.api('GET', A + '/points')).body.items.some((p) => p.words === 'Too dark here'), 'the point was not handed over')
  } },
  { name: 'checks', museum: 'hand-block', at: M + '/checks', act: async ({ click }) => click('Check everything') },
  { name: 'plan', museum: 'hand-block', at: M + '/plan', act: async ({ page, choose }) => { await choose('Room', 'Grand Atrium').catch(() => {}); await page.waitForSelector('svg[role=img]') } },
  { name: 'plan-stone', museum: 'stone', at: '/m/stone/plan' },
  { name: 'films', museum: 'hand-block', at: M + '/films' },
  { name: 'films-stone', museum: 'stone', at: '/m/stone/films' },
  { name: 'behaviour', museum: 'clay', at: '/m/clay/behaviour' },
  { name: 'look', museum: 'hand-block', at: M + '/look' },
  { name: 'settings', museum: 'clay', at: '/m/clay/settings', test: async (k) => { await k.fill('Find a setting', 'flicker'); await k.has('found') } },
  { name: 'types', museum: 'hand-block', at: M + '/types' },
  { name: 'visitors', museum: 'hand-block', route: A + '/figures', at: M + '/visitors' },
  { name: 'comments', museum: 'hand-block', route: A + '/comments', at: M + '/visitors', act: async ({ click }) => click('Comments', '[role=tab]') },
  { name: 'system', route: '/log', at: M + '/system', test: async (k) => {
    const was = (await k.api('GET', A)).body.name
    await k.fill('Name', 'Hand Block, tried'); await k.click('Save'); must((await k.api('GET', A)).body.name === 'Hand Block, tried', 'the name was not kept')
    await k.api('PATCH', A, { name: was })
  } },
  { name: 'new', at: '/new' },
  // a museum made here, from its name to a published work: every step through the screens
  { name: 'made-here', at: '/new', test: async (k) => {
    await k.fill('Name', 'Weaving, tried'); await k.click('Create as a draft'); await k.wait(1500); await k.quiet()
    const W = '/museums/weaving-tried', V = '/m/weaving-tried'
    must((await k.api('GET', W)).status === 200, 'the museum was not made')
    await k.go(V + '/types'); await k.click('New type'); await k.fill('Name of one', 'Sari'); await k.fill('Name of many', 'Saris'); await k.click('Make it')
    await k.click('Add a field'); await k.fill('Name', 'Weave'); await k.choose('Kind', 'Choice from a list'); await k.fill('What can be chosen', 'Plain'); await k.click('Add', 'dialog .foot button')
    let m = (await k.api('GET', W + '/manifest')).body; must(m.types[0]?.fields.some((f) => f.path === 'weave' && f.options[0].value === 'plain'), 'the field is not there: ' + JSON.stringify(m.types))
    await k.go(V + '/languages'); await k.click('Add a language'); await k.choose('Language', 'Hindi'); await k.click('Add', 'dialog .foot button')
    await k.go(V + '/plan'); await k.click('Add a room'); await k.fill('Name', 'Hall'); await k.click('Add', 'dialog .foot button')
    await k.click('Add a stand'); await k.fill('Name', 'By the door'); await k.click('Add', 'dialog .foot button')
    m = (await k.api('GET', W + '/manifest')).body
    must(m.stands[0]?.fits[0] === 'sari' && m.languages.length === 2 && m.types[0].fields[0].translations?.languages[0] === 'hi', 'room, stand or language is missing: ' + JSON.stringify([m.stands, m.languages]))
    await k.go(V + '/content'); await k.click('New: '); await k.fill('Title', 'Red sari'); await k.click('Make it as a draft'); await k.wait(1000); await k.quiet(); await k.has('Red sari')
    must((await k.api('GET', W + '/records/sari/red-sari')).body.published === null, 'visitors see the draft already')
    await k.go(V + '/publishing'); await k.click('Publish now', '#page button'); await k.wait(1500); await k.quiet()
    const r = (await k.api('GET', W + '/records/sari/red-sari')).body
    must(r.published?.title === 'Red sari', 'it was not published: ' + (await k.text()).slice(0, 600))
    for (const s of ['types', 'plan', 'languages', 'edit/sari/red-sari']) { await k.go(V + '/' + s); await k.page.screenshot({ path: k.out + '/made-here-' + s.replaceAll('/', '-') + '-1440.png', fullPage: true }) }
  } },
]
