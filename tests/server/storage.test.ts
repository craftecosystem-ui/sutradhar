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
