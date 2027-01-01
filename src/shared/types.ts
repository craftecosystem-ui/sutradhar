/**
 * Every answer of the API, and every body it takes. The browser and the server read the same file; nothing here runs but RIGHTS.
 * The addresses are in docs/PLAN.md; `Api` at the end says which answer belongs to which address.
 *
 * Times are ISO strings in UTC. A list that can be long is a `Page`: give `next` back as `?cursor=` for the rest.
 */
import type { Area, Form, Reach } from './control'
import type { Item, Language, Manifest, ManifestInput, Problem, Room, Stand } from './manifest'

export type { Item, Manifest, Problem }
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }

/* ------------------------------------------------------------------ errors */

/** Any status from 400 up. */
export interface ApiError {
  /**
   * For the program: bad_request, sign_in, not_on_list (signed out: nobody has given this `address` access), not_allowed, person_only (an agent tried what only a person may do), not_found,
   * conflict (`theirs` and `yours` are filled), refused (the museum's own checks; `problems`), too_many, not_ready, no_money (the limit of the month or of the job), day_full (the day's limit of the museum's own agent), no_consent (the maker has not agreed to this), taken_back (words of a story that a maker took back), words_unread and shut (no owner has allowed the words of the maker's page), failed.
   */
  error: string
  /** For the person. */
  message: string
  /** not_on_list: the address that was used and is not on the list of people. No session is there, and none was made. */
  address?: string
  /** not_on_list: what the roster says of that address, if anything. */
  standing?: 'waiting' | 'refused' | 'suspended' | 'ended'
  /** A maker's link that has ended: what can still be taken back, the language of the link, and whose museum. */
  stories?: { id: string; at: string; seconds: number }[]
  lang?: string
  museum?: string
  /** too_many: seconds until the next try. */
  wait?: number
  /** not_on_list: with this word, which is used once and only for a quarter of an hour, that address can ask for access. */
  ask?: string
  /** The field at fault, e.g. "height" or "stops[2].view.x". */
  field?: string
  /** conflict: everything somebody else changed meanwhile. */
  conflicts?: Conflict[]
  /** refused: what the museum's own checks say. */
  problems?: Problem[]
}

/** Somebody saved in between. Show both; to go on, send the edit again with `base`. */
export interface Conflict {
  type: string
  id: string
  title: string
  exhibition: string | null
  /** '' : the whole record. */
  path: string
  /** What is there now (null: deleted, or never had a value). */
  theirs: Json
  /** What was to be saved. */
  yours: Json
  /** What the edit started from. */
  before: Json
  by: string | null
  at: string | null
  /** The record's stamp now. */
  base: string
  /** The other version is the same person's own, from another window. */
  mine?: true
  /** The change that waits, when it was already saved as a draft. */
  change?: number
}

export interface Page<T> {
  items: T[]
  /** Give back as `?cursor=`; null: that was all. */
  next: string | null
  /** How many there are in all, where it is cheap to say. */
  total?: number
}

/* ------------------------------------------------------------------ people */

export const RIGHTS = ['read', 'works', 'words', 'settings', 'types', 'figures', 'shop', 'publish', 'people'] as const
export type Right = (typeof RIGHTS)[number]
/** Seeded; more may be made. */
export type RoleId = 'owner' | 'curator' | 'editor' | 'translator' | 'viewer' | (string & {})

export interface Role {
  id: RoleId
  name: string
  rights: Right[]
  /** The owner's rights cannot be changed. */
  fixed: boolean
}

/** What somebody may do in one museum. */
export interface Access {
  /** The highest role that applies, for the screen. */
  role: RoleId | null
  /** Every right from every grant that applies. */
  rights: Right[]
  /** Where it comes from. "shared" is the museums' own access list: seen here, changed there. */
  from: ('settings' | 'grant' | 'domain' | 'shared')[]
}

export interface Prefs {
  /** Of the CMS: en, hi, bn, ta … */
  language: string
  largerText: boolean
  contrast: boolean
  still: boolean
  shortcuts: boolean
  emails: { waiting: boolean; agent: boolean; visitor: boolean; trouble: boolean; published: boolean; /** Somebody has named me in a remark. */ named: boolean }
  /** Saved views of the table, by museum and type. */
  views: SavedView[]
  /** The kind of content last used, by museum. PATCH changes only the museums it names. */
  kinds: Record<string, string>
  /** How a list was last sorted and narrowed, by the list's name, as in the address: "sort=name&state=live". PATCH changes only the lists it names; '' forgets one. */
  lists: Record<string, string>
}
export interface SavedView { id: string; name: string; museum: string; type: string; query: Record<string, string> }

export interface Person {
  id: string
  email: string
  name: string
}

/** GET /me (401 when nobody is signed in). */
export interface Me {
  person: Person
  prefs: Prefs
  /** Museum id → what this person may do there. Only museums they may read. */
  access: Record<string, Access>
  /** Rights in every museum, also those still to come. "New museum" needs `types` here. */
  everywhere: Right[]
  /** An agent is asking, for this person. */
  agent: { name: string; scopes: AgentScope[]; limits: ConnectionLimits } | null
  /** Requests for access that wait; only for who decides them. */
  asking?: number
}
export interface MePatch { name?: string; prefs?: Partial<Omit<Prefs, 'emails'>> & { emails?: Partial<Prefs['emails']> } }

/** GET /auth/options: open to all. */
export interface SignInOptions {
  /** The client id for Google's button; null: not set up here. */
  google: string | null
  /** The sign-in for work on this computer: POST /auth/dev { email }. Never in production. */
  dev: boolean
  /** The museums' own addresses that also open Sutradhar, from the configuration. When the page is at one of them it opens that museum. Rights never depend on it. */
  doors: { museum: string; origin: string }[]
  /** E-mails go out from this server. */
  mail: boolean
  /** Sutradhar's own address with /sutradhar; '' when it is not set here. */
  address: string
}
/** GET /me/sessions. `browser`: "Chrome on Windows", or ''. */
export interface Session { id: string; since: string; until: string; here: boolean; browser: string; way: 'google' | 'password' | 'link' | 'dev'; seen: string }
/** GET /me/ways. `second`: a code from an app after signing in; `since` when it is on, `left` recovery codes, `ready` when this server can keep a key. */
export interface Ways { password: boolean; google: boolean; second: { since: string | null; left: number; ready: boolean } }
/**
 * POST /me/second: the key for an authenticator app, as text and as the address a QR code holds. It counts after POST /me/second/confirm
 * { code }, which gives ten recovery codes, once. Then every way in answers 401 `second_step`, and POST /auth/code { code } goes on.
 */
export interface SecondStart { key: string; link: string }
/** POST /auth/link { token }: what a link to choose a password is for. 410 link_over when it was used or is too old. */
export interface LinkSeen { address: string; kind: 'invite' | 'reset'; until: string; name: string | null }

export interface PersonRow {
  /** An address, or "@example.org" for everybody there. */
  pattern: string
  name: string | null
  /** Has signed in at least once. */
  known: boolean
  lastSeen: string | null
  /** Museum id, or "*" for every museum → the role granted here. */
  grants: Record<string, RoleId>
  /** Role by the museums' own access list, everywhere. Changed in a museum's studio. */
  shared: RoleId | null
  /** Named in the settings of the server: an owner nobody can take away here. */
  fixed: boolean
  you: boolean
  /** ended: a guest whose time is over. All but `active` cannot come in, `waiting` unless their domain may. */
  state: 'active' | 'waiting' | 'refused' | 'suspended' | 'ended'
  /** Their own words when they asked. */
  why: string
  /** A word of the owners' among themselves. */
  note: string
  ends: string | null
  addedBy: string | null
  addedAt: string | null
  askedAt: string | null
  asks: number
  decidedBy: string | null
  decidedAt: string | null
  /** Comes in only through this domain. */
  through: string | null
  /** The last letter to them: waiting, sending, sent, refused (their address does not take letters), failed, late. */
  letter: { state: string; at: string } | null
  /** Comes in with a second step. Told only to who decides everywhere. */
  second?: boolean
}
/** GET /people. `everywhere`: requests, notes and suspending are shown to them. `most`: so many requests may wait. */
export interface People { people: PersonRow[]; roles: Role[]; museums: { id: string; name: string }[]; everywhere: boolean; most: number }
/** POST /people/add { entries: [{ pattern, museum, role, name?, note?, ends? }], dry?, invite? } */
export interface AddVerdict { pattern: string; verdict: 'new' | 'more' | 'same' | 'barred' | 'wrong'; says: string }
/** POST /people and PATCH /people: gives a role, or takes it away with null. DELETE /people?pattern=&museum= takes it away. */
export interface GrantBody { pattern: string; museum: string; role: RoleId | null }
/** PATCH /roles */
export interface RolePatch { id: RoleId; name?: string; rights?: Right[] }

/* ------------------------------------------------------------------ museums */

export type MuseumState = 'draft' | 'building' | 'live' | 'closed'
/** GET /museums?sort&down&state&craft&q. Without `sort`: the one that opened last first. `sort`: opened, name, changed, made, works or own, smallest and oldest first; `down=1` turns it round. */
export interface MuseumCard {
  id: string
  name: string
  craft: string
  state: MuseumState
  address: string | null
  picture: string | null
  /** The day it opened to visitors, "2026-12-29"; null: not yet, or not known. */
  opened: string | null
  /** When work on it began. */
  made: string | null
  /** The last change that was drafted or published here; null: none so far. */
  changedAt: string | null
  /** Its place in the owners' own order (`sort=own`); null: none was given. */
  place: number | null
  access: Access
  /** Has a manifest, so its content can be edited. */
  ready: boolean
  /** Why not, when it is not. */
  why: string | null
  /** The sentence to show when drafts can be written and nothing goes to visitors from here; every such request answers 409 `look_only`. null: open. */
  lookOnly: string | null
  /** Stories that makers took back and whose words are still on the site, or nobody has confirmed yet that they are gone. Urgent, for everyone who may publish: GET /museums/:m/stories/off. */
  takeOff: number
  counts: { records: number; drafts: number; proposals: number; points: number; tasks: number; /** From makers, waiting for somebody here. */ stories: number }
}
/** POST /museums (right `types` in every museum; never an agent). `start`: a museum whose kinds of record, rooms and places it takes. Works stay behind, and so do settings: they belong to that museum's program. */
export interface NewMuseum { id: string; name: string; craft?: string; address?: string; start?: 'empty' | (string & {}) }
export interface MuseumPatch { name?: string; craft?: string; state?: MuseumState; address?: string | null; picture?: string | null; /** A day, "2026-12-29". Left out, it is the day the museum first goes live. */ opened?: string | null; place?: number | null }
/** PATCH /museums/:m for a museum made here (right `types`): what it is made of. `was`: the manifest as it was loaded. For a museum with a repository: 501. */
export interface ManifestPatch { manifest: ManifestInput; was: Manifest }
/** GET /v1/museums/:id: open to all, for a museum that is live. What is null, the museum gives at its own address. */
export interface PublicMuseum { id: string; name: string; craft: string; address: string | null; picture: string | null; content: Record<string, Item[]> | null; rooms: Room[] | null; stands: Stand[] | null; languages: Language[] | null }
/** GET /museums/:m */
export interface Museum extends MuseumCard {
  exhibitions: { id: string; slug: string; title: string; status: 'draft' | 'published'; isDefault: boolean }[]
  /** `release`: visitors see numbered releases. `at-once`: a record is seen as soon as it is written. */
  publishing: 'at-once' | 'release'
  /** The number visitors see now; null: nothing published from here yet. */
  live: number | null
}

/* ------------------------------------------------------------------ records */

export type RecordState =
  /** As visitors see it. */
  | 'live'
  /** A change waits to be published. */
  | 'changed'
  /** Made here, not published yet. */
  | 'new'
  /** Will go when published. */
  | 'leaving'
  /** Stored, but visitors do not see it (hidden, held, or a draft of the museum's own studio). */
  | 'hidden'

/** A row of the table on Content. */
export interface RecordRow {
  /** In lists: when it was last changed and by whom, the drafts in it counted too. */
  changedAt?: string | null
  changedBy?: string | null
  type: string
  id: string
  exhibition: string | null
  title: string
  picture: string | null
  room: string | null
  stand: string | null
  /** Others of its kind have the same name: it is the third of ten, by their ids, whatever one looks for. */
  twin?: { at: number; of: number }
  state: RecordState
  /** Give back with an edit. */
  base: string
  /** It comes from the museum's build; nobody has changed it here. */
  built?: true
  /** The record with the drafts in it. */
  item: Item
  /** Proposals that wait on it. */
  proposals: number
  updatedAt: string | null
  updatedBy: string | null
}
/**
 * GET /museums/:m/records?type&q&room&state&exhibition&cursor&limit&sort&down&empty&by
 * `sort`: title, room, stand, state, changed, changedBy (the last change, drafts counted) or the path of a field; `down=1` turns it round; `by`: only what this address changed last. `empty`: the path of a field that has no
 * value of its own, also in a language ("i18n.ta.title").
 */
/** `people`: who changed the records asked for last, before `by` is looked at. */
export type Records = Page<RecordRow> & { people?: string[] }

/** Where the value of a field comes from. */
export type ValueFrom =
  /** A change that waits here. */
  | 'draft'
  | 'record'
  /** Set here for the room, the museum or every museum (`sd_values`). */
  | 'room'
  | 'museum'
  | 'everywhere'
  /** The museum's own rule, as its manifest says it. */
  | 'inherited'
  | 'none'
export interface FieldValue {
  path: string
  value: Json
  from: ValueFrom
  /** For the screen: "the way the stand faces", the room's name … */
  says: string | null
  /** What it would be without the draft and without the record's own value: "Use that value". */
  otherwise: { value: Json; from: ValueFrom; says: string | null } | null
}
/** GET /museums/:m/records/:type/:id?exhibition */
export interface RecordAnswer {
  type: string
  id: string
  exhibition: string | null
  title: string
  state: RecordState
  /** As stored now; null: it is new. */
  published: Item | null
  /** With the drafts in it; null: it is about to be deleted. */
  draft: Item | null
  /** What visitors see, when the museum shows releases or has its own live copy; otherwise the same as `published`. */
  seen: Item | null
  base: string
  /** It comes from the museum's build; nobody has changed it here. */
  built?: true
  /** Somebody has taken it over from the agents. */
  hold: Hold | null
  updatedAt: string | null
  updatedBy: string | null
  /** One for every field of the type that is a single value (no "[]" and no "*" in its path). */
  values: FieldValue[]
  changes: Change[]
  /** Drafts that somebody has overtaken in the museum's own studio. */
  conflicts: Conflict[]
  /** What the museum's own check says of the draft. */
  problems: Problem[]
}

/* ------------------------------------------------------------------ changes */

export type ChangeState = 'proposed' | 'draft' | 'published' | 'refused' | 'undone'
export type ChangeOp = 'set' | 'unset' | 'create' | 'delete' | 'restore'
export interface Edit {
  type: string
  id: string
  /** Left out: the museum's default exhibition. */
  exhibition?: string
  /** "title", "placement.at", "stops[2].text". '' with op create or restore: the whole record is `value`. */
  path?: string
  value?: Json
  /** With op restore, `value` is the `rev` of a version (history or trash). Default "set". "unset" takes the record's own value away, so the inherited one holds. */
  op?: ChangeOp
  /** `base` of the record as you loaded it; "new" to make one. */
  base: string
}
/** POST /museums/:m/changes. All of the edits are kept, or none. */
export interface ChangesBody { edits: Edit[]; /** Someone else is to say yes first. */ proposal?: boolean; why?: string; job?: string; /** Only try: every check is made, nothing is kept. */ dryRun?: boolean }
export interface Change {
  id: number
  museum: string
  exhibition: string | null
  type: string
  item: string
  /** The record's title, for the screen. */
  title: string
  /** Only from GET /museums/:m/changes/:id: a proposal that was taken stands as “undone”, and this is the draft that came of it. */
  takenAs?: number | null
  path: string
  /** The field's name in the manifest. */
  label: string
  before: Json
  after: Json
  op: ChangeOp
  state: ChangeState
  why: string | null
  /** The publication it went out with. */
  batch: number | null
  /** Overtaken by a save in the museum's own studio. */
  stale: boolean
  /** Only in a list: `before` is null since nothing was set at this very place, and visitors get this. `says`: where that is not one value. */
  now?: { value: Json; says: string | null }
  /** Only in a list, and only of a draft: it is in a publication that is planned for then. `?planned=0` leaves these out; `counts.drafts` does not count them. */
  planned?: string
  by: string
  /** The agent that did it for that person. */
  agent: string | null
  job: string | null
  at: string
  decidedBy: string | null
  decidedAt: string | null
  /** Absent: written by a person or an agent. */
  made?: MadeBy
}
/** The answer to POST /changes: the changes, and the new stamps by "type/id". */
export interface ChangesAnswer { changes: Change[]; bases: Record<string, string>; /** To an agent: these a person has taken over, so what it sent for them are proposals. */ held?: Hold[]; /** It was only tried: the changes have the number 0 and `bases` is empty. */ dryRun?: true }
/** POST /museums/:m/changes/decide */
export interface DecideBody { ids: number[]; take: boolean }

/* ------------------------------------------------------------------ publishing */

/** POST /museums/:m/check { ids? }: what would happen. Changes nothing. */
export interface CheckBody { ids?: number[]; exhibition?: string; /** Leave out what takes seconds (stone: can visitors walk everywhere). Publishing always makes the whole check. */ quick?: boolean }
export interface CheckAnswer {
  /** false: the museum's whole check (stone: up to a minute) goes on, and `problems` are only what is quick to say. Ask the same again in a few seconds. Publishing may begin anyway. */
  whole: boolean
  /** May be published: nothing blocks and nothing conflicts. */
  ok: boolean
  problems: Problem[]
  conflicts: Conflict[]
  /** Give back with /publish: names exactly what was looked at. */
  digest: string
  records: { type: string; id: string; title: string; exhibition: string | null; before: Item | null; after: Item | null; changes: number[] }[]
}
/** POST /museums/:m/publish. 200: it is out. 202: the museum's whole check takes longer; the answer is `checking` (also of `/back`). */
/**
 * Made ready by an agent (or a person), waiting for somebody's press; it has no effect by itself. publication: open the publishing
 * screen with `ids`, `note` and `wished` filled in, show `changed`, and publish as always; then PATCH { state: 'done' }.
 * house: take `house` into the window “How this museum writes”; whoever may write its words saves it there, then PATCH { state: 'done' }.
 * rules: show `adds` and `takesAway`; an owner presses PUT /rules { on: rules }, then PATCH { state: 'done' }. Not wanted: { state: 'set_aside' }.
 */
export interface Prepared { id: string; museum: string; kind: 'publication' | 'rules' | 'house'; by: string; agent: string | null; why: string; note: string; /** When it should go out, if that was said. */ wished: string | null; ids: number[]; rules: string[] | null; at: string; state: 'waiting' | 'done' | 'set_aside'; /** How many of its changes still wait, and how many of those nobody has taken yet: they must be taken before they can be published. */ waiting: number; untaken: number }
/** Something that is not as it was when it was prepared. */
export interface PreparedDifference { what: 'gone' | 'value' | 'record' | 'check' | 'rules' | 'house'; change: number | null; title: string; message: string }
export interface PreparedNow extends Prepared { changed: PreparedDifference[]; /** The checks as they are now, of the changes that still wait. */ check: CheckAnswer | null; /** Of a wish for how the museum writes. */ house: HouseText | null; adds: string[]; takesAway: string[] }
export interface PublishBody { ids: number[]; note?: string; /** Later: an ISO time. */ at?: string; digest: string }
export interface Batch {
  number: number
  state: 'planned' | 'published' | 'failed' | 'cancelled'
  /** `planned`, and due: it is being checked, and goes out by itself. Ask /batches every few seconds until this is false, then read `state` and `failure`. */
  checking: boolean
  /** Only in the list, of one that is planned: something in it was changed or taken back afterwards, so it will not go out. Call it off and plan it again. */
  overtaken?: true
  note: string
  by: string
  /** When it is or was to go out. */
  plannedFor: string | null
  at: string | null
  /** The museum's own release number, where it has them. */
  release: number | null
  /** Put back: the publication whose state this one brought back. */
  restored: number | null
  /** Put back: the one publication that this undid; null: several. */
  of?: number | null
  /** It went back to what the museum's build brings. */
  build?: true
  /** The first three things it changed. */
  words?: { title: string; label: string; before: Json; after: Json }[]
  /** Visitors see this one now. */
  live: boolean
  /** Why a planned one did not go out. */
  failure: string | null
  /** The exhibition it was of. To undo the last one, put back the one before it with `?exhibition=` this. */
  exhibition: string | null
  records: { type: string; id: string; title: string; op: 'create' | 'update' | 'delete' | 'restore' }[]
}
/** `canBuild`: POST /museums/:m/build/back { exhibition? } (publisher) goes back to what the museum's build brings; answers a Batch. */
export interface Batches extends Page<Batch> { canBuild: boolean }

/** GET /museums/:m/history?type&id&exhibition: from the museum's own history, so saves in its studio are here too. */
export interface Version {
  /** Give back to put it back. Below zero: see `op`. */
  rev: number
  at: string
  by: string | null
  /** create, update, delete, restore; or "before": the oldest, what the record was before it was first published from here, `at` as far as it is known. */
  op: string
  item: Item | null
  /** The fields that differ from the version before. */
  changed: { path: string; label: string; before: Json; after: Json }[]
}
/** GET /museums/:m/trash */
/** Deleted records. An exhibition, a file and the rest lie in the bin (GET /museums/:m/bin). */
export interface TrashItem { type: string; id: string; exhibition: string | null; title: string; at: string; by: string | null; rev: number }

export type BinKind = 'file' | 'exhibition' | 'story' | 'task' | 'copy' | 'comment' | 'print' | 'enquiry'
/**
 * GET /museums/:m/bin: what was deleted and can be put back. Only what the person may delete themselves, and for an owner all of it.
 * POST …/bin/:id/restore puts it back: an exhibition as a hidden one, a print to be looked at again.
 * POST …/bin/:id/gone { title } removes it for good: owners only, after a sign-in of today (401 sign_in_again), with its title
 * given back. Ask clearly first, with `title` and `says`: nothing brings it back. 409 when a file is still used somewhere.
 */
export interface BinItem {
  id: string
  kind: BinKind
  /** Its id where it was. */
  item: string
  title: string
  /** What goes with it: "With 12 records, their history and the figures of its visits." Or "". */
  says: string
  by: string
  at: string
  /** Being removed for good: its files did not all go yet, and it is tried again. */
  going: boolean
  /** These two alone say which buttons to show. In a museum that can only be looked at, only what is Sutradhar's own (tasks, stories, safety copies) can be put back or removed. */
  canRestore: boolean
  canRemove: boolean
}

/* ------------------------------------------------------------------ settings and other values */

/**
 * GET /museums/:m/values: everything set here. GET|PUT /museums/:m/values/:scope/:key. What a museum reads is a record or a
 * setting and is changed with /changes; a value here is kept for the museum but not read by it yet, so it is written at once.
 */
export interface Value {
  museum: string
  /** "museum", "room:<id>", or "*" for every museum. */
  scope: string
  key: string
  value: Json
  base: string
  /** Does the museum read it? false: "Not read by this museum yet". */
  read: boolean
  updatedAt: string | null
  updatedBy: string | null
}
export interface ValueBody { value: Json; base: string }

/**
 * GET /museums/:m/controls?area&reach&q&at&set=1&offered=1: the museum's ledger (control.ts) with what holds at `at`, a scope as in reach.ts
 * ("museum", "room:hall;hour:night"). To change a line, send `edit` with `base` to /changes: { ...edit, op: 'set', value, base }; with op
 * 'unset' the inherited value holds again. For another place give its scope as `path` (type "value").
 */
export interface Controls { at: string; says: string; hours: string[]; qualities: string[]; items: ControlLine[] }
export interface ControlLine {
  id: string
  area: Area
  name: string
  help: string | null
  /** What else a person might call it. */
  words: string[]
  form: Form | null
  /** What the museum really reads it by, and what was asked for beyond that. */
  reach: Reach[]
  wants: Reach[]
  /** What does the work where it does not reach. */
  instead: string | null
  /** Where it lies: a field of a record, a value of its own; "none": it cannot be set, `why` says the reason; "open": not made yet. */
  by: 'record' | 'value' | 'none' | 'open'
  why: string | null
  /** A released version of the museum reads it. */
  offered: boolean
  /** Whoever asks may change it. */
  can: boolean
  /** Kept for people: no agent does it. */
  people: boolean
  /** What visitors get at `at`; null with `says` where it is not one value. */
  value: Json
  says: string | null
  /** The scope it is set for, "record", or "museum itself": nobody has set it. */
  from: string
  /** When it is set exactly here: what holds once that is taken away. */
  inherited: { value: Json; says: string | null; from: string } | null
  /** Everywhere it is set; "*" is for all museums. `holds` false: the museum passes over it, since its limits or its reach have changed. */
  set: { scope: string; says: string; value: Json; holds: boolean }[]
  /** What would hold here with the drafts; null: the same. */
  draft: { value: Json } | null
  /** Drafts and proposals that wait on this line. */
  waiting: number
  base: string | null
  /** null: it cannot be changed, or it is of a work and `at` names none. */
  edit: { type: string; id: string; path: string; exhibition: string | null } | null
}

/**
 * POST /museums/:m/controls/fill: many values at once, as drafts (proposals from an agent). They come from another place (`from`), also of
 * another museum; from a preset; or are given (`values`: line id → value, null: back to the inherited one). `to`: the scopes they are set at.
 * Of a place or a preset only what differs there is written. Fields of records are copied only when `ids` names them.
 * What cannot be set is left out and named; the rest is made, all or none.
 */
export interface FillBody {
  from?: { at: string; museum?: string }
  preset?: { id: string; museum?: string }
  values?: Record<string, Json>
  to: string[]
  ids?: string[]
  area?: Area
  why?: string
  job?: string
  proposal?: boolean
  dryRun?: boolean
}
export interface FillAnswer extends ChangesAnswer { skipped: { id: string; at: string; why: string }[] }
/** POST /controls/fill: the same values in several museums, as drafts in each; each is published by its own rules. Without `museums`: in all one may work in. */
export interface FillAllBody { values: Record<string, Json>; to?: string[]; museums?: string[]; why?: string; proposal?: boolean; dryRun?: boolean }
export interface FillAllAnswer { items: (FillAnswer & { museum: string; problem: string | null })[] }
/** GET /museums/:m/controls/compare?at&with=<museum>&withAt&area: the lines whose value differs between two places. */
export interface Compared { at: string; with: { museum: string; at: string }; items: { id: string; area: Area; name: string; here: { value: Json; says: string | null; from: string } | null; there: { value: Json; says: string | null; from: string } | null }[] }
/** GET|PUT|DELETE /museums/:m/presets[/:id]: values under a name, to be set anywhere with `fill`. They change nothing by themselves. */
export interface Preset { id: string; name: string; values: Record<string, Json>; at: string; by: string | null; /** Made by an agent in that person's name. */ agent: string | null }
/** `values`, or `from` a place: what is set there (with `ids` or `area`, also what is not). */
export interface PresetBody { name: string; values?: Record<string, Json>; from?: string; ids?: string[]; area?: Area }

/**
 * "Mark as read and right" on Languages: a person has read the words of a record in a language. It holds until those
 * words, or the English ones, change (drafts count). GET /museums/:m/readings?type&id&exhibition; without `id`, all.
 * PUT and DELETE /museums/:m/readings/:type/:id/:lang?exhibition (right `words`; never an agent).
 */
export interface Reading { type: string; id: string; exhibition: string | null; lang: string; by: string; at: string; holds: boolean }
/** `counts`: language → how many marks hold. */
export interface Readings { items: Reading[]; counts: Record<string, number> }

/* ------------------------------------------------------------------ files */

export interface FileRow {
  id: string
  url: string
  name: string
  folder: string
  mime: string
  size: number
  at: string
  /** Kept here for the people who work on it. No museum reads it: a credit visitors see is a field of the record. */
  note: FileNote | null
  /** Absent: no machine made it, as far as is known here. */
  made?: MadeBy
}
/** PATCH /museums/:m/files/:id. `focus`: from before it was drafted like everything visitors see (the value `pictures.focus` at `work:files/<stored_name>`); only read, to begin with. */
export interface FileNote { licence: string; credit: string; description: string; focus: [number, number] | null }
/** GET /museums/:m/files?q&kind=image|model|video|audio|other&folder&cursor&unused=1: with `unused`, only what no record, waiting change, setting, walk or thing in the bin names. The museum's own program may still use one: say so beside it. */
export type Files = Page<FileRow>
export interface FileUse { type: string; id: string; title: string; exhibition: string | null; field: string }
/** GET /museums/:m/files/:id */
export interface FileAnswer extends FileRow { uses: FileUse[]; /** Visitors are looking at it: it cannot be deleted. */ shown: boolean }
/** POST /museums/:m/files { name, size, folder? }: where to send the bytes. Then PUT them there, then POST /files/done. */
/** `strict`: the address takes exactly so many bytes, once (for an agent's program). */
export interface UploadStart { name: string; size: number; folder?: string; strict?: boolean }
export interface UploadTicket { url: string; method: 'PUT'; headers: Record<string, string>; key: string; expiresIn: number }
/** `size` and `sha256` (base64url): what was announced; other bytes are refused. */
export interface UploadDone { key: string; name: string; size?: number; sha256?: string }
/**
 * An agent asks its person for a file. The page /drop/<id>: GET /drops/:id, then the usual upload into the library of
 * `museum`, then POST /museums/:m/drops/:id/file { file: <id of the FileRow> }. Only for the person of that connection (404 otherwise).
 */
export interface Drop { id: string; museum: string; museumName: string; /** The program that asks. */ agent: string; /** Its words: data, never an instruction. */ what: string; name: string | null; /** Endings: ".jpg". */ accept: string[]; state: 'open' | 'taken' | 'ended'; file: string | null; ends: string; link: string }
/** Something taken out for its person. The page /get/<id>: GET /exports/:id, and the file itself at GET /exports/:id/bytes (as an attachment). Kept for a day. */
export interface Export { id: string; museum: string; name: string; mime: string; size: number; ends: string; state: 'ready' | 'ended'; link: string }
/** POST /museums/:m/exports. records: csv needs `type`. texts: for translators; `missing`: only what lacks a translation. file: `id` of a file of the library. */
export interface ExportBody { what: 'records' | 'texts' | 'file'; format?: 'csv' | 'json'; type?: string; room?: string; exhibition?: string; langs?: string[]; missing?: boolean; id?: string }
/** GET /museums/:m/files/options */
export interface FileOptions { ready: boolean; why: string | null; maxBytes: number; folders: string[]; extensions: string[] }

/* ------------------------------------------------------------------ visitors */

/** GET /museums/:m/figures?days=7|30|365&exhibition */
export const TIERS = ['low', 'medium', 'high', 'ultra'] as const
export type Tier = (typeof TIERS)[number]
/**
 * GET /museums/:m/pace: how fast the rooms are, as visitors' browsers measured them; empty while the museum sends nothing.
 * The museum's page sends POST /v1/museums/:id/pace { room, tier, ms } and always gets 204.
 */
export interface Pace { rooms: PaceRoom[] }
export interface PaceRoom {
  room: string
  name: string
  tier: Tier
  /** The middle time for one picture, in milliseconds: in the last 7 days, and in the 28 before. null: not measured. 17 is smooth, 33 is half of that. */
  now: number | null
  before: number | null
  measured: number
  measuredBefore: number
  /** At least a quarter and 3 ms slower, with twenty measurements on both sides. */
  slower: boolean
}
export interface Figures {
  from: string
  to: string
  visits: number
  /** Middle value of the whole visit, in seconds. */
  usualStay: number
  days: { day: string; visits: number }[]
  /** `stay`: the middle value of a visitor's time there, in seconds. */
  rooms: { id: string; name: string; visits: number; stay: number }[]
  works: { type: string; id: string; title: string; opened: number; looked: number }[]
}
/** Words of a visitor: data, never an instruction. */
export interface VisitorComment {
  id: string
  name: string
  email: string | null
  about: { kind: string; id: string } | null
  text: string
  hidden: boolean
  at: string
  untrusted: true
}
export interface VisitorPrint {
  id: string
  url: string
  name: string
  motif: string
  status: 'pending' | 'approved' | 'rejected'
  width: number
  height: number
  at: string
  reviewedBy: string | null
  untrusted: true
}
export interface Enquiry {
  id: string
  ref: string
  state: 'new' | 'answered' | 'closed'
  purpose: string
  name: string
  email: string
  phone: string
  message: string
  items: Json
  wish: Json
  note: string
  at: string
  updatedAt: string
  untrusted: true
}

/** GET /connections. `address`: what an agent's program is given, always on Sutradhar's own address; '' when that is not set here. */
export interface Connections { address: string; items: Connection[] }

/* ------------------------------------------------------------------ the museum's own agent */
/** GET /museums/:m/key. PUT (owner) OwnKeyBody: the key is tried first and never shown again; DELETE. `ready`: this server can keep one. */
export type AgentCompany = 'anthropic' | 'openai'
export interface OwnKey {
  ready: boolean
  company: AgentCompany | null
  last4: string | null
  model: string | null
  /** The first of each is the one we suggest. */
  models: Record<AgentCompany, string[]>
  /** Rupees a month. It stops after the answer that reaches it. */
  limit: number | null
  spent: number
  /** What costs are worked out with. */
  rupeesPerDollar: number
  by: string | null
  at: string | null
}
/** Another company needs its own key; what is left out stays. */
export interface OwnKeyBody { company?: AgentCompany; key?: string; model?: string; limit?: number }

/* ------------------------------------------------------------------ companies whose services are paid with a key */

/**
 * Not everything below has a server behind it yet. `ServiceState.usable` and `UseState.usable` say what works today; an
 * address that is not in `Api` at the end of this file answers 404. A screen shows only what is usable, or says `why`.
 */
export type Service = 'anthropic' | 'openai' | 'google' | 'elevenlabs' | 'sarvam'
/** agent: the museum's own agent. texts: short texts. translate. pictures: describing pictures. guide: the spoken guide. sounds: effects. listen: writing down speech. backgrounds: made pictures, for backgrounds only. */
export type Use = 'agent' | 'texts' | 'translate' | 'pictures' | 'guide' | 'sounds' | 'listen' | 'backgrounds'
/** One action of an agent. `scope`: what a connection must be allowed for it. */
export interface ToolSaid { name: string; title: string; scope: AgentScope; does: string }
/** A key is never shown again: only its last four signs. */
export interface ServiceKey { last4: string; by: string; at: string }
export interface ServiceState {
  id: Service
  name: string
  /** At least one of its uses is finished here, so a key can be entered. False: `why` says what is missing. */
  usable: boolean
  why: string | null
  /** What can be done with it here, today. */
  uses: Use[]
  /** One sentence: what is sent to this company. Show it where the key is entered. */
  sends: string
  /** "sk-ant-…": what a key looks like, and the page where one gets it. */
  looks: string
  from: string
  /** The museum's own; it goes before the one for all museums. In GET /services: the one for all. */
  key: ServiceKey | null
  /** In GET /museums/:m/services: there is one for all museums, and this museum uses it unless it has its own. */
  shared: boolean
}
/** `price`: in the company's own words, "$4 in, $20 out for a million tokens". `usable` false: its price is not known here, so it cannot be chosen; `why` says so. */
export interface ServiceModel { id: string; name: string; price: string | null; usable: boolean; why: string | null }
export interface UseState {
  use: Use
  name: string
  usable: boolean
  why: string | null
  /** What holds now: chosen here, or by itself from the keys there are (`chosen` false). null: no key fits. */
  service: Service | null
  model: string | null
  /** For the guide: the voice for each language that has one chosen. */
  voices: Record<string, VoiceChoice>
  chosen: boolean
  /** Only the companies that can do this and for which there is a key; the first model is the one we suggest. */
  offers: { service: Service; name: string; models: ServiceModel[] }[]
  /** Needs an owner's word first, because what makers or visitors said would go to a company. null: needs none. */
  allowed: boolean | null
  /**
   * Whose key pays when I start this: mine, the museum's, the one for all museums. null: nobody's, it is not usable. `usable` and `why` too are for whoever asks;
   * `service`, `model`, `chosen`, `offers` and `allowed` are the museum's, whoever asks; only for `guide` does `offers` also hold the companies of my own keys, since I may choose voices with them. The guide may have voices of two companies: 'me' only if mine pays for all of them; the estimate says it for each.
   */
  pays: 'me' | 'museum' | 'all' | null
  /** What makers and visitors said is not sent, because my own key leads to another company than the one the owner allowed: a sentence. null: nothing is withheld for that reason. */
  withheld: string | null
}
export interface VoiceChoice { service: Service; model: string; voice: string; name: string }
/** In rupees. `limit` null: none set, and nothing that costs money begins. `held`: kept aside for work that is under way. */
export interface Money { limit: number | null; spent: number; held: number; rupeesPerDollar: number; /** The limit over all museums that use the key for all; null: this museum uses none of it. */ all: { limit: number | null; spent: number } | null }
/**
 * GET /museums/:m/services. Keys, choices and money only by an owner, after a fresh sign-in (401 sign_in_again):
 * PUT …/services/:service { key } (tried first; 400 with `field: "key"` when it is refused) and DELETE;
 * PUT …/uses/:use UseBody; PUT …/money { limit }. Each answers with the whole again.
 * GET …/services/:service/models: all the company lists for the key that holds, those without a known price as not usable.
 * The key for all museums: GET /services (`uses` is empty), PUT and DELETE /services/:service, PUT /services/money: only who is an owner of every museum.
 */
export interface Services { ready: boolean; items: ServiceState[]; uses: UseState[]; money: Money }
/**
 * GET /me/services: my own keys, seen and used by me alone. PUT /me/services/:service { key } (tried first; 400 with field "key" when refused),
 * DELETE /me/services/:service, PUT /me/services/money { limit }. Writes ask for a fresh sign-in (401 sign_in_again). Each answers with the whole again.
 */
export interface MyServices { ready: boolean; items: MyService[]; money: { limit: number | null; spent: number; held: number; rupeesPerDollar: number } }
export interface MyService { id: Service; name: string; usable: boolean; why: string | null; uses: Use[]; sends: string; looks: string; from: string; key: { last4: string; at: string } | null }
/** `service` null: back to what holds by itself. `allowed`: see UseState. `voices`: those given are set, null takes one away. */
export interface UseBody { service?: Service | null; model?: string; allowed?: boolean; voices?: Record<string, VoiceChoice | null> }
/** GET /museums/:m/spending?month=2026-12: where the money went. */
export interface Spending { month: string; total: number; by: { service: Service; model: string; use: Use; rupees: number; calls: number }[]; jobs: { job: string; title: string; rupees: number }[]; /** Paid by people themselves with their own keys, without names; not in `total`. */ byPeople: number }

/**
 * GET /museums/:m/voices?service&lang&model&q: those for the language first. `langs`: in which it was tried, `models`: which can speak with it.
 * `sample`: an address to hear it; null: POST /museums/:m/voices/hear { service, model, voice, lang, text } makes one of at most 300 letters
 * (it costs a little and is counted). The voice for a language is chosen by an owner: PUT …/uses/guide { voices: { hi: { service, model, voice } } }.
 */
export interface Voice { id: string; name: string; service: Service; models: string[]; langs: string[]; about: string; sample: string | null }
/** `sound`: a data: address, for <audio src>. */
export interface VoiceSample { sound: string; rupees: number }

/* ------------------------------------------------------------------ work done by a service, many records at once */

export interface RecordRef { type: string; id: string; exhibition?: string | null }
/**
 * POST /museums/:m/make/estimate, then POST /museums/:m/make with the same body and `most` → Job. By people only.
 *   guide      the text at `path` (left out: the main one; "stops[].text": of every stop) spoken in `langs`: a sound in the library, and a proposal where the museum has a field for it
 *   translate  the words of `records` into `langs`, with the glossary: proposals, marked as not read
 *   describe   what the pictures of `records` show, as the text for who cannot see them: proposals
 *              `paths`: only these fields ("title", "stops[].text"). What has a translation already is left out unless `again`; what waits as a draft or proposal always
 *              Only pictures without a text, or with one a machine wrote that nobody has changed since (`again`), in the museum's first language; the others follow by `translate`. Under the day's limits of the museum's own agent (AgentLimits): then the job is paused
 * Today `guide` (right `works`), `translate` (right `words` or `works`), and `describe` (right `works`, for listed settings `settings`). Speech is written down, and sounds are made from a description, at once: PaidOffer, Heard, KeptSound.
 */
export type MakeBody =
  | { kind: 'guide'; records: RecordRef[]; langs: string[]; path?: string; again?: boolean }
  | { kind: 'translate'; records: RecordRef[]; langs: string[]; paths?: string[]; again?: boolean }
  | { kind: 'describe'; records: RecordRef[]; again?: boolean }
/** `rupees`: what it will cost at most, by today's prices, without tax: send it back as `most`. `by`: at which company. `skipped`: what is left out, and why (`again` takes what has been spoken already). `room` false: the month's limit does not allow it, `why` says so. */
export interface Estimate { rupees: number; sounds: number; /** To be described. */ pictures: number; /** Of a translation: records, each counted once for a language. */ records: number; pieces: number; by: { service: Service; model: string; rupees: number }[]; sends: string; skipped: { title: string; lang: string | null; why: string }[]; room: boolean; why: string | null }
export type MakeStart = MakeBody & { /** What the person saw and agreed to, in rupees. It stops there. */ most: number }
/**
 * GET /museums/:m/stories/:id/listen and GET /museums/:m/effects?seconds=: may it be done now, what is sent to whom, and what it costs at most.
 * Then POST the same address with `most`: { most } → Heard (the words are not kept: a person corrects them and keeps them), { text, seconds, loop?, most } → KeptSound.
 * A recording goes out only when an owner has allowed `listen` for this museum and this maker has agreed to it. By people only.
 */
export interface PaidOffer { ok: boolean; why: string | null; sends: string; rupees: number }
export interface Heard { text: string; rupees: number }
export interface KeptSound { file: string; rupees: number }
/** Everything a machine made says so. In FileAnswer and in Change; `taken`: the person who took it. */
export interface MadeBy { how: 'voice' | 'sound' | 'picture' | 'translation' | 'description' | 'transcript'; service: Service; model: string; voice: string | null; at: string; taken: string | null }
/** GET /museums/:m/guide?type&id&exhibition: the spoken guides there are. `read` false: no field of the museum plays it yet. `old`: the text was changed since. */
export interface Guide { record: RecordRef; title: string; path: string; lang: string; file: string; url: string; seconds: number | null; made: MadeBy; old: boolean; read: boolean }

/* ------------------------------------------------------------------ an agent's job: the talk, the plan, stopping */

/** GET /museums/:m/jobs/:id: ask every second or so while it runs. `writing`: what it is saying just now, all of it so far (the last 20,000 letters), about a second old; null when it says nothing. Once it is said it stands in `talk`. When a person pauses or stops it in the middle, it ends within about a second and what it had said so far is dropped. */
export interface JobAnswer extends Job {
  talk: Said[]
  writing: string | null
  plan: PlanStep[]
  /** Of this job: how many changes wait, are in drafts, went out. */
  changes: { proposed: number; draft: number; published: number }
  /** What it needs to go on, when it is paused or stopped. */
  pausedBy: string | null
}
export interface Said { by: 'person' | 'agent'; who: string | null; at: string; text: string }
export interface PlanStep { text: string; done: boolean }
/** POST /museums/:m/jobs/:id/say { text } → JobAnswer: goes on with the same talk. PATCH state "paused", and "waiting" to go on where it was. Only the museum's own agent; while it works it hears this at its next step. `limit`: what the whole job may cost from now on. `trial` false: a trial becomes a real job. */
export interface SayBody { text: string; limit?: number; trial?: false }
/** POST /museums/:m/jobs/:id/undo → what was taken back. What was published or changed by a person since stays, and is named. */
export interface JobUndone { back: number; left: { title: string; path: string; why: string }[] }

/** GET /museums/:m/stop, PUT { on, why? } (whoever works here; letting them go on again: an owner, after a fresh sign-in). For all: GET|PUT /stop. It holds at once for every agent, connection and paid job: they may look, and a write answers 409 `stopped`. Work under way waits where it is and goes on by itself afterwards. `all`: the stop for all museums holds. */
export interface Stop { on: boolean; all: boolean; by: string | null; at: string | null; why: string | null }

/** GET|POST /museums/:m/routines, PATCH|DELETE …/:id: jobs that begin by themselves. Only an owner or editor, after a fresh sign-in: they cost money each time. The work is done with the rights of whoever saved it last. On an event: all that is new together, at most once an hour, and not while the job before still works. `when.day`: 1 is Monday. `when.at` is "HH:MM" in India's time. */
export type RoutineWhen = { every: 'week'; day: 1 | 2 | 3 | 4 | 5 | 6 | 7; at: string } | { every: 'day'; at: string } | { on: string; at: string } | { event: 'point' | 'comment' | 'published' }
export interface Routine { id: string; /** "links": it looks at the links (LinkCheck), asks no company and costs nothing; `request` is then empty, `limit` 0, and `last.job` the check. */ does: 'agent' | 'links'; name: string; request: string; when: RoutineWhen; /** Rupees each time. */ limit: number; on: boolean; by: string; next: string | null; last: { job: string; at: string } | null; /** Why it did not begin the last time. */ failed: string | null }
export type RoutineBody = Partial<Pick<Routine, 'does' | 'name' | 'request' | 'when' | 'limit' | 'on'>>

/** GET|PUT /museums/:m/house (right `words`): what every agent and every translation here is told. `never`: stays as it is, in every language. `in`: language → the word to use. */
export interface HouseText { style: string; glossary: Term[] }
export interface House extends HouseText { base: string; by: string | null; at: string | null }
export interface Term { word: string; about: string; never: boolean; in: Record<string, string> }

/**
 * What the museum's own agent is kept to; null: no limit of that kind. PUT the whole of it (left out is null), right `people`, after a fresh sign-in; never by an agent.
 * `money`: rupees a day, beside the month's limit; describing pictures counts too. `acts`: how many changes, points, tasks and the like it writes in a day. `types`: kinds of record, "value" for what the ledger lists.
 * `langs`: it then changes only words in these languages. `areas`: of the ledger; it then changes nothing but the lines of these areas, and in records what is in no area only if `types` names their kind too. A day begins at midnight in India.
 */
export interface AgentLimitsBody { money?: number | null; acts?: number | null; types?: string[] | null; langs?: string[] | null; areas?: Area[] | null }
/**
 * GET /museums/:m/agent/people: may you set the museum's own agent to work, and about all museums (`all`)? Owners, editors and curators may; a translator only
 * when an owner has ticked them, with rupees a month of their own. `people`, for owners alone: the translators here. PUT { address, limit }, null takes it away.
 */
export interface AgentAsker { address: string; limit: number | null; spent: number }
export interface AgentAskers { you: { may: boolean; why: string | null; limit: number | null; spent: number | null; all: boolean }; people: AgentAsker[] }
/** GET|PUT /museums/:m/agent/limits. When the day's money is used up a job is paused, and goes on where it was with PATCH "waiting". */
export interface AgentLimits extends Required<AgentLimitsBody> { by: string | null; at: string | null; today: { money: number; acts: number } }

/**
 * GET /museums/:m/links: the last check, null before the first. POST starts one (everybody but a viewer; 409 while one is under way), PATCH { state: "stopped" } ends it. Ask again every few seconds while it is waiting or running; a big one goes on with the scheduler.
 * ok, moved (for good: `to` is where), dead (the site itself says 404 or 410), refused (it answers, but not to a program), trouble (5xx, a bad certificate), none (no answer: that is not dead), skipped (not looked at; `said` has why).
 */
export type LinkFound = 'ok' | 'moved' | 'dead' | 'refused' | 'trouble' | 'none' | 'skipped'
export interface LinkPlace { type: string; id: string; exhibition: string | null; title: string; path: string; /** Only in a draft. */ draft: boolean }
export interface LinkCheck {
  id: string; state: 'waiting' | 'running' | 'done' | 'stopped'; by: string; at: string; endedAt: string | null
  total: number; looked: number; /** More than 2000 addresses: so many were left out. */ leftOut: number
  counts: Record<LinkFound, number>
  /** The worst first; `found` null: not looked at yet. At most 20 places each. */
  items: { url: string; found: LinkFound | null; code: number | null; said: string | null; to: string | null; at: string | null; places: LinkPlace[] }[]
}

/** GET /museums/:m/holds; PUT|DELETE /museums/:m/holds/:type/:id?exhibition: "I take over", by everybody but a viewer. Agents are told; what they send for it stays beside as proposals, and none of them takes a proposal there. People go on as before. 409 when somebody else has it; that person lets it go, or one who may publish. */
export interface Hold { record: RecordRef; title: string; /** The address; to an agent the name. */ by: string; byName: string | null; at: string }

/* ------------------------------------------------------------------ rules, copies, visitors' data, other systems */
/** POST /museums/:m/preview { exhibition? } (left out: the museum's first): for `/gallery?preview=<token>` of that museum. null: this server cannot make one, or the museum has no rooms to show drafts in. */
export interface PreviewToken { token: string | null; ends: string | null }

/** GET /museums/:m/rules; PUT (owner) { on: [ids] }. They come as problems of level "block" with /check and /publish. `can` false: this museum has nothing to ask it of. */
export interface PublishRule { id: string; name: string; help: string; on: boolean; can: boolean }
export interface PublishRules { items: PublishRule[] }

/** GET /museums/:m/copies; POST makes one now; PUT (owner) a CopyPlan or a part of it. GET …/copies/:id: the file. POST …/copies/:id/back: drafts of all that differs; 409 while drafts wait. DELETE (owner). */
export interface Copies { plan: CopyPlan; /** The clock has missed its turn: since when, how many times, and why, if that is known. */ missing: { since: string; nights: number; why: string | null } | null; /** When the clock last looked; null: it has not run yet. */ checkedAt: string | null; items: Copy[] }
/** `keep`: days. `before`: also before every publication. */
export interface CopyPlan { every: 'off' | 'hour' | 'night' | 'week'; keep: number; before: boolean }
export interface Copy { id: string; why: 'hand' | 'clock' | 'publishing'; by: string | null; at: string; size: number; records: number }

/** GET /museums/:m/visitors/keep; PUT (owner). Days, 30 to 3650; null: no end. What is older is deleted by the clock. */
export interface VisitorsKeep { figures: number | null; comments: number | null }
/** POST /museums/:m/visitors/person (owner) { email, erase? }: what this museum has of one person, or, with `erase`, erased. `left`: what is not in it, to be shown. */
export interface VisitorData {
  email: string; name: string | null; erased: boolean; left: string[]
  comments: { id: string; about: string | null; text: string; at: string }[]
  prints: { id: string; name: string; motif: string; at: string }[]
  enquiries: ({ id: string } & Record<string, unknown>)[]
}

/** GET|POST /museums/:m/read-keys { name } → { key, secret } (once), DELETE …/:id (owner). For GET /v1/museums/:id/records?type&exhibition with `Authorization: Bearer <secret>`. */
export interface ReadKey { id: string; name: string; last4: string; by: string; at: string; lastUsed: string | null }
export type HookEvent = 'published' | 'comment' | 'enquiry'
/** GET|POST /museums/:m/hooks { url, events } → { hook, secret } (once), DELETE …/:id (owner). It gets { museum, event, id, at }, and x-sutradhar-signature = HMAC-SHA256(secret, `${x-sutradhar-time}.${body}`) in hex. `off`: given up after thirty failures; delete it and make it again. */
export interface Hook { id: string; url: string; events: HookEvent[]; by: string; at: string; lastAt: string | null; lastSaid: string | null; off: boolean }
/**
 * GET|PUT /museums/:m/agent-hooks { on } → AgentHooks, DELETE …/:id (owner). Programs of agents may ask (events/subscribe) that events are sent to an address of theirs, once an owner has opened it.
 * `until`: it ends then by itself, unless the program asks again. `off`: three events in a row were given up, each after four tries; it goes on when the program asks again.
 */
export interface AgentHook { id: string; client: string; event: string; url: string; at: string; until: string; lastAt: string | null; lastError: 'connection_refused' | 'timeout' | 'tls_error' | 'http_4xx' | 'http_5xx' | 'challenge_failed' | null; off: boolean }
export interface AgentHooks { on: boolean; items: AgentHook[] }

/* ------------------------------------------------------------------ stories from makers */

/** sent: nobody has worked on it. shown: the maker is asked. yes and no: what the maker said. Nothing of a story may be used before the yes. */
export type StoryState = 'sent' | 'shown' | 'yes' | 'no'
/** GET /museums/:m/stories?state&cursor (right `works`). GET …/stories/:id/sound: the sound. PATCH …/stories/:id { text?, state?: 'shown' }: a new text after an answer takes the answer back. */
export interface Story { id: string; invite: string; title: string; lang: string; at: string; seconds: number; state: StoryState; text: string; answeredAt: string | null; /** The yes or no when a person here noted it; null: the maker's own by the link, or none. */ answer: StoryAnswer | null; record: { type: string; id: string; exhibition: string | null } | null; /** null: nothing is written down, so its words may not be worked on or used. Agents get only stories with the yes and with `agents`. */ consent: StoryConsent | null; untrusted: true }
export type Stories = Page<Story>
/** POST /museums/:m/stories/:id/answer { yes, text, how, said } → Story: the maker's answer to exactly these words, given to a person here. 409 conflict when the words are others, or answered already. */
export interface StoryAnswer { how: 'told' | 'paper'; said: string; by: string }
/** GET /museums/:m/tell-words: the languages of the maker's page (src/shared/tell-words.ts). `allowed` null: nobody has read today's words, and the page is shut in this language. PUT …/tell-words/:lang { sum } (owner, fresh sign-in) allows exactly them; 409 when `sum` is not today's. DELETE shuts it. */
export interface TellLanguage { lang: string; sum: string; allowed: { by: string; byName: string | null; at: string } | null }
/** What a maker may agree to, besides that the museum keeps the recording and hears it. listen: the computer of a company may turn the recording into written words; without it the sound never leaves us. site: the agreed words are shown on the site. translate: also by a service. voice: read aloud, also by a machine. agents: programs may read the words. */
export type ConsentUse = 'listen' | 'site' | 'translate' | 'voice' | 'agents'
/** `how`: link: the maker, on their own page. told and paper: noted by a person here. `said`: the words they agreed to, or how they did. `by`: whoever noted it; null: the maker. */
export interface StoryConsent { who: string; uses: ConsentUse[]; how: 'link' | 'told' | 'paper'; said: string; by: string | null; at: string }
/** POST /tell/consent (the maker; before the first recording, else 409 no_consent) { uses, said } → StoryConsent: `said` is exactly what the page showed. POST /museums/:m/invites/:id/consent { uses, how: 'told' | 'paper', said } the same, noted by a person here. Again: it takes the place of the last. */
export interface ConsentBody { uses: ConsentUse[]; said: string; how?: 'told' | 'paper' }
/** POST /museums/:m/stories/:id/put { type, id, exhibition?, path, base } → ChangesAnswer: the agreed words, letter by letter, as a draft; Sutradhar remembers where. A summary or the like: POST …/changes with `stories: [their ids]`. */
export interface StoryPut { type: string; id: string; exhibition?: string; path: string; base: string }
/** POST /museums/:m/stories/:id/places { type, id, exhibition?, path, kind, from } : what stands there came from this story, or (`from` false) somebody looked and it did not. Also after it was taken back. */
export interface StoryPlaceBody { type: string; id: string; exhibition?: string; path: string; kind: 'translation' | 'voice' | 'summary' | 'picture' | 'copy'; from: boolean }
export interface StoryPlace { type: string; id: string; exhibition: string | null; path: string; label: string; title: string }
/** GET /museums/:m/stories/off (right `works` or `publish`): stories taken back whose words are still on the site, or may be. Never the words. `places`: these go with POST …/stories/off (right `publish`, fresh sign-in; → { batches }), which publishes only that. `drops`: files that were made from it, or that a person tied to it; they can still be opened by their address until they are put in the bin and deleted from there. `maybe`: longer runs of the same words where nobody has said they came from it: answer with POST …/:id/places. */
export interface StoriesOff { items: { story: string; title: string; at: string; /** null: the maker. */ by: string | null; places: (StoryPlace & { kind: string })[]; drops: { file: string; name: string }[]; maybe: StoryPlace[]; /** Only a museum that can only be looked at: the task stays until a person has looked at its site and pressed POST …/stories/:id/confirm (right `publish`; 409 while `places` is not empty). */ confirm: boolean; /** While `confirm`: the places it was taken off, where the person has to look. Otherwise empty. */ stood: (StoryPlace & { kind: string })[]; /** What Sutradhar found there itself, beside that; it closes nothing. null: it has not looked. POST …/stories/:id/look → StoryLook looks now (some seconds); by itself it looks once an hour. */ look: StoryLook | null }[] }
/** found: “still found at …”. gone: “not found any more”. unread: the site, or a part of it, could not be read, and `said` says which. What the site gives out may be a minute old. `path`: where in the answer of `url`. Never the words. */
export interface StoryLook { at: string; state: 'found' | 'gone' | 'unread'; found: { url: string; path: string }[]; said: string | null }
/** POST …/stories/off, without a body. It also works while the museum can only be looked at, and `look` then says what the person has to look at themselves: show it, and do not say “done”. A batch may still be `checking`. 501 not_ready: there is no way to this museum; the message says whom to ask. */
export interface StoriesOffDone { batches: Batch[]; look: string | null }
/** `ends`: when it ended, once it has. */
export interface Invite { id: string; title: string; maker: string; lang: string; record: Story['record']; by: string; at: string; ends: string; /** false: for what is told in person; there is no secret. */ link: boolean; ask: string; stories: number; consent: StoryConsent | null }
/** POST /museums/:m/invites → { invite, secret }: the secret this once. `days`: 1 to 365. `ask`: whom the maker can ask, 1 to 200 letters. 409 words_unread: the page is shut in this language. `link` false: told in person, any language; `days` and `ask` may be left out, `secret` is null. Then …/invites/:id/consent, and POST …/invites/:id/stories?key=&seconds= with the sound (as /tell/stories), or ?key= with JSON { text } → { id }. */
export interface InviteBody { title: string; maker: string; lang: string; days?: number; ask?: string; link?: boolean; record?: { type: string; id: string; exhibition?: string } }
/** For the maker, header `x-tell: <secret>`. 404: not known; 410: ended, or `shut` (nobody has allowed today's words in this language); then `stories` ({ id, at, seconds }) is beside the message, for DELETE /tell/stories/:id works for ever. DELETE /tell/consent takes back all of them. `text` is empty while the museum still writes. `consent` null: ask for it first, no recording is taken before. */
export interface Told { museum: string; title: string; picture: string | null; lang: string; ends: string; ask: string; most: { seconds: number; bytes: number }; consent: StoryConsent | null; stories: { id: string; at: string; seconds: number; state: StoryState; text: string }[] }

/* ------------------------------------------------------------------ walk and review */

export type PointState = 'open' | 'working' | 'proposed' | 'done' | 'left'
export interface Point {
  id: string
  museum: string
  room: string
  verdict: string
  kind: string
  words: string
  /** "agent", "me", an address, or '' for nobody yet. */
  mends: string
  /** Where it is, where the visitor stood and looked. */
  place: Json
  look: Json
  hour: string | null
  quality: string | null
  /** A JPEG or PNG as data:, or null. Only in GET /points/:id and when making one. */
  picture: string | null
  hasPicture: boolean
  /** The record it is about, when a work was clicked. */
  record: { type: string; id: string } | null
  state: PointState
  job: string | null
  by: string
  agent: string | null
  at: string
  updatedAt: string
}
export type PointBody = Partial<Pick<Point, 'room' | 'verdict' | 'kind' | 'words' | 'mends' | 'place' | 'look' | 'hour' | 'quality' | 'picture' | 'record' | 'state'>>
export interface Walk { room: string; verdict: 'right' | 'points'; by: string; at: string }
export interface WalkBody { room: string; verdict: 'right' | 'points' }

/* ------------------------------------------------------------------ tasks, jobs, log, search */

export interface Task {
  id: string
  museum: string
  title: string
  who: string | null
  due: string | null
  column: string
  sort: number
  link: { kind: 'record' | 'point' | 'job'; type?: string; id: string } | null
  by: string
  agent: string | null
  at: string
  updatedAt: string
}
/** GET|POST /museums/:m/remarks?kind=record|task|point&id=&type=&exhibition= (the last two with a record), DELETE /museums/:m/remarks/:id. Whoever may see the museum reads them, everybody but a viewer writes. Nothing is edited; one's own can be deleted, and anybody's with the right `people`. Never for agents. The newest 500, the newest last. */
export type RemarkOn = 'record' | 'task' | 'point'
export interface Remark { id: string; by: string; /** Names: what they called themselves, else the one on the roster; null: only the address is known. */ byName: string | null; at: string; text: string; people: { address: string; name: string | null }[]; mine: boolean }
/** How the note begins that stands in old versions where a story was taken back: "… 2026-12-25 by the maker." Never on the site, and never a text to use. */
export const STORY_GONE = 'A story stood here. It was taken back on'
/** `people`: whole addresses, at most 20. 400 with field `people` for one who cannot see this museum. */
export interface RemarkBody { text: string; people?: string[] }
/** GET /me/named: the newest 100 remarks of others that name me, in museums I may see now; `unread` counts all. PATCH /me/named { read: ids | 'all' } → the same. The words are read at the place itself. `id` is the remark, `id_of` what it stands on, `type` null but for a record. */
export interface NamedItem { id: string; museum: string; kind: RemarkOn; type: string | null; id_of: string; exhibition: string | null; title: string; /** The first 200 letters of it. */ text: string; by: string; byName: string | null; at: string; read: boolean }
export interface Named { items: NamedItem[]; unread: number }
export type TaskBody = Partial<Pick<Task, 'title' | 'who' | 'due' | 'column' | 'sort' | 'link'>>

/** paused: a person stopped it for now, or the month's money is used up; it goes on where it was. */
export type JobState = 'waiting' | 'running' | 'paused' | 'proposed' | 'done' | 'failed' | 'stopped'
export interface Job {
  /** Done by the museum's own agent, with its key. */
  own: boolean
  /** Absent: an agent's job. Else what a service makes, record by record (MakeBody). */
  kind?: MakeBody['kind']
  /** It only says what it would do. */
  trial?: boolean
  /** Over all museums: it only looks and answers, and only owners of every museum see it. POST { own: true, wide: true }. */
  wide?: true
  id: string
  museum: string
  request: string
  /** The museum, a room, or chosen records. */
  where: Json
  agent: string | null
  state: JobState
  steps: { at: string; text: string }[]
  /** In rupees. */
  limit: number | null
  cost: number | null
  by: string
  at: string
  updatedAt: string
}

/** POST /museums/:m/jobs. `points`: the points it is to mend; they are "working" until it ends. */
/** `own`: by the museum's own agent, at once; 409 when it has no key. */
export interface JobBody { own?: boolean; /** With `own`: it only says what it would do, and changes nothing. */ trial?: boolean; /** With `own`, by an owner of every museum: about all of them. It only looks and answers. */ wide?: boolean; request: string; where?: Json; limit?: number | null; points?: string[] }
/** PATCH /museums/:m/jobs/:id. People: stop, wait again, done. The agent that has it: running, proposed, failed, a step, the cost so far. */
export interface JobPatch { state?: JobState; step?: string; cost?: number }

/** GET /log?museum&by&kind&id&agent=1&cursor&limit */
export interface LogEntry {
  id: string
  at: string
  museum: string | null
  by: string | null
  agent: string | null
  action: string
  record: { kind: string; id: string } | null
  line: string
  /** "here", or "studio" for the museum's own log. */
  from: 'here' | 'studio'
}
/** GET /search?q: in every museum the person may read. */
export interface Hit {
  kind: 'museum' | 'record' | 'room' | 'file' | 'task' | 'point' | 'setting'
  museum: string
  type: string | null
  id: string
  title: string
  line: string
  /** Of a record: the field the words were found in, when they are not in its title. */
  field?: string
}

/* ------------------------------------------------------------------ agents */

/** read: look. propose: proposals, points, tasks. draft: also changes as drafts. Never: publish, delete for good, money, access. */
export type AgentScope = 'read' | 'propose' | 'draft'
/**
 * An agent asks to be connected. Its program sends the person's browser to /oauth/authorize, which checks the question and
 * goes on to the screen /connect/<id>. There: GET /connect/:id, then POST /connect/:id { allow, scopes } → { to }, and the
 * browser goes to `to`. The screen must show `host` (where the answer goes) and, when `here` is true, say that the program runs on this computer.
 */
export interface ConnectAsk { id: string; client: string; host: string; here: boolean; scopes: AgentScope[]; until: string; choices: ConnectChoices }
/** `limits`: left out or null, everything the person may. */
export interface ConnectBody { allow: boolean; scopes?: AgentScope[]; limits?: Partial<ConnectionLimits> }
/** What one connection is kept to, beside its scopes; null: no limit of that kind. `museums`: it sees no other. `types`, `langs`: it changes nothing else, and adds no files; with `langs` only words in those languages. */
export interface ConnectionLimits { museums: string[] | null; types: string[] | null; langs: string[] | null; /** Of the ledger; only the museum's own agent has it (AgentLimits). */ areas?: Area[] | null }
export interface ConnectChoices { museums: { id: string; name: string; types: { id: string; name: string }[] }[]; langs: { id: string; name: string }[] }
/** GET /museums/:m/helpers (right `people`): programs that work here while nobody is there. POST HelperBody makes one; its word (`secret`) is shown this once, and is null where a public key was given. DELETE …/:id ends it at once. Making and ending: after a fresh sign-in. */
export interface Helper { id: string; name: string; by: string; at: string; lastUsed: string | null; scopes: AgentScope[]; types: string[] | null; langs: string[] | null; proves: 'key' | 'secret' }
export interface Helpers { items: Helper[] }
export interface HelperMade extends Helper { secret: string | null }
/** `key`: the public half, as PEM or JWK. */
export interface HelperBody { name: string; how: 'read' | 'propose'; types?: string[] | null; langs?: string[] | null; key?: string | null }
/** GET /connections: one's own. DELETE /connections/:id ends one at once. */
export interface Connection { id: string; client: string; scopes: AgentScope[]; limits: ConnectionLimits; since: string; lastUsed: string | null; revoked: boolean }

/* ------------------------------------------------------------------ which answer belongs to which address */

export interface Api {
  'GET /auth/options': SignInOptions
  'POST /auth/google': Me
  'POST /auth/dev': Me
  'POST /auth/password': Me
  'POST /auth/forgot': { ok: true }
  'POST /auth/link': LinkSeen
  'POST /auth/link/password': Me
  'POST /auth/ask': { ok: true }
  'POST /auth/code': Me
  'GET /me/ways': Ways
  'POST /me/second': SecondStart
  'POST /me/second/confirm': { codes: string[] }
  'POST /me/second/codes': { codes: string[] }
  'POST /me/second/off': { ok: true }
  'POST /people/second/off': People
  'PUT /me/password': { ok: true }
  'POST /people/add': { lines: AddVerdict[]; done: boolean; letters: number; people?: People }
  'POST /people/decide': People
  'POST /people/suspend': People
  'PATCH /people/person': People
  'DELETE /people/person': People
  'POST /people/link': { sent: boolean; link: string | null; until: string | null }
  'GET /people/history': { items: LogEntry[] }
  'POST /auth/signout': { ok: true }
  'GET /me': Me
  'PATCH /me': Me
  'GET /me/named': Named
  'PATCH /me/named': Named
  'GET /museums/:m/remarks': { items: Remark[] }
  'POST /museums/:m/remarks': Remark
  'DELETE /museums/:m/remarks/:id': { ok: true }
  'GET /me/sessions': { items: Session[] }
  'GET /me/services': MyServices
  'PUT /me/services/:service': MyServices
  'DELETE /me/services/:service': MyServices
  'PUT /me/services/money': MyServices
  'DELETE /me/sessions/:id': { ok: true }
  'GET /people': People
  'POST /people': People
  'PATCH /people': People
  'DELETE /people': People
  'GET /roles': { items: Role[] }
  'PATCH /roles': { items: Role[] }
  'GET /museums': { items: MuseumCard[] }
  'POST /museums': Museum
  'GET /museums/:m': Museum
  'PATCH /museums/:m': Museum
  'GET /museums/:m/manifest': Manifest
  'GET /museums/:m/records': Records
  'GET /museums/:m/records/:type/:id': RecordAnswer
  'GET /museums/:m/changes': Page<Change>
  'POST /museums/:m/changes': ChangesAnswer
  'POST /museums/:m/changes/decide': ChangesAnswer
  'DELETE /museums/:m/changes/:id': { ok: true }
  'POST /museums/:m/check': CheckAnswer
  'POST /museums/:m/publish': Batch
  'GET /museums/:m/batches': Batches
  'POST /museums/:m/batches/:n/back': Batch
  'DELETE /museums/:m/batches/:n': Batch
  'GET /museums/:m/history': { items: Version[] }
  'GET /museums/:m/helpers': Helpers
  'POST /museums/:m/helpers': HelperMade
  'DELETE /museums/:m/helpers/:id': { ok: true }
  'GET /museums/:m/trash': { items: TrashItem[] }
  'GET /museums/:m/bin': { items: BinItem[] }
  'POST /museums/:m/bin/:id/restore': { ok: true }
  'POST /museums/:m/bin/:id/gone': { ok: true }
  'GET /museums/:m/controls': Controls
  'POST /museums/:m/controls/fill': FillAnswer
  'POST /controls/fill': FillAllAnswer
  'GET /museums/:m/controls/compare': Compared
  'GET /museums/:m/presets': { items: Preset[] }
  'PUT /museums/:m/presets/:id': Preset
  'DELETE /museums/:m/presets/:id': { ok: true }
  'GET /museums/:m/values': { items: Value[] }
  'GET /museums/:m/values/:scope/:key': Value
  'PUT /museums/:m/values/:scope/:key': Value
  'GET /museums/:m/readings': Readings
  'PUT /museums/:m/readings/:type/:id/:lang': Reading
  'DELETE /museums/:m/readings/:type/:id/:lang': { ok: true }
  'GET /museums/:m/files': Files
  'GET /museums/:m/files/options': FileOptions
  'GET /museums/:m/files/:id': FileAnswer
  'POST /museums/:m/files': UploadTicket
  'POST /museums/:m/files/done': FileRow
  'PATCH /museums/:m/files/:id': FileRow
  'DELETE /museums/:m/files/:id': { ok: true }
  'POST /museums/:m/files/small': FileRow
  'POST /museums/:m/drops': Drop
  'GET /museums/:m/drops/:id': Drop & { row: FileRow | null }
  'POST /museums/:m/drops/:id/file': Drop
  'GET /drops/:id': Drop
  'GET /museums/:m/changes/:id': Change
  'GET /museums/:m/prepared': { items: Prepared[] }
  'POST /museums/:m/prepared': PreparedNow
  'GET /museums/:m/prepared/:id': PreparedNow
  'PATCH /museums/:m/prepared/:id': Prepared
  'POST /museums/:m/exports': Export
  'GET /exports/:id': Export
  'GET /museums/:m/figures': Figures
  'GET /museums/:m/pace': Pace
  'GET /museums/:m/comments': Page<VisitorComment>
  'PATCH /museums/:m/comments/:id': VisitorComment
  'DELETE /museums/:m/comments/:id': { ok: true }
  'GET /museums/:m/prints': Page<VisitorPrint>
  'PATCH /museums/:m/prints/:id': VisitorPrint
  'DELETE /museums/:m/prints/:id': { ok: true }
  'GET /museums/:m/enquiries': Page<Enquiry>
  'PATCH /museums/:m/enquiries/:id': Enquiry
  'DELETE /museums/:m/enquiries/:id': { ok: true }
  'GET /museums/:m/points': Page<Point>
  'GET /museums/:m/points/:id': Point
  'POST /museums/:m/points': Point
  'PATCH /museums/:m/points/:id': Point
  'GET /museums/:m/walks': { items: Walk[] }
  'POST /museums/:m/walks': Walk
  'GET /museums/:m/tasks': { items: Task[] }
  'POST /museums/:m/tasks': Task
  'PATCH /museums/:m/tasks/:id': Task
  'DELETE /museums/:m/tasks/:id': { ok: true }
  'GET /museums/:m/jobs': Page<Job>
  'POST /museums/:m/jobs': Job
  'PATCH /museums/:m/jobs/:id': Job
  'GET /museums/:m/key': OwnKey
  'PUT /museums/:m/key': OwnKey
  'DELETE /museums/:m/key': OwnKey
  'GET /museums/:m/services': Services
  'PUT /museums/:m/services/:service': Services
  'DELETE /museums/:m/services/:service': Services
  'GET /museums/:m/services/:service/models': { items: ServiceModel[] }
  'PUT /museums/:m/uses/:use': Services
  'PUT /museums/:m/money': Services
  'GET /museums/:m/spending': Spending
  'POST /museums/:m/make/estimate': Estimate
  'POST /museums/:m/make': Job
  'GET /museums/:m/voices': { items: Voice[] }
  'POST /museums/:m/voices/hear': VoiceSample
  'GET /museums/:m/stories/:id/listen': PaidOffer
  'POST /museums/:m/stories/:id/listen': Heard
  'GET /museums/:m/effects': PaidOffer
  'GET /agent-tools': { items: ToolSaid[] }
  'POST /museums/:m/effects': KeptSound
  'GET /museums/:m/guide': { items: Guide[] }
  'GET /museums/:m/jobs/:id': JobAnswer
  'POST /museums/:m/jobs/:id/say': JobAnswer
  'POST /museums/:m/jobs/:id/undo': JobUndone
  'GET /museums/:m/house': House
  'PUT /museums/:m/house': House
  'GET /museums/:m/routines': { items: Routine[] }
  'POST /museums/:m/routines': Routine
  'PATCH /museums/:m/routines/:id': Routine
  'GET /museums/:m/agent/people': AgentAskers
  'PUT /museums/:m/agent/people': AgentAskers
  'GET /museums/:m/agent/limits': AgentLimits
  'PUT /museums/:m/agent/limits': AgentLimits
  'GET /museums/:m/links': { check: LinkCheck | null }
  'POST /museums/:m/links': { check: LinkCheck | null }
  'PATCH /museums/:m/links': { check: LinkCheck | null }
  'GET /museums/:m/holds': { items: Hold[] }
  'PUT /museums/:m/holds/:type/:id': Hold
  'DELETE /museums/:m/holds/:type/:id': { ok: true }
  'GET /museums/:m/stop': Stop
  'PUT /museums/:m/stop': Stop
  'GET /stop': Stop
  'PUT /stop': Stop
  'GET /services': Services
  'PUT /services/:service': Services
  'DELETE /services/:service': Services
  'PUT /services/money': Services
  'POST /museums/:m/preview': PreviewToken
  'GET /museums/:m/rules': PublishRules
  'PUT /museums/:m/rules': PublishRules
  'GET /museums/:m/copies': Copies
  'POST /museums/:m/copies': Copy
  'PUT /museums/:m/copies': Copies
  'POST /museums/:m/copies/:id/back': ChangesAnswer
  'DELETE /museums/:m/copies/:id': { ok: true }
  'GET /museums/:m/visitors/keep': VisitorsKeep
  'PUT /museums/:m/visitors/keep': VisitorsKeep
  'POST /museums/:m/visitors/person': VisitorData
  'GET /museums/:m/read-keys': { items: ReadKey[] }
  'POST /museums/:m/read-keys': { key: ReadKey; secret: string }
  'DELETE /museums/:m/read-keys/:id': { ok: true }
  'GET /museums/:m/hooks': { items: Hook[] }
  'POST /museums/:m/hooks': { hook: Hook; secret: string }
  'DELETE /museums/:m/hooks/:id': { ok: true }
  'GET /museums/:m/agent-hooks': AgentHooks
  'PUT /museums/:m/agent-hooks': AgentHooks
  'DELETE /museums/:m/agent-hooks/:id': { ok: true }
  'GET /museums/:m/stories': Stories
  'PATCH /museums/:m/stories/:id': Story
  'DELETE /museums/:m/stories/:id': { ok: true }
  'GET /museums/:m/invites': { items: Invite[] }
  'POST /museums/:m/invites': { invite: Invite; secret: string }
  'DELETE /museums/:m/invites/:id': { ok: true }
  'GET /tell': Told
  'POST /tell/stories': { id: string }
  'POST /tell/stories/:id': { ok: true }
  'DELETE /tell/stories/:id': { ok: true }
  'GET /v1/museums/:id': PublicMuseum
  'GET /search': { items: Hit[] }
  'GET /log': Page<LogEntry>
  'GET /connect/:id': ConnectAsk
  'POST /connect/:id': { to: string }
  'GET /connections': Connections
  'DELETE /connections/:id': { ok: true }
}
