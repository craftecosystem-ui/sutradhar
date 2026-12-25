/** How a program finds us before it connects: the server card, and the list of what this address offers. Nothing secret, the same for everybody. */
import 'server-only'
import { BASE } from '@/shared/base'
import { config } from '../config'
import { NAME, OLD, NEW, TITLE, VERSION } from './kit/self'

const SAID = 'Read, correct and translate the content of virtual museums. A person decides what is published.'
const give = (v: unknown, type: string) => new Response(JSON.stringify(v), { headers: { 'content-type': type, 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET', 'access-control-allow-headers': 'content-type' } })
const CARD_TYPE = 'application/mcp-server-card+json'
export const serverCard = (me: string) => give({
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json', name: `${new URL(me).hostname.split('.').reverse().join('.')}/${NAME}`, version: VERSION, title: TITLE, description: SAID, websiteUrl: `${me}${BASE}`,
  icons: [{ src: `${me}${BASE}/icon.png`, mimeType: 'image/png', sizes: ['512x512'] }], remotes: [{ type: 'streamable-http', url: `${me}/agent`, supportedProtocolVersions: [NEW, ...OLD] }],
}, CARD_TYPE)
export const catalog = (me: string) => give({ specVersion: '1.0', entries: [{ identifier: `urn:air:${new URL(me).hostname}:mcp:${NAME}`, type: CARD_TYPE, url: `${me}/agent/server-card` }] }, 'application/ai-catalog+json')
/** Only the word itself, as the directory asks. */
export const proof = () => (config.openaiChallenge ? new Response(config.openaiChallenge, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } }) : new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } }))
