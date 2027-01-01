/**
 * Everything in a museum that somebody could want to change: the schema of `museums/<id>/control.json`, one line for each
 * thing. Made by scripts/museums/ledger.mjs from the museum's own code, never by hand; docs/CONTROL.md is the same as a
 * table, with the screen, route, tool and test, which are found when the table is made. Like manifest.ts it needs nothing but zod.
 *
 * A line says honestly how far the control goes: `reach` is what the museum really reads, `wants` what was asked for beyond
 * that, `since` whether a released version of the museum reads it at all.
 */
import { z } from 'zod'
import { Evidence, Field } from './manifest'

export const AREAS = ['works', 'rooms', 'sky', 'walking', 'quality', 'sound', 'walks', 'games', 'map', 'home', 'bazaar', 'visitors', 'languages', 'search', 'look'] as const
export type Area = (typeof AREAS)[number]
/** Narrower wins over wider; the order of a value's place and conditions is in reach.ts. */
export const REACHES = ['museum', 'exhibition', 'room', 'work', 'lang', 'hour', 'quality'] as const
export type Reach = (typeof REACHES)[number]

/** Lasting: it names the line in proposals and is the key of its value in `sd_values`. Never given to another thing. */
export const LineId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9_:-]+)+$/).max(120)
const Text = z.string().min(1)
const Json: z.ZodType<unknown> = z.unknown()

/**
 * Control, limits and choices, with the names and meanings of `Field`. `notBelow`: the line whose value this one may not be under
 * (running, walking). A "list" with `options`: which of these, and in what order; `whole`: without a value all of them hold.
 * `least`: 0 or at least this much; of a list, none or at least so many.
 */
export const Form = Field.pick({ control: true, min: true, max: true, step: true, unit: true, maxLength: true, options: true, accept: true, to: true, translations: true }).extend({ notBelow: LineId.optional(), whole: z.boolean().optional(), least: z.number().optional() })
export type Form = z.infer<typeof Form>

export const By = z.union([
  /** A field of a record of the museum, as the manifest has it. `id`: of a single record. */
  z.strictObject({ record: z.strictObject({ type: Text, path: Text, id: z.string().optional() }) }),
  /** One bare value in `sd_values`, with the line's id as key and a scope that says how far it goes. */
  z.strictObject({ value: z.literal(true) }),
  /** It cannot be set from here, and this is why. Written by a person, in scripts/museums/control. */
  z.strictObject({ none: Text }),
  /** It cannot be set from here, and nobody has said why: a gap. */
  z.strictObject({ open: z.literal(true) }),
])
export type By = z.infer<typeof By>

export const Line = z
  .strictObject({
    id: LineId,
    area: z.enum(AREAS),
    name: Text,
    help: z.string().optional(),
    /** What else a person might call it. */
    words: z.array(Text).optional(),
    code: z.array(Evidence).min(1),
    form: Form.nullable(),
    /** What holds while nobody has set anything; `{ says }` where that is not one value. */
    now: Json.optional(),
    nowAt: z.array(z.strictObject({ at: Text, value: Json })).optional(),
    reach: z.array(z.enum(REACHES)),
    wants: z.array(z.enum(REACHES)).optional(),
    /** What does the work where this line does not reach, or why nothing has to, or that it changes nothing for now. Written by a person, in scripts/museums/control. */
    instead: Text.optional(),
    /** A text or a recording in a language: one that is set without a language is the English one, and the museum shows it in no other. */
    english: z.literal(true).optional(),
    by: By,
    /** The commit from which a released version of the museum reads it. Null: none does yet, so it is shown and not offered. */
    since: z.string().regex(/^[0-9a-f]{7,40}$/).nullable(),
    /** Kept for people: no agent does it. */
    people: z.literal(true).optional(),
  })
  .superRefine((l, ctx) => {
    const can = 'record' in l.by || 'value' in l.by, say = (message: string) => ctx.addIssue({ code: 'custom', message: `${l.id}: ${message}` })
    if (can && !l.form) say('it can be set, so it needs a form')
    if (can && !l.reach.length) say('it can be set, so it needs a reach')
    if (!can && (l.reach.length || l.since)) say('it cannot be set, so it reaches nothing and is read since no version')
    if (l.wants?.some((w) => l.reach.includes(w))) say('what it reaches is not still wanted')
  })
export type Line = z.infer<typeof Line>

export const Control = z.strictObject({
  schema: z.literal(1),
  museum: Text,
  /** The commit of the museum that was read. */
  commit: z.string().regex(/^[0-9a-f]{40}$/),
  /** The ids that `hour:` and `quality:` may name. */
  hours: z.array(Text),
  qualities: z.array(Text),
  items: z.array(Line),
}).superRefine((c, ctx) => {
  const seen = new Set<string>()
  for (const { id } of c.items) { if (seen.has(id)) ctx.addIssue({ code: 'custom', message: `${id} is there twice` }); seen.add(id) }
  for (const l of c.items) if (l.form?.notBelow && !seen.has(l.form.notBelow)) ctx.addIssue({ code: 'custom', message: `${l.id}: there is no line ${l.form.notBelow}` })
})
export type Control = z.infer<typeof Control>

export const settable = (l: Line) => 'record' in l.by || 'value' in l.by
/** Can be changed today: a released version of the museum reads it. */
export const offered = (l: Line) => settable(l) && l.since !== null
export const isOpen = (l: Line) => 'open' in l.by
