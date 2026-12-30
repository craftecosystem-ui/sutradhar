/** Reading a record at a path of the manifest ("placement.at", "i18n.{lang}.title") and saying a value in words. */
import type { Field } from '../../shared/manifest'
import { STORY_GONE } from '../../shared/types'

export const inLanguage = (p: string, lang: string) => p.replaceAll('{lang}', lang)

export function at(record: unknown, p: string): unknown {
  let v: unknown = record
  for (const k of p.split('.')) {
    if (v === null || typeof v !== 'object' || !Object.hasOwn(v, k)) return undefined
    v = (v as Record<string, unknown>)[k]
  }
  return v
}
/** A copy with the value at the path; undefined takes the key away. */
export function withAt<T>(record: T, p: string, value: unknown): T {
  const [k, ...rest] = p.split('.')
  if (k === '__proto__' || k === 'constructor' || k === 'prototype') return record
  const from = (record !== null && typeof record === 'object' ? record : {}) as Record<string, unknown>
  const out: Record<string, unknown> = Array.isArray(from) ? ([...from] as unknown as Record<string, unknown>) : { ...from }
  const next = rest.length ? withAt(Object.hasOwn(from, k) ? from[k] : undefined, rest.join('.'), value) : value
  if (next === undefined) delete out[k]
  else out[k] = next
  return out as T
}
export const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

export function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false
  const x = Object.keys(a)
  return x.length === Object.keys(b).length && x.every((k) => Object.hasOwn(b, k) && same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}

/** 1.25 → "1.25", 1.2000000000000002 → "1.2". */
export const num = (n: number) => String(Math.round(n * 1e4) / 1e4)

export function say(v: unknown, f?: Pick<Field, 'options' | 'unit' | 'control'>): string {
  if (isEmpty(v)) return 'Empty'
  const o = f?.options?.find((x) => x.value === v)
  if (o) return o.label
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (typeof v === 'number') return num(v) + (f?.unit ? ' ' + f.unit : '')
  if (typeof v === 'string') return v
  if (Array.isArray(v) && v.every((x) => typeof x === 'number')) return v.map(num).join(', ')
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return v.join(', ')
  if (Array.isArray(v)) return v.length === 1 ? '1 entry' : v.length + ' entries'
  if (f?.control === 'pairs') { const n = Object.keys(v as object).length; return n === 1 ? '1 entry' : n + ' entries' }
  return JSON.stringify(v)
}

/** The note in place of a maker's words that were taken back. */
export const isGone = (v: unknown): v is string => typeof v === 'string' && v.trimStart().startsWith(STORY_GONE)

/** Is there such a note anywhere in it? */
export const hasGone = (v: unknown): boolean => (v && typeof v === 'object' ? Object.values(v).some(hasGone) : isGone(v))

/** Is this field asked for, with what the record holds now? */
export const applies = (f: Pick<Field, 'when'>, record: unknown) => !f.when || (f.when.in as unknown[]).includes(at(record, f.when.path))

/** What a number field takes: null while it is not a number the museum accepts, with the reason. */
export function readNumber(text: string, f: Pick<Field, 'min' | 'max' | 'label'>): { value: number | undefined; wrong?: string } {
  const t = text.trim().replace(',', '.')
  if (!t) return { value: undefined }
  const n = Number(t)
  if (!Number.isFinite(n)) return { value: undefined, wrong: 'Write a number.' }
  if (f.min !== undefined && n < f.min) return { value: undefined, wrong: `At least ${num(f.min)}.` }
  if (f.max !== undefined && n > f.max) return { value: undefined, wrong: `At most ${num(f.max)}.` }
  return { value: n }
}
/** Several numbers side by side, of which the text of one (`i`) is typed. The others stay to the last place, though a field shows only four. Null while one is no number. */
export function typedAmong(now: readonly number[] | null, texts: readonly string[], i: number): number[] | null {
  const all = texts.map((x, k) => (k !== i && now?.[k] !== undefined && x === num(now[k]) ? now[k] : readNumber(x, { label: '' }).value))
  return all.every((x) => x !== undefined) ? (all as number[]) : null
}
/** Any value as the text of a field. */
export const asText = (v: unknown) => (typeof v === 'string' ? v : v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v))
