/** Stand-ins for Anthropic, OpenAI and Google that are played alike, and for the two that speak. They write down whose key came. Nobody is called, and no key here is a real one. */
import assert from 'node:assert/strict'
import Anthropic from '@anthropic-ai/sdk'
import { GeminiError, GptError, setClaude, setGemini, setGpt } from '../../src/server/agent/companies'
import { setSpeech } from '../../src/server/agent/speech'
import type { Db } from '../../src/server/db'
import type { MyService, MyServices, Service } from '../../src/shared/types'
import { ask } from './world'

export type Three = 'anthropic' | 'openai' | 'google'
export const THREE: readonly Three[] = ['anthropic', 'openai', 'google']
export const NAMES: Record<Service, string> = { anthropic: 'Anthropic', openai: 'OpenAI', google: 'Google', elevenlabs: 'ElevenLabs', sarvam: 'Sarvam' }
const HEADS: Record<Service, string> = { anthropic: 'sk-ant-', openai: 'sk-proj-', google: 'AQ.', elevenlabs: 'sk_', sarvam: 'sarvam-' }
/** An invented key: whose it is can be read in it. With “refused” in it no company takes it; with “empty” its account has no credit; with “small” it may not use the model. */
export const keyOf = (s: Service, whose: string, end = '4321') => `${HEADS[s]}${whose}${'x'.repeat(40)}${end}`

/** One question, as it came to a company. */
export interface Heard { company: Three; key: string; kind: 'agent' | 'translate' | 'pictures'; model: string; tools: string[]; /** All that was sent of the conversation. */ all: string }
/** What a company answers. */
export interface Says { text?: string; calls?: [name: string, input: unknown][] }
type Trouble = 'key' | 'credit' | 'model'
const TROUBLES: Record<Three, Record<Trouble, () => Error>> = {
  anthropic: { key: () => new Anthropic.AuthenticationError(401, undefined, 'no', new Headers()), credit: () => new Anthropic.BadRequestError(400, undefined, 'Your credit balance is too low', new Headers()), model: () => new Anthropic.NotFoundError(404, undefined, 'no', new Headers()) },
  openai: { key: () => new GptError(401, 'invalid_api_key'), credit: () => new GptError(429, 'credit_balance_exhausted'), model: () => new GptError(404, 'model_not_found') },
  google: { key: () => new GeminiError(401, 'authentication'), credit: () => new GeminiError(402, 'payment_required'), model: () => new GeminiError(404, 'model_not_found') },
}
/** `next`: what the agent is answered, one after the other; with nothing there, “Looked.” `fail`: what every company says to everything. */
export const play: { heard: Heard[]; next: ((h: Heard) => Says | Promise<Says>)[]; fail: Trouble | null; spoken: { service: 'elevenlabs' | 'sarvam'; key: string; url: string }[] } = { heard: [], next: [], fail: null, spoken: [] }
export function clear() { play.heard = []; play.next = []; play.fail = null; play.spoken = [] }

let n = 0
type Part = { text?: string }
async function answer(company: Three, key: string, model: string, tools: unknown[] | undefined, history: unknown[]): Promise<Says> {
  const first = history[0] as { content: string | Part[] }, text = typeof first.content === 'string' ? first.content : first.content.find((x) => x.text)!.text!
  const names = (tools ?? []).flatMap((t) => ((t as { name?: string }).name ? [(t as { name: string }).name] : []))
  const h: Heard = { company, key, kind: names.length ? 'agent' : text.includes('"texts"') ? 'translate' : 'pictures', model, tools: names, all: JSON.stringify(history) }
  play.heard.push(h)
  if (play.fail) throw TROUBLES[company][play.fail]()
  if (h.kind === 'translate') return { text: JSON.stringify((JSON.parse(text) as { texts: string[] }).texts.map((x) => `अ ${x}`)) }
  if (h.kind === 'pictures') return { text: 'A round black kettle with a handle of cane.' }
  return (await play.next.shift()?.(h)) ?? { text: 'Looked.' }
}
const probe = (company: Three) => async (key: string) => { for (const [word, what] of [['refused', 'key'], ['empty', 'credit'], ['small', 'model']] as const) if (key.includes(word)) throw TROUBLES[company][what]() }
const FRAME = (() => { const b = Buffer.alloc(417); b.set([0xff, 0xfb, 0x90, 0]); return b })(), MP3 = Buffer.concat(Array.from({ length: 10 }, () => FRAME))

/** Each turn of the agent: 1000 read and 1000 written. */
export function standIns() {
  clear()
  setClaude({ probe: probe('anthropic'), turn: async (key, p) => {
    const a = await answer('anthropic', key, p.model, p.tools, p.messages)
    return { id: 'm', type: 'message', role: 'assistant', model: p.model, stop_reason: a.calls ? 'tool_use' : 'end_turn', stop_sequence: null, content: [...(a.text ? [{ type: 'text', text: a.text }] : []), ...(a.calls ?? []).map(([name, input]) => ({ type: 'tool_use', id: `t${++n}`, name, input }))], usage: { input_tokens: 1000, output_tokens: 1000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } as never
  } })
  setGpt({ probe: probe('openai'), turn: async (key, p) => {
    const a = await answer('openai', key, p.model, p.tools, p.input)
    return { model: p.model, status: 'completed', output: [...(a.text ? [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: a.text }] }] : []), ...(a.calls ?? []).map(([name, input]) => ({ type: 'function_call', id: `f${++n}`, call_id: `c${n}`, name, arguments: JSON.stringify(input) }))], usage: { input_tokens: 1000, output_tokens: 1000, input_tokens_details: { cached_tokens: 0, cache_write_tokens: 0 } } } as never
  } })
  setGemini({ probe: probe('google'), turn: async (key, p) => {
    const a = await answer('google', key, p.model, p.tools, p.input)
    return { model: p.model, status: a.calls ? 'requires_action' : 'completed', steps: [...(a.text ? [{ type: 'model_output', content: [{ type: 'text', text: a.text }] }] : []), ...(a.calls ?? []).map(([name, args]) => ({ type: 'function_call', id: `g${++n}`, name, arguments: args }))], usage: { total_input_tokens: 1000, total_cached_tokens: 0, total_output_tokens: 1000, total_thought_tokens: 0, total_tool_use_tokens: 0 } } as never
  } })
  setSpeech(async (url, o) => {
    const u = String(url), h = o!.headers as Record<string, string>, service = u.includes('sarvam') ? 'sarvam' : 'elevenlabs', key = h['xi-api-key'] ?? h['api-subscription-key']
    if (key.includes('refused')) return Response.json(service === 'sarvam' ? { error: { code: 'invalid_api_key_error' } } : { detail: { code: 'invalid_api_key' } }, { status: service === 'sarvam' ? 403 : 401 })
    if (!o!.body) return Response.json(u.includes('/v2/voices') ? { has_more: false, voices: [{ voice_id: 'v1', name: 'Anjali', category: 'premade', labels: { accent: 'indian' }, preview_url: 'https://sound.example.org/v1.mp3', verified_languages: [{ language: 'hi' }] }] } : { has_more: false, voices: [], dictionary_count: 0, dictionaries: [] })
    play.spoken.push({ service, key, url: u })
    if (u.includes('speech-to-text')) return Response.json({ language_code: 'hin', text: 'मेरा पहला घड़ा टूट गया।', words: [], audio_duration_secs: 58 })
    if (service === 'sarvam') return Response.json({ request_id: 'r', audios: [MP3.toString('base64')] })
    return new Response(new Uint8Array(MP3), { headers: { 'content-type': 'audio/mpeg' } })
  })
}
export function noStandIns() { setClaude(); setGpt(); setGemini(); setSpeech() }

/* ------------------------------------------------------------------ one's own keys, as the page asks for them */
export const mine = async (as: string) => (await ask<MyServices>('GET', '/me/services', as)).body
export const itemOf = (s: MyServices, id: Service): MyService => s.items.find((x) => x.id === id)!
export async function giveKey(as: string, s: Service, key: string, limit = 500): Promise<MyServices> {
  const r = await ask<MyServices>('PUT', `/me/services/${s}`, as, { key }); assert.equal(r.status, 200, JSON.stringify(r.body))
  const m = await ask<MyServices>('PUT', '/me/services/money', as, { limit }); assert.equal(m.status, 200, JSON.stringify(m.body)); return m.body
}
/** A job of the museum's agent has come to rest, and nobody works on it any more. */
export async function atRest(db: Db, id: string): Promise<{ state: string; cost: number; last: string; steps: string[] }> {
  for (let i = 0; i < 400; i++) {
    const j = (await db.one<{ state: string; cost: number | string | null; steps: { text: string }[] }>('SELECT state, cost, steps FROM sd_jobs WHERE id = $1', [id]))!
    const busy = (await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NOT NULL', [id])) ?? (await db.one('SELECT 1 FROM sd_makes WHERE job = $1 AND lease IS NOT NULL', [id]))
    if (!['waiting', 'running'].includes(j.state) && !busy) return { state: j.state, cost: Number(j.cost ?? 0), steps: j.steps.map((s) => s.text), last: j.steps.at(-1)?.text ?? '' }
    await new Promise((ok) => setTimeout(ok, 25))
  }
  throw new Error('it did not end')
}
