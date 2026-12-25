/**
 * The companies whose models a museum's own agent can work with. Each keeps the conversation in its own form, only adds to it,
 * and says of every answer what it was, what it asks for and what it cost. The loop, the limits and the tools are in own.ts.
 *
 * Google is asked through its Interactions API (aistudio.google.com/docs, read on 25 December 2026), OpenAI through its Responses API (developers.openai.com/api/docs, read on 25 December 2026) both without their packages: one address each.
 */
import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import type { AgentCompany } from '@/shared/types'
import { config } from '../config'

export interface Tool { name: string; description: string; schema: Record<string, unknown> }
export interface Asked { id: string; name: string; input: unknown }
/** Its bytes as base64. */
export interface Picture { mime: string; data: string }
export type Part = { text: string } | { image: string; mime: string }
export interface Done { id: string; name: string; bad: boolean; parts: Part[] }
export interface Answer {
  model: string
  said: string
  stop: 'tools' | 'end' | 'refused' | 'cut'
  /** What is added to the conversation, as it came: also what the model thought. */
  entries: unknown[]
  tokens: { in: number; again: number; out: number }
  rupees: number
}
export interface Ask { model: string; system: string; tools: Tool[]; history: unknown[]; /** The longest answer in tokens, thinking included. */ most?: number }
/** key: it is not accepted. credit: nothing left to pay with. no: this will never be answered. later: worth another try. */
export type Trouble = 'key' | 'model' | 'credit' | 'refused' | 'no' | 'later'
export interface Company {
  name: string
  /** The first is the one we suggest. */
  models: string[]
  /** Rupees, at the dearest, for so many tokens read and written. */
  atMost(model: string, read: number, written: number): number
  /** In the company's own words, for the screen. */
  price(model: string): string
  /** What the company itself lists for this key. */
  list(key: string): Promise<{ id: string; name: string }[]>
  key: RegExp
  keyLooks: string
  /** Throws when the key or the model is not accepted. */
  probe(key: string, model: string): Promise<void>
  turn(key: string, a: Ask): Promise<Answer>
  begin(text: string, picture?: Picture): unknown[]
  /** What the last answer asked for and nobody has done yet. */
  waiting(history: unknown[]): Asked[]
  results(done: Done[]): unknown[]
  /** null: it is not this company's error. */
  trouble(e: unknown): { kind: Trouble; log: string } | null
}

export const TURN_MS = 200_000
/** Dollars for a million tokens: read, read again from the cache, written. */
interface Price { in: number; again: number; out: number }
const rupees = (dollars: number) => (dollars / 1e6) * config.rupeesPerDollar
const says = (p: Price) => `$${p.in} read, $${p.out} written, for a million tokens`
/** Kept in the cache costs a quarter more than read, at both. */
const KEEPING = 1.25

/* ------------------------------------------------------------------ Anthropic */
export type ClaudeParams = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming
export type ClaudeMessage = Anthropic.Beta.Messages.BetaMessage
type Param = Anthropic.Beta.Messages.BetaMessageParam
const CLAUDE: Record<string, Price> = {
  'claude-opus-5-6': { in: 4, again: 0.2, out: 20 },
  'claude-sonnet-5-6': { in: 2, again: 0.1, out: 10 },
  // the price of long requests, so that the limit is never passed unseen
  'claude-haiku-5-5': { in: 0.5, again: 0.05, out: 2.5 },
}
/** Another model stepped in: counted as the dearest it can be. */
const CLAUDE_DEAREST: Price = { in: 5, again: 0.5, out: 25 }
const realClaude = {
  probe: async (key: string, model: string): Promise<void> => { await new Anthropic({ apiKey: key, authToken: null, timeout: 15_000, maxRetries: 1 }).models.retrieve(model) },
  list: async (key: string): Promise<{ id: string; name: string }[]> => { const all: { id: string; name: string }[] = []; for await (const m of new Anthropic({ apiKey: key, authToken: null, timeout: 15_000, maxRetries: 1 }).models.list({ limit: 100 })) { all.push({ id: m.id, name: m.display_name }); if (all.length >= 300) break } return all },
  turn: (key: string, p: ClaudeParams): Promise<ClaudeMessage> => new Anthropic({ apiKey: key, authToken: null, timeout: TURN_MS, maxRetries: 1 }).beta.messages.stream(p, { signal: AbortSignal.timeout(TURN_MS) }).finalMessage(),
}
let claude = realClaude
/** Tests speak in its place. */
export const setClaude = (f?: Partial<typeof realClaude>) => { claude = { ...realClaude, ...f } }

const anthropic: Company = {
  name: 'Anthropic', models: Object.keys(CLAUDE), key: /^sk-ant-[\w-]{20,300}$/, keyLooks: 'it begins with “sk-ant-”',
  price: (m) => (m.includes('haiku') ? 'up to 100,000 tokens $0.1 read and $0.5 written, above that $0.5 and $2.5, for a million; counted at the higher price' : says(CLAUDE[m])), list: (key) => claude.list(key),
  probe: (key, model) => claude.probe(key, model),
  atMost: (m, read, out) => { const p = m.includes('haiku') ? CLAUDE[m] : CLAUDE_DEAREST; return rupees(read * p.in * KEEPING + out * p.out) },
  async turn(key, a) {
    const m = await claude.turn(key, {
      model: a.model, max_tokens: a.most ?? 16_000, system: a.system, messages: a.history as Param[], cache_control: { type: 'ephemeral' }, output_config: { effort: 'medium' },
      tools: a.tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.schema as Anthropic.Beta.Messages.BetaTool['input_schema'] })),
      // a mistaken refusal is answered by another model; Haiku has none that steps in
      ...(a.model.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }),
    })
    const p = CLAUDE[m.model] ?? CLAUDE_DEAREST, u = m.usage, kept = u.cache_creation_input_tokens ?? 0, again = u.cache_read_input_tokens ?? 0
    return {
      model: m.model, said: m.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim(),
      stop: m.stop_reason === 'refusal' ? 'refused' : m.stop_reason === 'max_tokens' ? 'cut' : m.stop_reason === 'tool_use' ? 'tools' : 'end',
      entries: [{ role: 'assistant', content: m.content }], tokens: { in: u.input_tokens + kept, again, out: u.output_tokens },
      rupees: rupees(u.input_tokens * p.in + kept * p.in * KEEPING + again * p.again + u.output_tokens * p.out),
    }
  },
  begin: (text, p) => [{ role: 'user', content: p ? [{ type: 'image', source: { type: 'base64', media_type: p.mime, data: p.data } }, { type: 'text', text }] : text }],
  waiting(history) {
    const last = history.at(-1) as Param | undefined
    return last?.role === 'assistant' && Array.isArray(last.content) ? last.content.flatMap((b) => (b.type === 'tool_use' ? [{ id: b.id, name: b.name, input: b.input }] : [])) : []
  },
  results: (done) => [{ role: 'user', content: done.map((d) => ({
    type: 'tool_result', tool_use_id: d.id, ...(d.bad ? { is_error: true } : {}),
    content: d.parts.map((p) => ('text' in p ? { type: 'text', text: p.text } : { type: 'image', source: { type: 'base64', media_type: p.mime, data: p.image } })),
  })) }],
  trouble(e) {
    if (!(e instanceof Anthropic.APIError)) return null
    const log = `${e.status} ${e.requestID ?? ''}`
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return { kind: 'key', log }
    if (e instanceof Anthropic.NotFoundError) return { kind: 'model', log }
    if (/credit balance/i.test(e.message)) return { kind: 'credit', log }
    return { kind: e.status !== undefined && e.status < 500 && e.status !== 429 && e.status !== 408 ? 'no' : 'later', log }
  },
}

/* ------------------------------------------------------------------ OpenAI */
/** The standard price up to 272,000 tokens read; above that a request costs twice as much to read and half as much again to write. */
const GPT: Record<string, Price> = {
  'gpt-6.2-sol': { in: 2, again: 0.1, out: 10 },
  'gpt-6.3-astra': { in: 8, again: 0.4, out: 40 },
  'gpt-6.1-terra': { in: 1, again: 0.05, out: 5 },
  'gpt-6-luna': { in: 0.1, again: 0.01, out: 0.5 },
}
const LONG = 272_000, GPT_DEAREST = GPT['gpt-6.3-astra']
/** A project kept in one region pays a tenth more, and the answer does not say so: always counted, rather too much than too little. */
const REGION = 1.1
export interface GptParams { model: string; instructions: string; input: unknown[]; tools: unknown[]; store: false; reasoning: { effort: 'medium' }; max_output_tokens: number; service_tier: 'default' }
interface GptItem { type: string; call_id?: string; name?: string; arguments?: string; content?: { type: string; text?: string; refusal?: string }[] }
export interface GptResponse {
  model: string
  status: string
  incomplete_details?: { reason?: string } | null
  error?: { code?: string; message?: string } | null
  output: GptItem[]
  usage?: { input_tokens: number; output_tokens: number; input_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number } } | null
}
export class GptError extends Error { constructor(readonly status: number, readonly code: string, readonly id = '') { super(`OpenAI: ${status} ${code}`) } }
async function gptFetch<T>(key: string, path: string, ms: number, body?: unknown): Promise<T> {
  const r = await fetch(`https://api.openai.com/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${key}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms), redirect: 'error' })
  if (r.ok) return (await r.json()) as T
  // its words may repeat what was asked: only the code is kept
  const e = ((await r.json().catch(() => null)) as { error?: { code?: string; type?: string } } | null)?.error
  throw new GptError(r.status, String(e?.code ?? e?.type ?? '').slice(0, 80), r.headers.get('x-request-id') ?? '')
}
const realGpt = {
  probe: async (key: string, model: string): Promise<void> => { await gptFetch(key, `models/${encodeURIComponent(model)}`, 15_000) },
  list: async (key: string): Promise<{ id: string; name: string }[]> => (await gptFetch<{ data: { id: string }[] }>(key, 'models', 15_000)).data.map((m) => ({ id: m.id, name: m.id })),
  turn: (key: string, p: GptParams): Promise<GptResponse> => gptFetch(key, 'responses', TURN_MS, p),
}
let gpt = realGpt
/** Tests speak in its place. */
export const setGpt = (f?: Partial<typeof realGpt>) => { gpt = { ...realGpt, ...f } }
const NO_MONEY = /^(credit_balance_exhausted|insufficient_quota|billing_\w+|\w+_(spend|usage)_limit_exceeded)$/

const openai: Company = {
  name: 'OpenAI', models: Object.keys(GPT), key: /^sk-(?!ant-)[\w-]{20,300}$/, keyLooks: 'it begins with “sk-”',
  price: (m) => says(GPT[m]), list: (key) => gpt.list(key),
  probe: (key, model) => gpt.probe(key, model),
  atMost: (m, read, out) => rupees(REGION * (read * GPT[m].in * KEEPING + out * GPT[m].out)),
  async turn(key, a) {
    const r = await gpt.turn(key, {
      model: a.model, instructions: a.system, input: a.history,
      // our schemas have fields that may be left out, which the strict kind does not know; what comes is checked by the API behind the tools
      tools: a.tools.map((t) => ({ type: 'function', name: t.name, description: t.description, parameters: t.schema, strict: false })),
      // nothing is kept there to be read again: the conversation is ours. Thinking counts into the length
      store: false, reasoning: { effort: 'medium' }, max_output_tokens: a.most ?? 32_000, service_tier: 'default',
    })
    if (r.status === 'failed') throw new GptError(r.error?.code === 'invalid_prompt' ? 400 : 500, r.error?.code ?? 'failed')
    const u = r.usage, all = u?.input_tokens ?? 0, again = u?.input_tokens_details?.cached_tokens ?? 0, kept = u?.input_tokens_details?.cache_write_tokens ?? 0, out = u?.output_tokens ?? 0
    // a name with a date behind it is the same model
    const p = GPT[Object.keys(GPT).find((k) => r.model === k || r.model.startsWith(`${k}-2`)) ?? ''] ?? GPT_DEAREST, long = all > LONG
    const texts = r.output.flatMap((i) => (i.type === 'message' ? (i.content ?? []) : []))
    const why = r.incomplete_details?.reason
    return {
      model: r.model, said: texts.flatMap((t) => (t.type === 'output_text' && t.text ? [t.text] : [])).join('\n').trim(),
      stop: texts.some((t) => t.type === 'refusal') || why === 'content_filter' ? 'refused' : r.status !== 'completed' ? 'cut' : r.output.some((i) => i.type === 'function_call') ? 'tools' : 'end',
      entries: r.output, tokens: { in: all - again, again, out },
      rupees: rupees(REGION * ((long ? 2 : 1) * ((all - again - kept) * p.in + kept * p.in * KEEPING + again * p.again) + (long ? 1.5 : 1) * out * p.out)),
    }
  },
  begin: (text, p) => [{ role: 'user', content: p ? [{ type: 'input_image', image_url: `data:${p.mime};base64,${p.data}`, detail: 'high' }, { type: 'input_text', text }] : text }],
  waiting(history) {
    const items = history as GptItem[], done = new Set(items.flatMap((i) => (i.type === 'function_call_output' ? [i.call_id] : [])))
    return items.flatMap((i) => {
      if (i.type !== 'function_call' || done.has(i.call_id)) return []
      let input: unknown = null
      try { input = JSON.parse(i.arguments || '{}') } catch { /* the tool says that it cannot be read */ }
      return [{ id: i.call_id!, name: i.name!, input }]
    })
  },
  results: (done) => done.map((d) => ({
    type: 'function_call_output', call_id: d.id,
    output: [...(d.bad ? [{ type: 'input_text', text: 'This did not work:' }] : []), ...d.parts.map((p) => ('text' in p ? { type: 'input_text', text: p.text } : { type: 'input_image', image_url: `data:${p.mime};base64,${p.image}` }))],
  })),
  trouble(e) {
    if (!(e instanceof GptError)) return null
    const log = `${e.status} ${e.code} ${e.id}`
    if (e.status === 401) return { kind: 'key', log }
    if (NO_MONEY.test(e.code)) return { kind: 'credit', log }
    if (e.status === 403 || e.status === 404) return { kind: 'model', log }
    // "Don't resubmit the same input": their rules or a fault in what was asked
    if (e.code === 'invalid_prompt') return { kind: 'refused', log }
    return { kind: e.status < 500 && e.status !== 429 && e.status !== 408 ? 'no' : 'later', log }
  },
}

/* ------------------------------------------------------------------ Google */
/** aistudio.google.com/docs/pricing, the paid tier, standard, on 25 December 2026. Thinking counts as written. */
const GEMINI: Record<string, Price> = {
  'gemini-helium': { in: 1.5, again: 0.075, out: 7.5 },
  'gemini-4-carbon': { in: 4, again: 0.2, out: 20 },
  'gemini-4-neon': { in: 3, again: 0.15, out: 15 },
  'gemini-4-hydrogen': { in: 1.5, again: 0.075, out: 7.5 },
}
const GEMINI_DEAREST = GEMINI['gemini-4-carbon']
/** From then on what is kept in the cache costs a quarter more. The answer does not say how much was kept: all of it is counted so. */
const GEMINI_KEEPING_FROM = Date.parse('2027-01-12T00:00:00Z')
export interface GeminiParams { model: string; store: false; system_instruction: string; input: unknown[]; tools: unknown[]; generation_config: { thinking_level: 'medium'; max_output_tokens: number }; service_tier: 'standard' }
interface GeminiStep { type: string; id?: string; call_id?: string; name?: string; arguments?: unknown; content?: { type: string; text?: string }[] }
export interface GeminiResponse {
  model?: string
  status: string
  steps?: GeminiStep[]
  error?: { code?: string } | null
  usage?: { total_input_tokens?: number; total_cached_tokens?: number; total_output_tokens?: number; total_thought_tokens?: number; total_tool_use_tokens?: number } | null
}
export class GeminiError extends Error { constructor(readonly status: number, readonly code: string) { super(`Google: ${status} ${code}`) } }
export async function geminiFetch<T>(key: string, path: string, ms: number, body?: unknown): Promise<T> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-goog-api-key': key, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms), redirect: 'error' })
  if (r.ok) return (await r.json()) as T
  // its words may repeat what was asked: only the code is kept. The older addresses (models) say it in two other places
  const e = ((await r.json().catch(() => null)) as { error?: { code?: string | number; status?: string; details?: { reason?: string }[] } } | null)?.error
  throw new GeminiError(r.status, String(e?.details?.find((d) => typeof d?.reason === 'string')?.reason ?? (typeof e?.code === 'string' ? e.code : e?.status) ?? '').toLowerCase().slice(0, 80))
}
const realGemini = {
  probe: async (key: string, model: string): Promise<void> => { await geminiFetch(key, `models/${encodeURIComponent(model)}`, 15_000) },
  list: async (key: string): Promise<{ id: string; name: string }[]> => (await geminiFetch<{ models?: { name: string; displayName?: string }[] }>(key, 'models?pageSize=1000', 15_000)).models?.map((m) => ({ id: m.name.replace(/^models\//, ''), name: m.displayName ?? m.name })) ?? [],
  turn: (key: string, p: GeminiParams): Promise<GeminiResponse> => geminiFetch(key, 'interactions', TURN_MS, p),
}
let gemini = realGemini
/** Tests speak in its place. */
export const setGemini = (f?: Partial<typeof realGemini>) => { gemini = { ...realGemini, ...f } }
/** "Generation blocked codes" of its page on errors. */
const GEMINI_BLOCKED = /^(safety|recitation|language|prohibited_content|spii|blocklist|content_blocked|image_\w+)$/

const google: Company = {
  name: 'Google', models: Object.keys(GEMINI), key: /^(?!sk-)[\w.-]{30,300}$/, keyLooks: 'it is one long word, as Google AI Studio shows it',
  price: (m) => says(GEMINI[m]), list: (key) => gemini.list(key),
  probe: (key, model) => gemini.probe(key, model),
  atMost: (m, read, out) => rupees(read * GEMINI[m].in * KEEPING + out * GEMINI[m].out),
  async turn(key, a) {
    const r = await gemini.turn(key, {
      model: a.model, system_instruction: a.system, input: a.history, tools: a.tools.map((t) => ({ type: 'function', name: t.name, description: t.description, parameters: t.schema })),
      // nothing is kept there to be read again: the conversation is ours. Thinking counts into the length
      store: false, generation_config: { thinking_level: 'medium', max_output_tokens: a.most ?? 32_768 }, service_tier: 'standard',
    })
    if (['failed', 'cancelled', 'in_progress'].includes(r.status)) { const code = r.error?.code ?? r.status; throw new GeminiError(GEMINI_BLOCKED.test(code) ? 400 : 500, code) }
    const u = r.usage ?? {}, again = u.total_cached_tokens ?? 0, read = Math.max(0, (u.total_input_tokens ?? 0) + (u.total_tool_use_tokens ?? 0) - again), out = (u.total_output_tokens ?? 0) + (u.total_thought_tokens ?? 0)
    const steps = r.steps ?? [], model = r.model?.replace(/^models\//, '') ?? a.model, p = GEMINI[model] ?? (r.model ? GEMINI_DEAREST : GEMINI[a.model]), whole = ['completed', 'requires_action'].includes(r.status)
    return {
      model, said: steps.flatMap((s) => (s.type === 'model_output' ? (s.content ?? []).flatMap((c) => (c.type === 'text' && c.text ? [c.text] : [])) : [])).join('\n').trim(),
      stop: !whole ? 'cut' : steps.some((s) => s.type === 'function_call') ? 'tools' : 'end',
      entries: steps, tokens: { in: read, again, out },
      rupees: rupees(read * p.in * (Date.now() >= GEMINI_KEEPING_FROM ? KEEPING : 1) + again * p.again + out * p.out),
    }
  },
  begin: (text, p) => [{ type: 'user_input', content: [...(p ? [{ type: 'image', mime_type: p.mime, data: p.data }] : []), { type: 'text', text }] }],
  waiting(history) {
    const steps = history as GeminiStep[], done = new Set(steps.flatMap((s) => (s.type === 'function_result' ? [s.call_id] : [])))
    return steps.flatMap((s) => (s.type === 'function_call' && !done.has(s.id) ? [{ id: s.id!, name: s.name!, input: s.arguments }] : []))
  },
  results: (done) => done.map((d) => ({ type: 'function_result', call_id: d.id, name: d.name, ...(d.bad ? { is_error: true } : {}), result: d.parts.map((p) => ('text' in p ? { type: 'text', text: p.text } : { type: 'image', mime_type: p.mime, data: p.image })) })),
  trouble(e) {
    if (!(e instanceof GeminiError)) return null
    const log = `${e.status} ${e.code}`
    if (e.status === 401 || e.code === 'api_key_invalid') return { kind: 'key', log }
    if (e.status === 402 || e.code === 'failed_precondition') return { kind: 'credit', log }
    if (GEMINI_BLOCKED.test(e.code)) return { kind: 'refused', log }
    if (e.status === 403) return { kind: 'key', log }
    if (e.status === 404) return { kind: 'model', log }
    return { kind: e.status < 500 && ![408, 409, 429].includes(e.status) ? 'no' : 'later', log }
  },
}

/** Whose models can be a museum's own agent. */
export type AgentService = AgentCompany | 'google'
export const COMPANIES: Record<AgentService, Company> = { anthropic, openai, google }
export const isCompany = (v: unknown): v is AgentService => typeof v === 'string' && Object.hasOwn(COMPANIES, v)
