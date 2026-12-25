/** What is said to a store like Amazon's when a file has arrived: a stand-in listens, no real one is asked. */
import assert from 'node:assert/strict'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { filesOf } from '../../src/server/museum/storage'

test('a file is copied inside the store to the place where it stays, within its museum’s part, and the first one goes', async () => {
  const asked: string[] = [], server = http.createServer((q, a) => {
    asked.push(`${q.method} ${q.url!.split('?')[0]} ${q.headers['x-amz-copy-source'] ?? ''}`.trim()); q.resume()
    if (q.method === 'PUT') { const there = !String(q.headers['x-amz-copy-source']).includes('missing'); a.writeHead(there ? 200 : 404, { 'content-type': 'application/xml' }); a.end(there ? '<CopyObjectResult><ETag>"x"</ETag></CopyObjectResult>' : '<Error><Code>NoSuchKey</Code></Error>') } else { a.writeHead(204); a.end() }
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  const env = { SUTRADHAR_USE_DATABASE: '1', S3_BUCKET_CLAY: 'shared', S3_PREFIX_CLAY: 'clay/', S3_PUBLIC_BASE_URL_CLAY: 'https://files.example.org', S3_ENDPOINT: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, AWS_ACCESS_KEY_ID: 'nobody', AWS_SECRET_ACCESS_KEY: 'nothing' }
  Object.assign(process.env, env)
  try {
    const f = filesOf('clay')!
    assert.equal(await f.move('artworks/pot-0a1b2c3d.jpg', 'artworks/pot-11112222.jpg'), true)
    assert.deepEqual(asked, ['PUT /shared/clay/artworks/pot-11112222.jpg shared/clay/artworks/pot-0a1b2c3d.jpg', 'DELETE /shared/clay/artworks/pot-0a1b2c3d.jpg'])
    asked.length = 0; assert.equal(await f.move('artworks/missing-0a1b2c3d.jpg', 'artworks/x-11112222.jpg'), false); assert.equal(asked.length, 1, 'nothing is deleted')
    await assert.rejects(f.move('../stone/x.jpg', 'artworks/x-11112222.jpg'))
  } finally { for (const k of Object.keys(env)) delete process.env[k]; server.closeAllConnections(); server.close() }
})

const at = (endpoint: string) => ({ SUTRADHAR_USE_DATABASE: '1', S3_BUCKET_CLAY: 'shared', S3_PREFIX_CLAY: 'clay/', S3_PUBLIC_BASE_URL_CLAY: 'https://files.example.org', S3_ENDPOINT: endpoint, AWS_ACCESS_KEY_ID: 'nobodyhere', AWS_SECRET_ACCESS_KEY: 'nobodyhere-secret' })
test('an address for a program we do not know: the size and “only once” are signed, and stand in no query', async () => {
  const env = at('http://127.0.0.1:9')
  Object.assign(process.env, env)
  try {
    const t = await filesOf('clay')!.ticket('artworks/pot-0a1b2c3d.jpg', 'image/jpeg', { size: 5 }), q = new URL(t.url).searchParams
    assert.deepEqual(q.get('X-Amz-SignedHeaders')!.split(';').sort(), ['cache-control', 'content-length', 'content-type', 'host', 'if-none-match'])
    assert.deepEqual([q.get('X-Amz-Expires'), t.headers['If-None-Match'], [...q.keys()].some((k) => /checksum|if-none/i.test(k))], ['1500', '*', false])
  } finally { for (const k of Object.keys(env)) delete process.env[k] }
})

// a real store of this kind on the runner (checks.yml); not on anybody's own computer
test('a real store holds to it: another size and a second time are refused, and the way out gives parts', { skip: !process.env.SUTRADHAR_TEST_STORE }, async () => {
  const env = at(process.env.SUTRADHAR_TEST_STORE!)
  Object.assign(process.env, env)
  try {
    const { CreateBucketCommand, S3Client } = await import('@aws-sdk/client-s3')
    await new S3Client({ region: 'ap-south-1', endpoint: env.S3_ENDPOINT, forcePathStyle: true }).send(new CreateBucketCommand({ Bucket: 'shared' })).catch((e: Error) => { if (!/AlreadyOwned/.test(e.name)) throw e })
    const f = filesOf('clay')!, key = `artworks/pot-${Date.now().toString(16).slice(-8)}.jpg`, bytes = new Uint8Array(400).map((_, i) => i % 251), t = await f.ticket(key, 'image/jpeg', { size: 400 })
    const put = (b: Uint8Array<ArrayBuffer>, headers = t.headers) => fetch(t.url, { method: 'PUT', headers, body: b }).then((r) => r.status)
    const { 'If-None-Match': _once, ...without } = t.headers
    assert.equal(await put(bytes.slice(1)), 403, 'another size'); assert.equal(await put(bytes, without), 403, 'without the word that says once')
    assert.equal(await put(bytes), 200); assert.equal(await put(bytes), 412, 'a second time')
    assert.equal(await f.size(key), 400)
    const url = await f.link!(key, 'My pot.jpg', 60), whole = await fetch(url), part = await fetch(url, { headers: { range: 'bytes=100-199' } })
    assert.deepEqual([whole.status, whole.headers.get('content-disposition'), Buffer.from(await whole.arrayBuffer()).equals(Buffer.from(bytes))], [200, 'attachment; filename="My-pot.jpg"', true])
    assert.deepEqual([part.status, part.headers.get('content-range'), whole.headers.get('etag') === part.headers.get('etag'), Buffer.from(await part.arrayBuffer()).equals(Buffer.from(bytes.slice(100, 200)))], [206, 'bytes 100-199/400', true, true])
    assert.equal(await f.move(key, 'artworks/pot-ffffffff.jpg'), true); assert.equal(await f.size(key), null)
  } finally { for (const k of Object.keys(env)) delete process.env[k] }
})
