/**
 * The companies that speak a text, and what each asks for it. Read on 25 December 2026:
 *   ElevenLabs  https://elevenlabs.io/docs/api-reference/text-to-speech/convert and …/text-to-dialogue/convert, …/docs/overview/models, https://elevenlabs.io/pricing/api
 *               on 29 December 2026 …/speech-to-text/convert and …/text-to-sound-effects/convert, and their prices on the same page
 *   Sarvam      https://docs.sarvam.ai/api-reference/text-to-speech/convert, https://docs.sarvam.ai/api/getting-started/pricing
 */
import 'server-only'
import type { Service, Voice } from '@/shared/types'
import { config } from '../config'
import type { Trouble } from './companies'

export type SpeechService = Extract<Service, 'elevenlabs' | 'sarvam'>
export interface Say { model: string; voice: string; lang: string; text: string }
export interface Speaker {
  name: string
  models: string[]
  /** What the model speaks, in the museums' own codes, to the company's code. */
  langs(model: string): Record<string, string>
  /** The longest text at once. */
  most(model: string): number
  /** Rupees for so many letters, and the same in the company's words. */
  rupees(model: string, letters: number): number
  price(model: string): string
  probe(key: string): Promise<void>
  list(key: string): Promise<{ id: string; name: string }[]>
  voices(key: string, q: { search?: string; id?: string }): Promise<Omit<Voice, 'service'>[]>
  /** MP3, in one piece or several. */
  say(key: string, s: Say): Promise<Buffer[]>
}

export class SpeechError extends Error { constructor(readonly company: string, readonly status: number, readonly code: string, readonly id: string) { super(`${company}: ${status} ${code}`) } }
let send: typeof fetch = (...a) => fetch(...a)
/** Tests answer in the companies' place. */
export const setSpeech = (f?: typeof fetch) => { send = f ?? ((...a) => fetch(...a)) }
const SAY_MS = 120_000

async function call(company: string, url: string, headers: Record<string, string>, ms: number, body?: unknown): Promise<Response> {
  const r = await send(url, { method: body ? 'POST' : 'GET', headers: { ...headers, ...(body && !(body instanceof FormData) ? { 'content-type': 'application/json' } : {}) }, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms), redirect: 'error' })
  if (r.ok) return r
  // its words may repeat what was sent: only the code is kept
  const e = (await r.json().catch(() => null)) as { detail?: { code?: string; status?: string; request_id?: string }; error?: { code?: string; request_id?: string } } | null
  throw new SpeechError(company, r.status, String(e?.detail?.code ?? e?.detail?.status ?? e?.error?.code ?? '').slice(0, 80), String(e?.detail?.request_id ?? e?.error?.request_id ?? '').slice(0, 80))
}
/** What else Sarvam does with a text (translate.ts). */
export const sarvamCall = async (key: string, path: string, body: object): Promise<unknown> => (await call('Sarvam', `${SARVAM}/${path}`, { 'api-subscription-key': key }, 60_000, body)).json()
/** `answered` false: nobody said no, so it may have been done, and paid. */
export function speechTrouble(e: unknown): { kind: Trouble; log: string; answered: boolean } | null {
  if (!(e instanceof SpeechError)) return e instanceof TypeError || (e instanceof Error && ['TimeoutError', 'AbortError'].includes(e.name)) ? { kind: 'later', log: e.name, answered: false } : null
  const log = `${e.message} ${e.id}`, kind: Trouble = e.status === 402 || /quota_exceeded|insufficient_quota|insufficient_credits/.test(e.code) ? 'credit' : e.status === 401 || e.status === 403 ? 'key' : e.status === 429 || e.status === 408 || e.status >= 500 ? 'later' : 'no'
  return { kind, log, answered: true }
}

/* ------------------------------------------------------------------ ElevenLabs */
const same = (...l: string[]) => Object.fromEntries(l.map((x) => [x, x]))
const ELEVEN = 'https://api.elevenlabs.io'
/** Dollars for 1,000 letters, without tax. v4 speaks more than ninety languages; these are those of our museums. */
const ELEVENS: Record<string, { dollars: number; most: number; langs: Record<string, string> }> = {
  // "for reliable generation, keep the total character count … at or below 2,000"
  eleven_v4: { dollars: 0.08, most: 2000, langs: same('en', 'as', 'bn', 'doi', 'gu', 'hi', 'kn', 'ks', 'kok', 'ml', 'mr', 'ne', 'or', 'pa', 'sd', 'ta', 'te', 'ur') },
  eleven_multilingual_v2: { dollars: 0.08, most: 5000, langs: same('en', 'hi', 'ta') },
}
interface ElevenVoice { voice_id: string; name?: string; category?: string; labels?: Record<string, string>; description?: string | null; preview_url?: string | null; verified_languages?: { language: string }[] | null }
const eleven: Speaker = {
  name: 'ElevenLabs', models: Object.keys(ELEVENS), langs: (m) => ELEVENS[m].langs, most: (m) => ELEVENS[m].most,
  rupees: (m, n) => (n / 1000) * ELEVENS[m].dollars * config.rupeesPerDollar,
  price: (m) => `$${ELEVENS[m].dollars} for 1,000 letters, without tax`,
  probe: async (key) => { await call('ElevenLabs', `${ELEVEN}/v2/voices?page_size=1&include_total_count=false`, { 'xi-api-key': key }, 15_000) },
  list: async (key) => ((await (await call('ElevenLabs', `${ELEVEN}/v1/models`, { 'xi-api-key': key }, 15_000)).json()) as { model_id: string; name?: string; can_do_text_to_speech?: boolean }[]).filter((m) => m.can_do_text_to_speech !== false).map((m) => ({ id: m.model_id, name: m.name ?? m.model_id })),
  async voices(key, q) {
    const p = new URLSearchParams({ page_size: '100', include_total_count: 'false', ...(q.search ? { search: q.search } : {}), ...(q.id ? { voice_ids: q.id } : {}) })
    const r = (await (await call('ElevenLabs', `${ELEVEN}/v2/voices?${p}`, { 'xi-api-key': key }, 20_000)).json()) as { voices: ElevenVoice[] }
    return r.voices.map((v) => ({
      id: v.voice_id, name: v.name ?? v.voice_id, models: eleven.models, langs: [...new Set((v.verified_languages ?? []).map((l) => l.language))],
      about: [v.category === 'cloned' || v.category === 'professional' ? 'The copy of somebody’s own voice' : '', ...Object.values(v.labels ?? {}), v.description ?? ''].filter(Boolean).join(', ').slice(0, 300), sample: v.preview_url?.startsWith('https://') ? v.preview_url : null,
    }))
  },
  async say(key, s) {
    const code = ELEVENS[s.model].langs[s.lang], h = { 'xi-api-key': key }, format = 'output_format=mp3_44100_128'
    // v4 is asked at another address, and takes what stands in square brackets for a direction to the speaker
    const r = s.model === 'eleven_v4'
      ? await call('ElevenLabs', `${ELEVEN}/v1/text-to-dialogue?${format}`, h, SAY_MS, { model_id: s.model, language_code: code, inputs: [{ text: s.text.replaceAll('[', '(').replaceAll(']', ')'), voice_id: s.voice }] })
      : await call('ElevenLabs', `${ELEVEN}/v1/text-to-speech/${encodeURIComponent(s.voice)}?${format}`, h, SAY_MS, { model_id: s.model, text: s.text })
    return [Buffer.from(await r.arrayBuffer())]
  },
}

/** Writing down speech: dollars for an hour of sound, without tax. Without a language it finds it out by itself. */
export const SCRIBE = { models: ['scribe_v2'], price: '$0.2 for an hour of sound, without tax', rupees: (seconds: number) => (seconds / 3600) * 0.2 * config.rupeesPerDollar }
const HEARS = new Set(['en', 'as', 'bn', 'gu', 'hi', 'kn', 'ml', 'mr', 'ne', 'or', 'pa', 'sd', 'ta', 'te', 'ur'])
export async function scribe(key: string, model: string, s: { bytes: Buffer; mime: string; lang: string }): Promise<{ text: string; seconds: number }> {
  const f = new FormData()
  f.set('model_id', model); f.set('tag_audio_events', 'false'); f.set('file', new Blob([new Uint8Array(s.bytes)], { type: s.mime }), 'recording')
  if (HEARS.has(s.lang)) f.set('language_code', s.lang)
  const r = (await (await call('ElevenLabs', `${ELEVEN}/v1/speech-to-text`, { 'xi-api-key': key }, SAY_MS, f)).json()) as { text?: unknown; audio_duration_secs?: unknown }
  return { text: typeof r.text === 'string' ? r.text.trim() : '', seconds: Number(r.audio_duration_secs) || 0 }
}
/** Sound effects: dollars for a minute, without tax, and the longest at once. */
export const EFFECT = { models: ['eleven_text_to_sound_v2'], price: '$0.12 for a minute of sound, without tax', most: 30, rupees: (seconds: number) => (seconds / 60) * 0.12 * config.rupeesPerDollar }
export const effect = async (key: string, model: string, s: { text: string; seconds: number; loop: boolean }): Promise<Buffer> =>
  Buffer.from(await (await call('ElevenLabs', `${ELEVEN}/v1/sound-generation?output_format=mp3_44100_128`, { 'xi-api-key': key }, SAY_MS, { text: s.text, duration_seconds: s.seconds, loop: s.loop, model_id: model })).arrayBuffer())

/* ------------------------------------------------------------------ Sarvam */
const SARVAM = 'https://api.sarvam.ai', INDIAN = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN', gu: 'gu-IN', kn: 'kn-IN', ml: 'ml-IN', mr: 'mr-IN', or: 'od-IN', pa: 'pa-IN', ta: 'ta-IN', te: 'te-IN' }
/** Rupees for 1,000 letters, without GST. */
const BULBUL: Record<string, number> = { 'bulbul:v4-flash': 2, 'bulbul:v3': 3 }
/** It has no address that lists them: from the page above. The name says the language and the manner. */
const V4 = 'chaitra_kn_narration debasish_or_narration gokul_ta_narration hamsa_kn_narration harpreet_pa_narration kavitha_te_narration lavanya_te_narration meenakshi_ta_narration mounika_te_narration mrunal_mr_narration neha_mr_narration prajwal_kn_narration raviteja_te_narration ritu_mr_narration roopa_hi_narration sarang_en_narration shilpa_hi_narration shubh_en_narration shubh_en_narration_gentle simran_en_narration simran_hi_narration soham_mr_narration suchitra_kn_narration tanya_hi_narration tarun_te_narration venkat_te_narration vijay_ta_narration anand_hi_documentary girish_en_documentary mahesh_hi_documentary prasanta_or_documentary ratan_hi_documentary senthil_ta_documentary aditi_en_stories barsha_or_stories chandrika_en_stories chiranjeevi_te_stories harika_te_stories_dramatic ishita_en_stories mukul_mr_stories rupali_mr_stories shubh_hi_stories_dramatic shubh_hi_stories_mixed soumya_or_stories shubh_en_audiobook aarti_hi_customer aayan_hi_conversational aditya_hi_conversational aditya_hi_sales advait_hi_character amelia_en_conversational amit_hi_conversational anagha_ml_companion anand_hi_news anand_pa_conversation anand_pa_customer aparna_en_companion aparna_en_edtech aparna_hi_customer aparna_hi_kyc aravind_ta_ads aravind_ta_suspense arnab_bn_conversation arun_ta_customer aryaman_hi_ads ashis_or_customer ashok_hi_character ashok_hi_news ashutosh_hi_conversational ashwin_en_sports ashwin_en_sports_energetic bhavik_gu_conversation bimal_bn_suspense bindu_te_customer chaitra_hi_customer chaitra_kn_conversation charan_te_companion chetan_kn_conversation chhavi_hi_kids chirag_hi_social darshan_kn_customer dev_en_conversational dev_en_recovery deven_en_conversation girish_en_devotional girish_hi_devotional ilango_ta_customer ipsita_or_customer ishita_en_customer ishita_en_medical ishita_en_numbers ishita_en_social ishita_enhi_companion ishita_enhi_customer ishita_enhi_customer_expressive ishita_hi_ads ishita_hi_ads_informal ishita_hi_banking ishita_hi_devotional ishita_hi_edtech ishita_hi_numbers ishita_hi_social ishita_mr_conversational jaspal_pa_banking jyotirmayee_or_edtech kabir_hi_conversational kalpit_en_edtech kavitha_te_conversation kavya_hi_conversational kunal_hi_kids manan_hi_conversational manas_or_customer mani_hi_conversational mani_hi_devotional manjunath_kn_ivr midhun_ml_companion mohit_hi_conversational mukul_hi_ads mukul_hi_suspense nachiket_en_ads nachiket_hi_devotional neha_en_customer neha_en_latenight nila_ta_customer nilesh_mr_conversation nimisha_ml_companion niranjan_or_companion nupur_en_kids ojas_en_social payal_en_edtech pooja_gu_conversational pooja_gu_customer pooja_te_conversation priya_hi_recovery rahul_hi_conversational rashmita_or_companion ratan_hi_customer_expressive ratan_hi_devotional ratan_hi_latenight ratan_hi_latenight_warm ratan_hi_recovery ratan_hi_social ratan_hi_sports rehan_hi_social ritu_en_edtech ritu_en_latenight ritu_en_medical ritu_en_reels ritu_hi_ads_formal ritu_hi_ads_informal ritu_hi_banking ritu_hi_conversation ritu_hi_customer ritu_hi_customer_utility ritu_hi_customer_warm ritu_hi_edtech ritu_hi_edtech_bot ritu_hi_insurance ritu_hi_kids ritu_hi_medical ritu_hi_reels ritu_hi_sales ritu_hi_social ritu_hi_social_lively ritu_mr_insurance rohan_en_recovery roopa_bn_conversational roopa_en_conversational roopa_hi_companion roopa_hi_conversational roopa_hi_market roopa_hi_recovery rustom_en_suspense sahana_kn_customer sanchita_en_companion sanchita_en_insurance sanchita_en_market sanchita_en_recovery sanchita_en_social sanchita_enhi_companion sanchita_hi_ads_formal sanchita_hi_ads_informal sanchita_hi_assistant sanchita_hi_banking sanchita_hi_edtech sanchita_hi_feedback sanchita_hi_interview sanchita_hi_kyc sanchita_hi_market sanchita_hi_romantic sanchita_hi_social sarika_hi_conversation shabana_en_edtech shalini_en_companion shalini_en_customer shalini_enhi_companion shalini_enhi_customer shalini_hi_companion shalini_hi_social shreya_hi_conversational shreya_hi_news shruti_hi_edtech shubh_en_ads shubh_en_numbers shubh_en_recovery shubh_en_sports shubh_enhi_ads shubh_enhi_banking shubh_enhi_companion shubh_hi_ads shubh_hi_customer shubh_hi_devotional shubh_hi_ecomm shubh_hi_recovery simran_en_ads simran_en_automobile simran_en_conversation simran_en_customer simran_en_edtech simran_en_edtech_bot simran_en_recovery simran_en_sales simran_en_therapist simran_enhi_banking_expressive simran_enhi_companion simran_enhi_customer simran_hi_assistant simran_hi_automobile simran_hi_conversation simran_hi_latenight simran_hi_news simran_hi_news_breaking simran_hi_recovery simran_hi_sales simran_hi_social_energetic simran_hi_social_excited snigdha_or_customer sophia_en_conversational spoorthi_kn_customer sravani_te_companion sreejith_ml_customer srinath_te_customer subhashree_or_customer suchitra_hi_ecomm suhani_hi_social suman_hi_companion sumit_hi_conversational sunny_en_social sunny_enhi_customer sunny_hi_ads sunny_hi_reels tarun_hi_conversational tarun_hi_sales thenmozhi_ta_customer vaibhav_hi_social vandana_hi_ecomm varun_en_ads varun_en_suspense vipul_hi_social yashas_kn_sales zarina_en_conversation'
const V3 = 'aditya ritu priya neha rahul pooja rohan simran kavya amit dev ishita shreya ratan varun manan sumit roopa kabir aayan shubh ashutosh advait anand tanya tarun sunny mani gokul vijay shruti suhani mohit kavitha rehan soham rupali'
const big = (s: string) => s[0].toUpperCase() + s.slice(1)
const BULBULS: Omit<Voice, 'service'>[] = [
  ...V4.split(' ').map((id) => { const [name, lang, ...how] = id.split('_'); return { id, name: big(name), models: ['bulbul:v4-flash'], langs: lang === 'enhi' ? ['en', 'hi'] : [lang], about: how.join(', '), sample: null } }),
  ...V3.split(' ').map((id) => ({ id, name: big(id), models: ['bulbul:v3'], langs: Object.keys(INDIAN), about: '', sample: null })),
]
const sarvam: Speaker = {
  name: 'Sarvam', models: Object.keys(BULBUL), langs: () => INDIAN, most: () => 2500,
  rupees: (m, n) => (n / 1000) * BULBUL[m],
  price: (m) => `₹${BULBUL[m]} for 1,000 letters, without GST`,
  // the lists of words of this account: it costs nothing, and needs the key
  probe: async (key) => { await call('Sarvam', `${SARVAM}/text-to-speech/pronunciation-dictionary`, { 'api-subscription-key': key }, 15_000) },
  list: async () => Object.keys(BULBUL).map((id) => ({ id, name: id })),
  voices: async (_key, q) => BULBULS.filter((v) => (!q.id || v.id === q.id) && (!q.search || `${v.id} ${v.name}`.toLowerCase().includes(q.search.toLowerCase()))),
  async say(key, s) {
    const r = (await (await call('Sarvam', `${SARVAM}/text-to-speech`, { 'api-subscription-key': key }, SAY_MS, { model: s.model, speaker: s.voice, language_code: INDIAN[s.lang as keyof typeof INDIAN], text: s.text, output_audio_codec: 'mp3', speech_sample_rate: 44100, enable_preprocessing: true })).json()) as { audios?: string[] }
    return (r.audios ?? []).map((x) => Buffer.from(x, 'base64'))
  },
}
export const SPEAKERS: Record<SpeechService, Speaker> = { elevenlabs: eleven, sarvam }
export const speaks = (s: unknown): s is SpeechService => typeof s === 'string' && Object.hasOwn(SPEAKERS, s)
