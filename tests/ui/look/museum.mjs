/**
 * node museum.mjs <port> <address of Sutradhar>: what a museum's own site does with /sutradhar (forwards it) and with ?review
 * (tells Sutradhar where the visitor stands). A stand-in for tests; it shows no museum.
 */
import http from 'node:http'

const [port, to] = [Number(process.argv[2]), new URL(process.argv[3])]
const own = `http://localhost:${port}`
// a fixed list, as in a museum: never taken from the query
const allowed = [own, to.origin]
const walk = `<!doctype html><html lang="en"><title>A museum, for tests</title><link rel="icon" href="data:,"><h1>A museum, for tests</h1><button id="point">Point at this</button><p id="room"></p><script>
const allowed = ${JSON.stringify(allowed)}, room = document.getElementById('room'), show = () => { room.textContent = new URLSearchParams(location.hash.slice(1)).get('zone'); if (new URLSearchParams(location.search).get('preview')) document.querySelector('h1').textContent = 'A museum, with drafts' }
show(); addEventListener('hashchange', show)
const at = () => ({ room: room.textContent, place: [1, 0, 2], look: { yawDeg: 90, pitchDeg: -5 }, hour: '18:00', quality: 'high', record: { type: 'artworks', id: 'hero-01' }, picture: null })
const say = (o, to) => parent.postMessage({ sutradhar: 1, museum: 'hand-block', ...o }, to)
let home = null
if (new URLSearchParams(location.search).has('review') && parent !== window) {
  for (const o of allowed) say({ type: 'ready' }, o)
  addEventListener('message', (e) => {
    if (e.source !== parent || !allowed.includes(e.origin) || e.data?.sutradhar !== 1) return
    home = e.origin
    if (e.data.type === 'hello') say({ type: 'ready' }, home)
    if (e.data.type === 'look') say({ type: 'look', id: e.data.id, at: at() }, home)
  })
}
document.getElementById('point').onclick = () => home && say({ type: 'point', at: at() }, home)
</script></html>`
const server = http.createServer((req, res) => {
  if (!/^\/sutradhar(?:[/?]|$)/.test(req.url)) return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(walk)
  const on = http.request({ host: to.hostname, port: to.port, path: req.url, method: req.method, headers: { ...req.headers, host: to.host, 'x-forwarded-host': `localhost:${port}` } }, (a) => { res.writeHead(a.statusCode, a.headers); a.pipe(res) })
  on.on('error', () => { res.writeHead(502); res.end() })
  req.pipe(on)
})
// the development server speaks to its pages through a socket; without it the pages reload by themselves in the middle of a test
server.on('upgrade', (req, socket, head) => {
  if (!req.url.startsWith('/sutradhar/')) return socket.destroy()
  const on = http.request({ host: to.hostname, port: to.port, path: req.url, headers: { ...req.headers, host: to.host } })
  on.on('upgrade', (a, there, first) => {
    socket.write(`HTTP/1.1 101 Switching Protocols\r\n${Object.entries(a.headers).map(([k, v]) => `${k}: ${v}\r\n`).join('')}\r\n`)
    if (first.length) socket.write(first)
    if (head.length) there.write(head)
    for (const [x, y] of [[socket, there], [there, socket]]) x.on('error', () => y.destroy()).on('close', () => y.destroy())
    there.pipe(socket).pipe(there)
  })
  on.on('response', () => socket.destroy()); on.on('error', () => socket.destroy()); socket.on('error', () => on.destroy()); on.end()
})
server.listen(port, () => console.log('a museum stands at', own))
