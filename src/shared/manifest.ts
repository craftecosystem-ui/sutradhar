/**
 * What a museum is, as the CMS knows it: the schema of `museums/<id>/manifest.json` and of `sd_museums.manifest`, and the
 * interface of `museums/<id>/gate.mjs`. No imports but zod, so the browser, the server and scripts read the same file.
 *
 * The rule behind it: nothing invented. A field, a setting or a stand is here because the museum has it, and what the
 * museum reads carries the file and line that read it. What is not here does not exist, and a screen says so.
 *
 * Measures are metres, degrees and seconds. On the plan +x is east, +z is south, +y is up; a yaw of 0 looks north, 90 east.
 *
 * PATHS (`Field.path`, `Setting.path`, the `field` of a refusal or a problem)
 *   title                 a key
 *   placement.at          a key inside a key
 *   stops[].view.x        in every entry of a list; a refusal names the entry: stops[2].view.x
 *   position              a list of three numbers is one field, not three (control "point")
 *   i18n.{lang}.title     once for each language (only in `translations.path`)
 *   metadata.*            any key the curator writes
 */
import { z } from 'zod'

/** Letters, digits, "-", "_" and ".": what every museum accepts as an id. */
const Id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/)
const Text = z.string().min(1)
const Json: z.ZodType<unknown> = z.unknown()

/** Where the museum's code reads or refuses something. `file` is relative to the repository, at `source.commit`. */
export const Evidence = z.strictObject({
  file: Text,
  line: z.number().int().positive(),
  /** The line itself, trimmed, so that a reader need not open the repository. */
  text: z.string().optional(),
})
export type Evidence = z.infer<typeof Evidence>

export const GROUPS = ['Label', 'Place', 'Light', 'Model', 'Rules', 'Media', 'Words'] as const
export type Group = (typeof GROUPS)[number]

export const CONTROLS = [
  'text', // one line
  'longtext',
  'number',
  'slider', // a number with both ends known
  'switch',
  'choice', // one of `options`
  'date',
  'colour', // #rrggbb
  'file', // an address in the museum's files; `accept` says of what kind
  'item', // the id of another record; `to` says of which type
  'stand', // the id of one of `stands`
  'room', // the id of one of `rooms`
  'point', // [x, y, z]
  'spot', // [x, y] of a picture, 0 to 1 from the left and from the top
  'lines', // a list of short texts
  'pairs', // free names with a text each
  'list', // a list of groups; its fields have paths beginning with this one and "[]"
  'json', // shown as it is stored
] as const
export type Control = (typeof CONTROLS)[number]

export const Option = z.strictObject({ value: z.union([z.string(), z.number(), z.boolean()]), label: Text, help: z.string().optional() })
export type Option = z.infer<typeof Option>

/** Where a value comes from while the record itself has none. */
export const Inherited = z.strictObject({
  from: z.enum(['museum', 'exhibition', 'room', 'stand', 'model', 'kind', 'field']),
  /** The value, when it is the same everywhere. Absent when it depends on the room, stand or model: say `says`. */
  value: Json.optional(),
  /** For the screen, e.g. "the way the stand faces". */
  says: z.string().optional(),
  /** With `from: 'field'`: the field of the same record that is used instead. */
  path: z.string().optional(),
  readBy: z.array(Evidence).optional(),
})
export type Inherited = z.infer<typeof Inherited>

const fieldShape = {
  path: Text,
  label: Text,
  control: z.enum(CONTROLS),
  group: z.enum(GROUPS),
  help: z.string().optional(),
  /** The museum refuses or will not publish the record without it. */
  required: z.boolean().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional(),
  unit: z.string().optional(),
  /** Longest text the museum takes. */
  maxLength: z.number().int().positive().optional(),
  options: z.array(Option).optional(),
  accept: z.enum(['image', 'model', 'video', 'audio']).optional(),
  /** Control "item": the type of the record it names. */
  to: Id.optional(),
  /** Translations are kept beside the English text, at `path` with {lang} replaced. Absent: the museum keeps none in its records. */
  translations: z.strictObject({ path: Text, languages: z.array(Id).min(1) }).optional(),
  /** Never shown to visitors. */
  staffOnly: z.boolean().optional(),
  /** Set by the museum's server or a tool; shown, not typed. */
  readOnly: z.boolean().optional(),
  /** Used when the record has no value of its own. */
  inherited: Inherited.optional(),
  /** Only when another field of the same record has one of these values (the settings of an object depend on its kind). */
  when: z.strictObject({ path: Text, in: z.array(z.union([z.string(), z.number(), z.boolean()])).min(1) }).optional(),
  readBy: z.array(Evidence).optional(),
}
export const Field = z.strictObject(fieldShape)
export type Field = z.infer<typeof Field>

/**
 * Where records of a type lie in the shared tables. Every query also names the museum (`site`), and for `content_items`
 * and `exhibitions` the exhibition. A record of a type with `many: false` has the type's id as its `id`; it is stored
 * only in `content_items`, never in a column of `exhibitions`.
 */
export const Store = z.union([
  /** One row a record, the record in `json`. `kind`: only rows whose json.kind is this. `id`: one fixed row, not many. */
  z.strictObject({ table: z.literal('content_items'), collection: Id, kind: z.string().optional(), id: Id.optional() }),
  /** One JSON column of the exhibition's row. `wrap`: the column holds the bare list, the record is { [wrap]: list }; an empty column means the museum's own. */
  z.strictObject({ table: z.literal('exhibitions'), column: z.enum(['exhibition_text', 'welcome', 'tour']), wrap: z.string().optional() }),
  /** The exhibition's own row: record key → column; `theme` is JSON. */
  z.strictObject({ table: z.literal('exhibitions'), column: z.literal('*'), columns: z.record(z.string(), z.string()) }),
  /** One column a field: record key → column. Of the museum, not of an exhibition. */
  z.strictObject({ table: z.literal('artisans'), columns: z.record(z.string(), z.string()) }),
  /** `draft` and `live` hold the record as JSON; `archived` and `sort` are columns. Of the museum. */
  z.strictObject({ table: z.literal('market_listings') }),
  /** Museums without a repository, and settings with no place in the shared tables. */
  z.strictObject({ table: z.literal('sd_values'), key: Text }),
])
export type Store = z.infer<typeof Store>

export const ContentType = z.strictObject({
  id: Id,
  /** "Sculpture" */
  name: Text,
  /** "Sculptures" */
  plural: Text,
  store: Store,
  /** One record (the film, the welcome) or many. */
  many: z.boolean(),
  of: z.enum(['exhibition', 'museum']),
  /**
   * What writing the row means for visitors.
   *   at-once   they see it as soon as it is written
   *   release   they see it when the museum's next numbered release is made (`publishing`)
   *   own       the row has a draft and a live copy; writing `live` shows it
   */
  shows: z.enum(['at-once', 'release', 'own']),
  /** Shown on Settings, not as a kind of work on Content. */
  settingsOnly: z.boolean().optional(),
  titlePath: z.string().optional(),
  picturePath: z.string().optional(),
  /** The field that says in which room a record is. A stand's room is its own. */
  roomPath: z.string().optional(),
  standPath: z.string().optional(),
  fields: z.array(Field),
  /** What a new record begins with. The gate takes it once its id and what is `required` are filled in. */
  blank: z.record(z.string(), Json).optional(),
  /** Keys the museum stores but nobody edits, so an export and an import keep them. */
  kept: z.array(z.strictObject({ path: Text, why: Text })).optional(),
  /** How many the build itself brings. */
  bundled: z.number().int().nonnegative().optional(),
})
export type ContentType = z.infer<typeof ContentType>

const Point2 = z.tuple([z.number(), z.number()])
const Point3 = z.tuple([z.number(), z.number(), z.number()])
export const Level = z.strictObject({ id: Id, name: Text, /** height of its floor */ y: z.number() })
export type Level = z.infer<typeof Level>
export const Room = z.strictObject({
  id: Id,
  name: Text,
  line: z.string().optional(),
  level: Id,
  /** Height of its floor. */
  floor: z.number(),
  /**
   * One ring, or several when the room is of several pieces: [x, z], closed by itself. Fill rule "nonzero": pieces may lie
   * over one another, and a hole runs the other way round than the piece it is in.
   */
  outline: z.array(z.array(Point2).min(3)).min(1),
  /** Metres overhead; absent under the sky or where it is not one number. */
  height: z.number().positive().optional(),
  outdoors: z.boolean().optional(),
  /** Where "open this room" puts the visitor. */
  arrive: z.strictObject({ x: z.number(), z: z.number(), yaw: z.number() }).optional(),
  /** A small picture of it: a path under /sutradhar/ at Sutradhar's own address, or an https address. */
  picture: z.string().regex(/^(\/sutradhar\/|https:\/\/)/).optional(),
})
export type Room = z.infer<typeof Room>
export const Door = z.strictObject({
  between: z.tuple([Id, Id]),
  /** Middle of the opening. */
  at: Point2,
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  /** A stair, or a door that takes the visitor there at once. */
  kind: z.enum(['door', 'stair', 'jump']).optional(),
})
export type Door = z.infer<typeof Door>

export const Stand = z.strictObject({
  id: Id,
  name: z.string().optional(),
  room: Id,
  /** Its place: of a wall the middle, at the floor. */
  at: Point3,
  /** Which way a work on it faces. */
  yaw: z.number(),
  /** The museum's own word for it (plinth, floor, wall, altar …); `standKinds` says it in plain words. */
  kind: Id,
  /** Half its width where it is round or square. */
  radius: z.number().positive().optional(),
  /** Metres free from its foot to the stone or ceiling, less what the museum keeps clear. */
  tallest: z.number().positive().optional(),
  /** How many works have room on it together, where it is more than one: a glass case, an open table. */
  holds: z.number().int().min(2).optional(),
  /** A wall: works hang along it. `min`..`max` are the values of the field `along` (world x, world z or metres along the wall). */
  wall: z.strictObject({ axis: z.enum(['x', 'z', 'along']), min: z.number(), max: z.number(), from: Point2, to: Point2, height: z.number().positive() }).optional(),
  /** Types whose records can be put here. */
  fits: z.array(Id),
  /** The museum holds it for something of its own. */
  reserved: z.string().optional(),
})
export type Stand = z.infer<typeof Stand>

export const WalkStop = z.strictObject({
  id: Id,
  title: z.string(),
  text: z.string().optional(),
  room: Id.optional(),
  /** A film: seconds from the start. */
  t: z.number().nonnegative().optional(),
  /** Seconds spent here; absent: as long as it takes to read. */
  stays: z.number().positive().optional(),
  /** Where the eye is, and what it looks at (film) … */
  eye: Point3.optional(),
  looksAt: Point3.optional(),
  /** … or where the visitor stands and which way they face (walk). */
  stand: z.strictObject({ x: z.number(), z: z.number(), yaw: z.number(), pitch: z.number().optional() }).optional(),
  hour: z.string().optional(),
  /** A film: the weather from here on, and whether the picture jumps here instead of gliding. */
  sky: z.string().optional(),
  cut: z.boolean().optional(),
  /** A film of The Great Bell: the storey its gong stands at, and whether it is struck. */
  gong: z.string().optional(),
  strike: z.boolean().optional(),
  shows: z.strictObject({ type: Id, id: Id }).optional(),
})
export type WalkStop = z.infer<typeof WalkStop>
/** What a stop of a film may turn beside the eye; in the museum's own record it has the same names. */
export const TURNS = ['hour', 'sky', 'cut', 'gong', 'strike'] as const
export const Walk = z.strictObject({
  id: Id,
  name: Text,
  kind: z.enum(['walk', 'film']),
  /** The type that holds it. Absent: it is written in the museum's code, and can be looked at here but not changed. */
  type: Id.optional(),
  stops: z.array(WalkStop),
  readBy: z.array(Evidence).optional(),
})
export type Walk = z.infer<typeof Walk>

/**
 * A setting the museum reads from its stored content today: one field of one record, with the line that reads it.
 * A choice a visitor makes for themselves, and a number fixed in the museum's code, are not settings.
 */
export const Setting = z.strictObject({
  ...fieldShape,
  id: Id,
  /** The heading on Settings, e.g. "Light and hours". */
  heading: Text,
  /** The record: its type, and its id where the type holds many. */
  type: Id,
  item: Id.optional(),
  readBy: z.array(Evidence).min(1),
})
export type Setting = z.infer<typeof Setting>

export const Link = z.strictObject({
  /** "gallery", "room", or a type's id. */
  opens: Id,
  /** After the address: {exhibition} becomes "" for the default exhibition and "/<slug>" for another, {id} the record's or room's id, both encoded. */
  pattern: z.string(),
  readBy: z.array(Evidence).optional(),
})
export type Link = z.infer<typeof Link>

export const Language = z.strictObject({
  id: Id,
  name: Text,
  native: Text,
  dir: z.enum(['ltr', 'rtl']),
  /** Visitors can choose it. */
  shown: z.boolean(),
  /** No fluent reader has been through it, and the museum says so. */
  draft: z.boolean().optional(),
})
export type Language = z.infer<typeof Language>

export const STATES = ['draft', 'building', 'live', 'closed'] as const
export const Manifest = z.strictObject({
  /** The shape of this file. */
  schema: z.literal(1),
  /** The `site` of the shared tables. */
  id: Id,
  name: Text,
  /** Other names: how it is called in lists, the older name of the site. */
  names: z.strictObject({ short: z.string().optional(), full: z.string().optional() }).default({}),
  craft: z.string(),
  state: z.enum(STATES),
  /** https://…, with no slash at the end. */
  address: z.url().optional(),
  source: z
    .strictObject({
      repository: Text,
      /** The branch it was made from. */
      ref: Text,
      commit: z.string().regex(/^[0-9a-f]{40}$/),
      /** Of every file the manifest and the gate were made from. */
      digest: z.string().regex(/^[0-9a-f]{64}$/),
    })
    .optional(),
  publishing: z
    .strictObject({
      mode: z.enum(['at-once', 'release']),
      /** With "release": where numbered releases and the number on show are kept, and how many. */
      releases: z.strictObject({ collection: Id, live: z.strictObject({ collection: Id, id: Id }), kept: z.number().int().positive() }).optional(),
    })
    .optional(),
  languages: z.array(Language).default([]),
  exhibitions: z.array(z.strictObject({ id: Id, slug: Id, title: Text, subtitle: z.string(), isDefault: z.boolean() })).default([]),
  types: z.array(ContentType).default([]),
  levels: z.array(Level).default([]),
  rooms: z.array(Room).default([]),
  doors: z.array(Door).default([]),
  standKinds: z.array(z.strictObject({ id: Id, name: Text })).default([]),
  stands: z.array(Stand).default([]),
  walks: z.array(Walk).default([]),
  /** A drawing of the rooms, made from `rooms`, beside this file. `box` is what it shows, in metres: x0, z0, x1, z1. */
  plan: z.strictObject({ picture: Text, box: z.tuple([z.number(), z.number(), z.number(), z.number()]) }).optional(),
  /**
   * The museum's own pictures that have a small copy beside them: `<under><name><ending>` has `<under><name><small>`.
   * Uploaded files have none. Read it with `smallPictureOf`.
   */
  smallPictures: z.strictObject({ under: z.string().regex(/^\/([\w-]+\/)+$/), endings: z.array(z.string().regex(/^\.[a-z]+$/)).min(1), small: z.string().regex(/^(\.\w+)+$/) }).optional(),
  settings: z.array(Setting).default([]),
  links: z.array(Link).default([]),
  /** What the design or the museum's content has and this manifest cannot offer, with the reason. For the screen and for people. */
  leftOver: z.array(z.strictObject({ what: Text, why: Text })).default([]),
})
export type Manifest = z.infer<typeof Manifest>
/** As written by hand or by "New museum": lists may be left out. */
export type ManifestInput = z.input<typeof Manifest>

export const typeOf = (m: Manifest, id: string): ContentType | undefined => m.types.find((t) => t.id === id)

/** The path of the small copy of a picture, or the picture itself when the museum has none of it. */
export function smallPictureOf(m: Pick<Manifest, 'smallPictures'>, path: string): string {
  const s = m.smallPictures, end = s?.endings.find((e) => path.endsWith(e))
  if (!s || !end || !path.startsWith(s.under)) return path
  const name = path.slice(s.under.length, -end.length)
  return /^[\w-]+$/.test(name) ? s.under + name + s.small : path
}

/* ------------------------------------------------------------------ the gate */

/** One record. It always has `id`; for a type with `many: false` that is the type's own id. */
export type Item = Record<string, unknown> & { id: string }
/** Every record a visitor would get: type id → records (one for a type with `many: false`; left out: the museum's own). */
export type WholeContent = Record<string, readonly Item[]>
export interface Problem {
  /** `block`: the museum would not publish it. `warn`: it would, and somebody should look. */
  level: 'block' | 'warn'
  /** The record at fault (its id), or "route" (visitors could no longer get somewhere) or "collection". */
  on: string
  /** Its type, when it is a record. */
  type?: string
  field?: string
  message: string
}
/** Who writes, as far as a gate cares. Left out, nothing special is allowed. */
export interface Writer {
  /** An older version is being put back. */
  restoring?: boolean
  /** May do what the museum keeps for its admins (stone: lift a hold). */
  admin?: boolean
}
export interface Gate {
  /** The museum and the commit the gate was made from. */
  readonly about: { museum: string; commit: string }
  /** The types it knows. For any other `normalise` throws. */
  readonly types: readonly string[]
  /**
   * The record as the museum's own server would store it. `previous` is what is stored now (null: nothing).
   * Throws a refusal when the museum would answer 400 or 403: read it with `refusalOf`.
   */
  normalise(type: string, item: unknown, previous?: Item | null, writer?: Writer): Item
  /** What the museum's publishing and its studio's checklist say of the whole. Records must have been through `normalise`. */
  check(content: WholeContent, options?: CheckOptions): Problem[]
}
export interface CheckOptions {
  /**
   * Leave out what takes seconds and not milliseconds: whether visitors can still walk to every room (stone). For a screen
   * where somebody is typing or dragging. Before publishing the whole check is made.
   */
  quick?: boolean
}
export interface Refusal {
  field: string
  message: string
  /** Only an admin may do this: answer 403, not 400. */
  adminOnly?: boolean
}
/** A gate's refusal, or null when the error is something else (then rethrow it). */
export function refusalOf(e: unknown): Refusal | null {
  const r = (e as { refusal?: Refusal } | null)?.refusal
  return r && typeof r.message === 'string' ? r : null
}
