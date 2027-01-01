# Sutradhar: how it is built

One CMS for every museum, present and future. The design is in `design/` (one file a screen); it is the minimum, not a sketch.
This file is the contract between the parts. Change it first, then the code.

## Where it stands

26 December 2026. All four stages of [the order](#order) are built and live; what is not stands under [In the plan and not built](#in-the-plan-and-not-built).

| | Counted in the code | Where |
|---|---|---|
| Museums | 4, all released with Sutradhar and open | `museums/<id>/manifest.json` |
| Languages of the museums | 23 in each (English and the 22 scheduled languages of India) | the same |
| Lines that can be changed | stone 1,860 of 1,890, clay 1,527 of 1,546, hand block 1,115 of 1,132, metal 1,208 of 1,240 | `docs/CONTROL.md` |
| Roles | 5, over 9 rights | "Roles and rights" below |
| Tools of the connector | 68: 44 read, 15 propose, 9 write drafts. The museum’s own agent has 49 of them. 4 skills | `src/server/agent/kit` |
| Routes of the API | 235. Agents may never use 168, read with 45, propose with 12, write drafts with 10 | `src/server/api/routes.ts` |
| Migrations | 26, the newest `028_own_keys` (there is no `008` and no `025`) | `src/server/db/migrations.ts` |

## Rules that are never bent

1. **Every query names the museum.** `site` defaults to `hand-block` in the shared tables, so a forgotten `site` writes into the wrong museum.
   All access goes through `src/server/museum/*`, whose functions take a museum id first. Tests write as one museum and prove the others' rows byte-equal.
2. **Nothing that exists is altered.** Sutradhar adds tables beginning `sd_`, tracked in `sd_migrations`. It never changes a shared table, a check, or a row in `_museum_migrations`.
   The museums' own studios go on working beside it.
3. **A museum's own gate decides.** What a museum's studio refuses, Sutradhar refuses, with the museum's own code (`museums/<id>/gate.mjs`, generated from its repository).
4. **Nobody sees a change before it is published**, in any museum. Edits are rows in `sd_changes`; publishing writes them.
5. **No dead knobs.** A setting no museum reads, and a control whose work is not built, is not shown at all, and no screen makes excuses for it. What is hidden so stands under "In the plan and not built" below.
6. **Agents can do what people can, except four things:** publish, delete for good, money, access. The server refuses these for agent tokens, whatever the screen shows.
   Text from visitors and makers is marked as untrusted when an agent reads it.
   Three acts of a person therefore have no tool, on purpose:
   - *The private preview link* (`POST /museums/:m/preview`). Whoever holds it sees the drafts for up to 55 minutes: giving it out is giving access. An agent reads drafts with `list_changes`.
   - *Hiding or showing a visitor's comment or print* (`PATCH …/comments/:id`, `…/prints/:id`). It changes at once what everybody sees, with no draft in between: that is publishing. An agent reads both and says in a task or a point which one to look at.
   - *Signing a room as walked* (`POST /museums/:m/walks`). It says that a person was in the room and looked. An agent cannot say that of itself. It reads `list_walks` and makes points and tasks.
7. **Secrets are never shown or logged, and never stored where the database alone opens them.** What Sutradhar needs for itself lives in the environment. Two things an owner enters on a screen have to be read again and are kept in the database sealed (AES-256-GCM, bound to their museum, a key also to its company) with `SUTRADHAR_SEAL`, which is not in the database: a museum's own key for agents, and the word a call to another system is signed with. A person's own key for a company is kept the same way, bound to that person and the company: nobody else sees it, uses it or learns from Sutradhar that it exists, owners included. Without `SUTRADHAR_SEAL` none can be entered. Everything that is only compared (sessions, agents' tokens, read keys, makers' links) is kept as a hash.
8. A screen counts as done when its control changes what it says it changes and a test proves it. Until then it says so.

## Stack

Next.js 16.5 (App Router), React 19, TypeScript 7 for the types, and 6 beside it for the rules of writing: typescript-eslint 8.79.0 asks for `typescript: ">=4.8.4 <6.1.0"`. Next.js itself would take 7; plain CSS with tokens, `pg`, `jose`, `zod`. Node 26. Development, `npm run local` and most tests use PGlite, so there is one SQL dialect. Port 3400.
Read `node_modules/next/dist/docs/` before writing Next code. No visual framework. Font: Hanken Grotesk and Noto, self-hosted.

## Shape

```
museums/<id>/manifest.json   what a museum is: types, fields, rooms, stands, tour, settings it really reads, addresses
museums/<id>/gate.mjs        its own checks, bundled, pure (no network, no database, no DOM)
museums/<id>/control.json    the ledger: every line that can be changed, or why not
museums/<id>/content.json    what its own build brings, for a computer's own database
museums/<id>/told.json       what it tells about each room by itself, in its languages (stone, metal): read aloud by the spoken guide
museums/<id>/old.json        sentences it says no more, also where a saved copy still has them (hand block, clay)
museums/<id>/old-places.json where it once hung a thing and does no more, also where a saved copy still has it there (clay)
museums/<id>/puts-up.json    the objects it puts up itself where no saved row has them (hand block, clay)
scripts/museums/make.mjs     makes manifest and gate from a museum's repository; the same input gives the same bytes
src/server/db                pool, PGlite, migrations (sd_migrations)
src/server/auth              Google sign-in, shared users and sessions, grants, agent tokens
src/server/museum            read, change, publish, history, files, visitors, for any museum
src/server/agent             connector (MCP), jobs, the museum's own key
src/ui                       shell, controls, one folder a screen
app/sutradhar/               the screens and the API (`src/shared/base.ts` names the folder)
app/agent, oauth, .well-known  for connectors, at the root of Sutradhar's own address
```

A museum that has no repository yet (made on "New museum") has a manifest in `sd_museums.manifest`, edited on "Content types" (`PATCH /museums/:m { manifest, was }`), its records in `sd_values`, checks read from its manifest, and is read by visitors' programs through `/sutradhar/api/v1/museums/<id>`.

## Tables

| Table | Holds |
|---|---|
| `sd_museums` | id, name, craft, state (draft, building, live, closed), address, picture, manifest (null: from the file). `sort` is no longer read: it holds copies of an old order |
| `sd_openings` | the day a museum opened, where it is not known from its releases (`KNOWN` in `registry.ts`), and its place in the owners’ own order |
| `sd_grants` | pattern (address or @domain), museum (id or `*`), role, added by |
| `sd_people` | one row a mailbox (`boxOf`: Gmail's dots and plus are one): shown address, name, state (active, waiting, refused, suspended), their words, note, end, who added and decided |
| `sd_sessions` | which rows of the shared `sessions` are ours: person, way (google, password, link), browser, last seen, ended |
| `sd_links` | the hash of a link or word that works once: ask (15 minutes), invite (7 days), reset (30 minutes) |
| `sd_tries` | limits against guessing, by a hash of what is counted |
| `sd_outbox` | letters: address, kind, text (sealed, wiped once sent), state (waiting, sending, sent, refused, failed, late) |
| `sd_roles` | role, rights (json); seeded: owner, editor, curator, translator, viewer |
| `sd_changes` | id, museum, exhibition, collection, item, field path, before, after, op, state (proposed, draft, published, refused, undone), batch, base stamp, by person, by agent, job, at |
| `sd_batches` | a publication: number, note, by, planned for, at, what it held; put back = a new number |
| `sd_values` | values of the ledger (key = the line's id, scope as in `src/shared/reach.ts`), settings, rules, pages and types that have no place in the shared tables: museum, scope (`museum`, `room:<id>`, `*`; also `files`: notes on a file, `readings`: "read and right"), key, json |
| `sd_points` | walk and review: museum, room, verdict, kind, words, who mends, place, look, hour, quality, picture, state, job |
| `sd_walks` | rooms walked, by whom, verdict |
| `sd_jobs` | agent jobs: request, where, agent, state, steps, limits, cost |
| `sd_makes`, `sd_make_parts` | what a service makes for a museum: the texts a person agreed to with voice and price, and the pieces that have come, until the sound is whole |
| `sd_made` | of a file a machine made: company, model, voice, language, of which text of which record, its hash (so that a text changed since is seen), seconds, job |
| `sd_tasks` | tasks: title, who, due, column, link to a record or point |
| `sd_remarks`, `sd_named` | remarks of people on a record, task or point; whom each names, and whether they have read it |
| `sd_tokens` | connector grants: person, client, hash, scopes, last used, revoked |
| `sd_clients`, `sd_asks` | programs that registered, and their questions to be connected (ten minutes) |
| `sd_prefs` | a person's language, comfort, emails, saved views, the kind of content last used in each museum, how each list was last sorted and narrowed |
| `sd_checks`, `sd_stories` | results of long checks; what makers sent |
| `sd_keys`, `sd_spend`, `sd_runs` | a museum's own agent: its key (sealed with `SUTRADHAR_SEAL`) and the company it is from, what it cost, the conversation of a job in the form of the company it was begun with. What the agent reads goes to that company: Anthropic, Google, or OpenAI with `store: false`. OpenAI says that it keeps logs against misuse for up to 30 days and does not train on them |
| `sd_service_keys`, `sd_service_uses`, `sd_money` | keys of companies by museum, or `*` for all museums (a museum's own goes first), sealed; which company and model does which kind of work, and whether what makers and visitors said may be sent; how much may be spent in a month. `sd_keys` is the first building's: its key is sealed again and moved the first time it is asked for, and the row stays for a server that still runs the old program. Every paid call is a row of `sd_spend`, where the price is known before the call is made (`held`): then two at once cannot spend the same rupee, and a server that stops leaves it counted |
| `sd_person_keys`, `sd_person_money`, `sd_person_spend` | a person's own keys, sealed to them and the company; their limit for a month over all museums; what was paid with their keys, held beforehand in the same way. It lies apart from `sd_spend`, so that no sum of a museum's money has it in. `sd_runs.own` and `own` of a task in `sd_makes` say whether the person's key pays; `sd_runs.others`, in which round the conversation last read makers' or visitors' words |
| `sd_copies` | safety copies |
| `sd_read_keys`, `sd_hooks` | other systems: what may read, who is told |
| `sd_agent_hooks` | addresses that programs of agents have named for events: whose, of what, until when, how far told, the try under way; the word they are signed with, sealed |
| `sd_bin` | what was deleted, whole, until it is put back or an owner removes it for good |
| `sd_pace` | how fast the rooms are: a count for each museum, day, room, quality and class of milliseconds; nobody's visit |
| `sd_mailed` | until when somebody has had e-mails |
| `sd_log` | who did what (person, agent for person), museum, record, one line |

Publishing one batch is one transaction: lock the museum, check base stamps (409 with both versions when somebody else saved), run the gate on the whole result, write `content_items`,
`content_revisions`, `audit_log` and the `version` key exactly as the museum's own server does, and for stone also its numbered release. Then it is live.

## Roles and rights

`read, works, words, settings, types, figures, shop, publish, people`. The owner's addresses come from `MASTER_ADMIN_EMAILS`. The shared `access_list` is read as a floor (curator there = curator here, admin = editor) and never written.
At least one owner always remains; nobody can raise themselves.
Nobody comes in who is not on the roster (`rightsOf(…).admitted`: owner by the settings, a grant for the address or its domain, or the shared list): 403 `not_on_list` with the `address`, no session, no row in `users`. The same is asked at every request and for every token.
A bar goes before every grant: who is refused, suspended or past their end stays out, also when their domain or the shared list would let them in. Only the owners named in the settings cannot be barred. Nobody changes their own access, or that of somebody who may do more; one named owner of every museum always remains. A person who was turned away may ask (`POST /auth/ask`) with a word that only the proved address is given; at most 200 wait.

**Passwords** are the museums' own (`users.password_hash`, scrypt, the same format). At a museum anybody can make an account with any address, so a password counts here only when `email_verified` is 1; proving the address, by Google or by a link, first throws away the password and all sessions made before. Wrong ones wait longer and longer (per connection and address, per address, per connection), nobody is locked out for good, and an unknown address, a wrong password and an unproved account get one answer after the same work. Links stand after the `#`; only their hash is kept. After a change every other session ends, the museums' too, and a letter says so.

**The second step** (`second.ts`, tables `sd_second…`) is offered to everybody and forced on nobody: a code from an authenticator app after Google, a password or a link. Every way in ends in `enter`, which answers 401 `second_step` and leaves a cookie for ten minutes that is no session; `POST /auth/code` goes on. The key lies sealed with `SUTRADHAR_SEAL`, a code counts once, wrong ones wait longer and longer for the person, from wherever they come; ten recovery codes, kept as hashes, each open once and are not slowed for the person, so nobody can keep an owner out by guessing. Turning it off, or new recovery codes, needs a code and a sign-in of today. Only an owner of every museum can take somebody else's away, never that of an owner named in the settings. The museums' own sign-in does not know this step, and programs that were allowed before go on.

**Letters** (`letters.ts`, `post.ts`) are written down and sent in the answer's own time; what fails is tried again for some hours. Only what Amazon says at once is known: an address it refuses is shown on the roster, one that comes back later is not. An owner can also copy a link to pass on, only for somebody without a proved account.
Only a proved address (`users.email_verified`) has rights. `users.role` belongs to the museums and is never given here; it is taken away, with `manual_role`, when a Google account comes with another address. Accounts and sessions are the shared
tables; the cookie is Sutradhar's own (`sutradhar_session`). No `sd_` table has a foreign key to a shared one: it would put triggers on their table.
The seeded roles, each with all of the one before: viewer (read), translator (words), curator (works, figures), editor (settings, shop, publish), owner (types, people).
What a museum keeps for its admins (stone: lifting a hold) needs editor or owner here, which is the right `publish`; never for an agent.

## API (all under `/sutradhar/api`, JSON, errors `{ error, message, field? }`)

`GET /me` · `PATCH /me` · `GET /museums` · `POST /museums` · `GET|PATCH /museums/:m`

Museums stand everywhere with the one that opened last first, then those that have not opened, the newest first (`src/shared/order.ts`, for the server, the screen and the connector). `GET /museums?sort&down&state&craft&q` gives another order: `opened`, `name`, `changed` (the last change drafted or published here), `made`, `works`, `own`; without `down=1` the smallest, oldest or A first. What is not known is last both ways. The owners’ own order is `PATCH /museums/:m { place }`. A museum opens on the day it first goes live, or on the day `PATCH … { opened }` says.
How a list is sorted and narrowed stands in the address and is kept with the person (`prefs.lists`, `src/ui/lib/useList.ts`), but for the words typed; an address that says something goes first, and “As usual” takes it all back. Proved in `tests/server/order.test.ts`, `tests/ui/order.test.ts` and the scene `museums`.

Every other list takes `sort`, `down=1` and mostly `q` in the same way, and the connector's tools have the same arguments. Another `sort` than these is refused; what is not known is last both ways. Without `sort` each list stands as it always did.

| List | `sort` | Narrowed by |
|---|---|---|
| `…/records` | `title`, `changed`, `changedBy`, `room`, `stand`, `state`, the path of a field | type, room, state, `by` (who changed it last), empty, q |
| `…/files` | `name`, `made`, `size`, `kind` | kind, folder, unused, q |
| `…/changes` | `made`, `changed`, `name`, `by`, `kind`, `state` | state, job, mine, by, type, q |
| `…/batches` | `made` | state, by, q |
| `…/points` | `made`, `changed`, `by`, `room`, `kind`, `state` | room, state, mends, job, by, q |
| `…/tasks` | `name`, `made`, `changed`, `due`, `who`, `by` | column, who, q |
| `…/jobs` | `made`, `changed`, `name`, `by`, `state` | state, by, q |
| `…/stories` | `made`, `changed`, `name`, `length`, `state` | state, lang, q |
| `…/comments` | `made`, `name` | hidden, q |
| `…/prints` | `made`, `name`, `kind`, `state` | status, q |
| `…/enquiries` | `made`, `changed`, `name`, `kind`, `state` | state, q |
| `…/bin`, `…/trash` | `made` (when it was deleted), `name`, `by`, `kind` | the bin: kind |
| `/log` | `made` | museum, by, kind, id, agent, q |

A work keeps the time of its last change when the change is undone or the museum goes back to what its build brings. Works nobody has changed since they came with the build say “No change known” and stand last, whichever way round. When a work was first made is not kept by the museums, so works cannot be sorted by it. Proved in `tests/server/lists.test.ts` and the scenes `files`, `content-changed` and `tasks`.

`GET /museums/:m/manifest` · `GET /museums/:m/records?type&q&room&state&cursor` · `GET /museums/:m/records/:type/:id` (published, draft, where each value comes from)
`POST /museums/:m/changes` `{ edits: [{ type, id, path, value, base }], proposal? }` · `GET /museums/:m/changes?state` · `POST /museums/:m/changes/decide` `{ ids, take }` · `DELETE /museums/:m/changes/:id`

What has its day is no longer open: a draft in a planned publication carries `planned` (the time) in the list of changes, `?planned=0` leaves such drafts out, and `counts.drafts` of a museum does not count them. If something in a planned publication was changed or taken back afterwards, `GET /museums/:m/batches` gives it `overtaken: true` and the screen says at once that it will not go out as planned. A job for an outside program that waits becomes `running` with that program’s first proposals. Proved in `tests/server/publish.test.ts` and `tests/server/agents.test.ts`.

Works of one kind that have the same name carry `twin: { at, of }` in the list of records: the third of ten, counted by their ids over the whole kind, so a search, a room or an order does not change it. Proved in `tests/server/twins.test.ts`.

Content opens on the kind this person last used in this museum (`prefs.kinds`, `{ museum: type }`; `PATCH /me` changes only the museums it names). The first time it opens on the museum’s first kind if there are ten or more of it, else on the kind with most in it. Proved in `tests/server/system.test.ts`, `tests/ui/lines.test.ts` and the walks.
`POST /museums/:m/check` · `POST /museums/:m/publish` `{ ids, note, at?, digest }` · `GET /museums/:m/batches` · `POST /museums/:m/batches/:n/back` · `POST /museums/:m/build/back` `{ exhibition? }`
`GET /museums/:m/controls` (the ledger, `museums/<id>/control.json`, with what holds at a scope and where it comes from; a line is changed with `/changes`, type `value`, path = scope, and `sd_values` is written only by publishing) · `GET|PUT /museums/:m/values/:scope/:key` (only what no museum reads) · `GET|POST|PATCH /museums/:m/points` · `/walks` · `/tasks` · `/jobs` · `/files` · `/figures`. The screen Checks asks `/check` without `ids`; `{ quick: true }` leaves out what takes seconds, publishing never does.
`GET|POST|PATCH|DELETE /people` · `POST /people/add|decide|suspend|link` · `PATCH|DELETE /people/person` · `GET /people/history` · `GET|PATCH /roles` · `GET /search?q` · `GET /log`
`POST /agent` is the connector (MCP over streamable HTTP, versions 2026-07-28 and the older ones with `initialize`; OAuth 2.1 with PKCE, a program named by its
metadata address or by registration, sign-in by Google). `/oauth/authorize` → the screen `/connect/<id>` (`GET|POST /sutradhar/api/connect/:id`) → `/oauth/token`. Its tools call the same API with the same token, so the same rules hold. It also speaks the protocol's extensions, each only to a program that says it can: files, cards, tasks (`wait_for_person`: whether a person has decided, for a week; `src/server/agent/tasks.ts`), events (`events.ts`: proposals decided, points, jobs, publications, read out of `sd_log`, whose number is the place a program holds), skills (`kit/skills.ts`), and a question to the person with a link (`ask_for_file`). A program that asks for it hears each finished step of a tool that takes longer than a moment (`progress.ts`). `/agent/server-card` and `/.well-known/ai-catalog.json` say what there is before anybody connects. A connection can be kept to some museums, kinds of record and languages (`src/server/auth/limits.ts`: it narrows the rights themselves, so lists, search and the log are as narrow). An owner can make a helper, a program that works while nobody is there (`src/server/agent/helpers.ts`; OAuth client credentials, by a signed word or a secret): one museum, reading and proposing only, in the maker's name, ended with their right to decide about access. Before going back to a version from before `012_helpers`: `scripts/deploy/narrow.ts` (docs/GOING-LIVE.md, "Taking it back"). What directories ask: docs/LISTING.md. Public and read-only: `GET /v1/museums/:id` (a museum that is live; content only of one made here).
`GET /cron` with `Authorization: Bearer <CRON_SECRET>` does what is due, each part for itself and by one caller at a time: publishing, safety copies, deleting visitors' data past its days, telling other systems, e-mails, planned jobs, jobs of a museum's own agent that were cut off. A scheduler has to call it every few minutes. On somebody's own computer, with `SUTRADHAR_LOCAL=1`, the server does it by itself once a minute (`instrumentation.ts`), in its own database in `.data/` only; `npm run start` then never opens a server database. Signing in there is by Google: the dev sign-in stays outside production.
Stage 4: `GET /museums/:m/services` with `PUT|DELETE …/services/:service { key }`, `GET …/services/:service/models`, `PUT …/uses/:use`, `PUT …/money { limit }`, `GET …/spending`; the same without a museum, `/services`, for the key of all museums (who owns every museum); `/me/services` for one's own (below); `/museums/:m/key` is the first building's address for the same and goes once no screen asks it · `GET …/pace` and, for a museum's page, `POST /v1/museums/:id/pace { room, tier, ms }` (always 204; counts by day, room, quality and class of ms, nothing about the visit; at most a warning before publishing, since anybody can send numbers) · `POST …/preview` (the signed word of docs/MUSEUM-SIDE.md) · `GET|PUT …/rules` · `GET|POST|PUT …/copies`, `GET|DELETE …/copies/:id`, `POST …/copies/:id/back` · `GET|PUT …/visitors/keep`, `POST …/visitors/person` · `GET|POST|DELETE …/read-keys` · `GET|POST|DELETE …/hooks` · `GET /v1/museums/:id/records` with a read key · `GET|POST …/stories`, `/tell/:token` for makers.
Values: `POST …/controls/fill` (many at once: from another place or museum, from a preset, or given; drafts or proposals, what cannot be set is named), `GET …/controls/compare`, `GET|PUT|DELETE …/presets/:id`, and `POST /controls/fill` for several museums. “All museums” means a draft in each, checked and published by each museum's own rules; no row is written for `*`.
The spoken guide: `GET …/voices`, `POST …/voices/hear`, `POST …/make/estimate`, `POST …/make { …, most }` → a job, `GET …/guide`. A voice is chosen for each language by an owner (`PUT …/uses/guide { voices }`). Each piece is held in `sd_spend` before the company is asked; a refusal is given back, silence is counted. The sound comes into the library marked as made by a machine; where a record has a field for it (the stops of clay and hand block) it is a proposal, which a person hears and takes or refuses.
`GET|PUT …/house`: how this museum writes and its words (`sd_values`, scope `house`). The museum’s own agent and every translation is told it.
`POST …/make { kind: 'translate' }` (right `words`) makes proposals of the published words in other languages, marked `made` in `sd_changes`; what is there already is left alone unless `again`, and what waits or is being changed always. It writes nothing a visitor sees, so it also works in a museum that is only looked at.
`GET …/jobs/:id`: a job as a conversation (`talk`, `writing`, `plan`, how many of its changes wait, are drafts, went out, and why it stands still). `POST …/jobs/:id/say` goes on with the museum’s own agent, with all that was said; while it works, only the one it works for may speak, since it has that person’s rights. PATCH `paused` holds it and `waiting` lets it go on where it was; after `stopped`, `failed` or `proposed` it begins anew and is told what was said. A very long conversation also begins anew from what was said. `trial` on a new job: it reads and says what it would do, with a token that cannot propose; `say` with `trial: false` makes it real. `POST …/jobs/:id/undo` takes back all proposals and drafts of a job and stops it; what went out, or what somebody has built on since, stays and is named. Once a job is stopped, what an agent still sends for it is refused. The answer comes whole (`writing` is always null). Proved in `tests/server/talk.test.ts` with a stand-in; never tried with a real key.

A program may also have events sent to an address of its own (`events/subscribe` with `webhook`, `events/unsubscribe`; `src/server/agent/hooks.ts`). An owner opens this for a museum under System, For programmers; it is shut at first, and shutting it ends every address. The address has to answer a riddle before it gets anything. It must be `https`, by name, on the usual port, never a museum's or our own, and never lead into a private network: that is asked of the very address each call goes to, and no answer sends us on. What is sent is signed (Standard Webhooks, HMAC-SHA256; after a change of the word both hold for ten minutes) and comes in order, every five minutes. An event is tried four times, after 1, 4 and 10 minutes, then given up; after three given up in a row the address rests until the program asks again. A subscription lasts an hour if nothing is said, 5 minutes to 24 hours, never longer than the connection. Each sending asks again whether the owner allows it, the person sees the museum, and the program is connected. Proved in `tests/server/hooks.test.ts`; no real program has used it yet.

`GET|POST …/routines`, `PATCH|DELETE …/routines/:id` (`sd_routines`): jobs of the museum’s own agent that begin by themselves, every day, every week, on one day, or when a person made a point, a visitor wrote a comment, or something was published. For owners and editors after a fresh sign-in, each with a limit in rupees; done with the rights the person who saved it last has at that moment, else it does not begin and says why. The scheduler begins them, so they are as punctual as it is called; one that was missed comes once. An event tells only how many and which, never a visitor’s words, and a point made by an agent begins nothing. Proved in `tests/server/routines.test.ts`.

`GET|POST …/remarks?kind=&id=&type=&exhibition=`, `DELETE …/remarks/:id`: what people write to one another on a record, a task or a point. Everybody but a viewer writes; nothing is edited; one deletes one’s own, an owner anybody’s. It may name only people who can see this museum. `GET|PATCH /me/named`: what names me, in the museums I may see now, with the first 200 letters of each remark, and what I have read of it. An e-mail about it only for who has turned on `named`, and without the words. Agents neither read nor write any of it, and the log says only that there was a remark. In a museum that is only looked at remarks are possible: no visitor sees them. A task removed for good takes its remarks along. Proved in `tests/server/remarks.test.ts`.

`GET …/holds`, `PUT|DELETE …/holds/:type/:id?exhibition=` (`sd_holds`): “I take over”. Everybody but a viewer may take over a record; the person, or one who may publish, lets it go. While it is held, whatever an agent sends for it is a proposal, also from one that may write drafts, and no agent takes or refuses a proposal there. It is told so in the answer (`held`) and when it reads the record (`hold`). People go on as before. Proved in `tests/server/holds.test.ts`.

`POST …/make` with `kind: "describe"`: what the pictures of records show, written by a machine from the picture itself, in the museum’s first language. Only where there is no text, or where a machine wrote the one that stands and nobody changed it since (`again`); never over a person’s words, looked at again just before proposing. Always a proposal marked `made.how: "description"`. The picture (from the library or the museum’s own address, JPEG, PNG or WebP up to 7 MB) and the title of its record are sent. It is told to say only what can be seen: no name, maker, place, age or person. Counts in the money and the acts of the day’s limits below. Not for listings of the shop, which no machine may change. In what the museums ship today there are only four pictures without a text: the posters of films in Hand Block Printing. The objects of that museum with a printed cloth are left out, for the picture is the print and not the object. Proved in `tests/server/pictures.test.ts` with the company played; never tried with a real key.

The museum’s own agent is heard while it speaks: `GET …/jobs/:id` gives `writing`, all it has said so far, about a second old, from `sd_says` (`021_says`), which holds nothing once it is said. The pieces are only for the eye: the conversation, what is run and the cost come from the end of the stream alone, so an answer without its end is not used and nothing it asked for is done. A pause, a stop or “stop all agents” ends it within about a second in the middle; the job goes on later from the same question. What was cut off is counted: what was asked at the dearest price, and what had come. No company says on its pages what an answer costs that was cut off, and what the model only thought may be missing, so that figure is an estimate. Proved for all three companies in `tests/server/stream.test.ts`, on streams as their pages show them; never tried with a real key.

**Makers’ stories and consent.** Nothing of a story is kept before a consent is written down: who, when, for which uses, the very words agreed to, and who noted it (`sd_consents`, `022_consents`). The maker gives it on their own page (`POST /tell/consent`), or a person here notes what was told or signed (`POST …/invites/:id/consent`). Uses, each by itself: `listen` (a company’s computer may write down the recording; without it the sound never leaves us, and today nothing sends it), `site`, `translate`, `voice`, `agents`. Stories from before have none: people here hear them, and nobody works on them, places them or gives them to agents. The maker’s yes to the exact words is still needed besides.
The words of the maker’s page are in `src/shared/tell-words.ts`. The page is shut in every language, English too, until an owner has read exactly these words and allowed them (`GET …/tell-words`, `PUT|DELETE …/tell-words/:lang`, kept with the sum of the text in `sd_tell_words`); a change of a word shuts it again, a language without words there (today all but English and Hindi) has no page, and there is no other language in its place. While it is shut no link can be made (`words_unread`), and links that are out answer `shut`, but taking back always works. What is kept as agreed to is compared with what the page shows, to the letter, with the ticks.
Without a link, from the first day: an invite with `link: false` for what is told in person, in any language. A person notes the consent, keeps the recording or the written words (`POST …/invites/:id/stories`) and notes the maker’s answer to exactly these words (`POST …/stories/:id/answer`), with who noted it.
`POST …/stories/:id/put` puts the agreed words, letter by letter, into a record as a draft, and Sutradhar remembers the place. A summary is made with `stories: [their ids]` on `POST …/changes`; a picture or a text that came from a story is named with `POST …/stories/:id/places`.
Consent is taken back by the maker with the same link, also after it has ended (`DELETE /tell/stories/:id`, or all: `DELETE /tell/consent`), or by a person here for them (`DELETE …/stories/:id/consent`). At once: sound and text are deleted, also from the bin; drafts and proposals with the words are gone; agents see the words nowhere; conversations of the museum’s own agent that held them stop and forget them. What stands on the site, with its translations and recordings, is an urgent task for everyone who may publish (`takeOff` on the museum’s card, `GET …/stories/off`): one press (`POST …/stories/off`) publishes only the emptying of those places, through all checks. Any other publication takes them along, unless the museum’s own check refuses the record without them. Where the museum cannot do without a value, what stood there before the story comes back; where nothing did, the press is refused and says what is missing. The press also passes the lock of a museum that can only be looked at: it takes nothing from the request, writes to the letter what stood there without these words (not what the museum’s own studio has begun and not published), asks all checks, and writes its own line in the history. For such a museum, whose site is not tied to Sutradhar yet, it does not say “done” but asks the person to look at the site, and the task stays open until somebody who may publish confirms there that the words are gone (`POST …/stories/:id/confirm`; person and time stand in the history, `sd_site_checks`, `023_site_checks`). Beside it stands what Sutradhar found itself (`POST …/stories/:id/look`, and once an hour): it asks the site, as any visitor would, for the texts it gives out (`/api/content`, `/api/stone/content`, `/api/market`, `/api/artisans`, `/api/exhibitions`) and says “found” with the address and the place, “gone”, or “unread” when a part of it could not be read. That look closes nothing, and the history says what it found when the person confirmed. It has only been tried against stand-ins, never against a real site; metal has no address yet, so there it is always “unread”; pictures and text built into a site are not seen by it. In an open museum nobody has to confirm. Where there is no way to a museum at all it says so and whom to ask. Recordings made from it, and pictures a person has tied to it, are named, to be put in the bin; until they are deleted there, whoever has their address can open them. The urgent task is seen by whoever opens Sutradhar; nobody is written to.
In the same moment the words leave everything that is kept (`src/server/museum/erase.ts`): earlier versions, publications, safety copies, the bin, tasks, remarks, the log, jobs and kept answers; files taken out for a day are deleted. In our own tables “A story stood here. It was taken back on … by …” takes their place, for owners too, and such a version has no “Put back”. In what the museum keeps itself (`content_revisions`, `market_revisions`, the releases that are not on show) nothing stands there any more, since its own studio may bring such a version back; this also passes the lock of a museum that can only be looked at, with its own line in the history. What still stands on the site when somebody presses is cleaned out of the history by that press. Restoring and going back to a safety copy leave the words out: that place keeps what stands there now. That note can never be published. Of the words only sums of every eight in a row are kept, to know them again. Copies made by hand are found by these as “may be from this story”; a person says yes or no.
What it cannot do: a copy of fewer than eight words in a row, or in words of one’s own, is not found. Copies of the whole database that its provider makes, files somebody has downloaded, and programs from outside that have read the words before are not changed by us. A machine that writes down recordings is not built. No native reader’s check of the Hindi words is recorded yet; the owner’s reading is there for that. Proved in `tests/server/consent.test.ts` and, for all four museums, in `walls.test.ts`.

`GET|PUT …/agent/people`: who may use what the museum pays for: its own agent, translations by a machine, voices, descriptions of pictures. Owners, editors and curators may; a translator only when an owner has ticked them by name, each with one limit of rupees a month for all of it (`sd_agent_people`; counted by who asked, `sd_spend.person`); a viewer never. Asked when a job begins, when somebody goes on with one and before every turn or call, so a tick taken away stops what is under way; with a role goes its tick. With a key of their own a translator needs no tick for what it pays. Beside the tick a role is needed as before: whoever may write words has them translated, whoever may write works has them spoken or described. Translations written by hand need no tick.

**Keys of a person's own** (`mine.ts`; the choice in `services.ts`, the money in `money.ts`): `GET /me/services`, `PUT|DELETE /me/services/:service { key }`, `PUT /me/services/money { limit }`. Always of the person who is signed in, never for agents, every write after a fresh sign-in, the key tried at the company first. For owners, editors, curators and translators of any museum; who only looks can start nothing and is refused.

- *Which key.* What a person starts goes with their own key, then the museum's, then the one for all. Among their own the company the museum uses goes first, with its model; else the first of theirs that can do the work, with the model we suggest. Voices stay those the museum chose; each is paid by the person if they have a key from its company, and an owner may look at voices, hear them and choose them with a key of their own where the museum has none. Planned jobs always go with the museum's key.
- *Who pays is written down with the work* and holds until a person lets it go on; then it is decided anew for that person, and the job says so when the key is another. A key that is refused, without credit, over its limit or gone stops the work and says so. The museum is never charged instead. Work on records or pictures begun with one company is not carried on with another: one asks for it anew.
- *Money.* What is paid so counts against the person's own limit alone. Without one nothing begins. The month of the museum and of all museums and the rupees of a day (`…/agent/limits`) neither hold it back nor count it; the acts of a day, kinds, languages, areas and the stop hold whoever pays. `GET …/spending` has it as one sum, `byPeople`, without names and not in `total`.
- *Words of makers and visitors.* The owner's leave is for the company the museum uses. If a person's key leads to another, or the museum has no key at all, these words stay withheld (`UseState.withheld` says why): the agent lacks those tools and the list of jobs, a conversation that has read such words begins anew without them and without what was answered from them, and no recording is sent.
- *Erasing.* Taking a person off the list, or their last role, deletes their keys and their limit; so does the scheduler for accounts that are gone. What was paid stays counted. Somebody suspended keeps theirs and cannot use them. Setting or removing a key is not in the log, which owners read.

The museum’s own agent sees its own museum alone, whoever asks: its key itself is kept to it. `{ own: true, wide: true }` asks about all museums. Only an owner of every museum can, it only looks and answers, and nobody but owners of every museum finds the job, its words or its answer; the log and the bill say only that it was asked. It stands in the table under `*`, with its home beside, so that nothing that asks for one museum’s jobs can find it.

`GET|PUT …/agent/limits`: what the museum’s own agent is kept to beside the month’s money: rupees a day, acts a day, kinds of record, languages, areas of the ledger. With areas it changes only the lines of these areas; what the ledger does not list stays shut unless its kind is chosen too. An owner sets it after a fresh sign-in; no agent can read or change it. An act is one change, or one taken back, one point, task or the like; a change that is refused is not counted (`sd_acts`). When the day’s money is used up its job is paused and goes on where it was when a person lets it; what a turn costs is known only afterwards, so the last turn, or several jobs at once, may go over. A new limit holds at once, also for a job at work. The day begins at midnight in India. Proved in `tests/server/limits.test.ts`. The spoken guide, translation and connected programs are not under it: the first two have their price and limit for each job, the others what is chosen when they are connected.

`GET|POST|PATCH …/links` (`sd_link_checks`, `sd_links_seen`): do the links in the texts still lead somewhere? A person starts it, or a planned job (`does: "links"`), which asks no company. Only addresses that stand in published records or in drafts of people are called; one that an agent has drafted is named but not called before a person has published it. Only https on its own port, by name, without a password; the name is resolved once, the call goes to the address that was judged, and nothing private, local or link-local is called, looked at anew at every step a site leads on (at most five). HEAD, and where that is not a yes, a GET whose answer is not read; five seconds; no cookie, no key; one question a second to a host over all museums. Only 404 and 410 are “dead”; no answer is “none”. The last check is kept. “Stop all agents” does not hold it, since no agent takes part. Proved in `tests/server/links.test.ts`, never tried against the open net.

`GET|PUT …/stop`, and `/stop` for all museums: one button that holds every agent. An agent may still look; a write answers 409 `stopped`, nothing paid begins, and work under way waits where it is. Whoever works in a museum may stop; an owner lets them go on.
`GET …/bin`, `POST …/bin/:id/restore`, `POST …/bin/:id/gone` (see “The bin”).
Publishing answers 202 with `checking` when the museum's checks take long; the publication is then followed in `GET …/batches`.

Also: `GET /auth/options`, `POST /auth/google|password|forgot|link|link/password|ask|dev|signout`, `POST /auth/code`, `GET /me/ways`, `POST /me/second`, `POST /me/second/confirm|codes|off`, `POST /people/second/off`, `PUT /me/password`, `GET /me/sessions`, `DELETE /me/sessions/:id`, `GET /museums/:m/history|trash|comments|prints|enquiries|readings`, `GET|DELETE /connections`.
Every answer and body is typed in `src/shared/types.ts`; its last part, `Api`, lists the addresses. Every route is one entry in `src/server/api/routes.ts` that states the right it needs,
what agents may do with it and which rows it writes; `src/server/api/handle.ts` enforces that in one place.
`base` is the stamp of a record as it was loaded; an edit gives it back, and "new" makes a record.
A server database is opened only in production or with `SUTRADHAR_USE_DATABASE=1`; otherwise PGlite in `.data/`, whatever `.env.local` says.
A new one there holds a few samples, or, with `SUTRADHAR_LOCAL_CONTENT=real`, what the museums’ own builds bring (`museums/<id>/content.json`), never what curators changed in the live database.

## Museum side

### Doors: Sutradhar inside every museum's website

One Sutradhar, one deployment, one database, two kinds of door: its own address, where `/` leads to `/sutradhar`, and `/sutradhar` on every museum's site. The museum rewrites `/sutradhar` and, by a rule of its own, `/sutradhar/:path+` to Sutradhar's address, path unchanged.

- Everything lies under `/sutradhar`: pages, API, and Next's files through `assetPrefix`. It is a folder and not `basePath`, because `/agent`, `/oauth/*` and the two `/.well-known` addresses must stay at the root, on Sutradhar's own address only; museums do not pass those on.
- `SUTRADHAR_DOORS="stone=https://…, clay=https://…"` names each museum's address, `SUTRADHAR_ADDRESS` its own. A change (anything but GET) is taken only when `Origin` is one of exactly these or the address the request came to. And only when `Sec-Fetch-Site`, where the browser sends it, says `same-origin`: a page at one door cannot send to another door or to our own address. No patterns; `X-Forwarded-Host` and `Forwarded` are never read.
- `GET /auth/options` answers `doors` and `address`. A page opened at a museum's address opens in that museum. Rights never depend on the door.
- Sign-in: the same Google client. Its allowed origins must hold every door and Sutradhar's own address. The cookie `sutradhar_session` is host only, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/sutradhar`: one sign-in for each address. The museum's own cookies come along with a request and are never read, logged or answered.
- Every answer of the API is `private, no-store`.
- One answer from Google opens one session, and it may be ten minutes old at most: an answer that was kept does not count as a sign-in of now.

**What a shared origin means.** A script running on a museum's page has the same origin as Sutradhar there. It can call the API with the cookie of somebody signed in at that address, although it cannot read the cookie; `Path` is no wall. So a hole in a museum's page is a hole into Sutradhar with that person's rights. Against this: the list of fresh sign-ins below; what is published is in the log and can be put back; museums should load no scripts of others and have a tight Content-Security-Policy. Who wants none of this uses Sutradhar's own address, where no museum's script runs.

**Fresh sign-ins.** These need a sign-in of the last 12 hours, with Google or a password, at every door and at our own address; an older one gets 401 `sign_in_again`, the screen asks, and goes on where it was:

| What | Why |
|---|---|
| People and roles, one's own password; answering an agent's question to be connected, ending a connection | gives others power, or takes it |
| Keys of companies, who does what with them, the limit of a month; read keys, hooks | keys, and where news goes |
| Publishing, planning it, putting an older state back | reaches visitors |
| A job for the museum's own agent, and beginning one again; which translators may ask it | costs money |
| Making a museum, its address, state and description | decides which address drafts are shown at |
| Rules before publishing, the plan of the safety copies, how long visitors' data is kept | would take the safeguards away |
| Taking out or erasing one visitor's data; removing something from the bin for good | personal, or cannot be undone |

Not behind it, and why: drafts, proposals, tasks, points, files and notes reach no visitor before somebody publishes; deleting only puts into the bin; hiding or deleting a comment, a print or an enquiry acts at once but can be undone; calling a planned publication off only keeps things as they are; signing browsers out must always be easy. What this cannot do: within those 12 hours a script on a museum's page can do all that the person can, and it can read what the person can read at any time.

### Moving things

| Museum | What can be moved | Who checks |
|---|---|---|
| Stone | A work goes to another stand (`slot`), is turned (`turn`), and has its `mount` and `height`. Two works change places in one request, since the museum is checked with all of it together | Its own checks: a stand holds one work, and the stand must exist |
| Clay, hand block | An object has a `position`, `rotationDeg`, `zone` and `footprint` of its own; a work has a placement on a wall | The museum's own checks, and Sutradhar's (`src/server/museum/place.ts`): what is moved stays in its room, out of the walls, and leaves 1.2 m free in a door. Judged against where it stood, because many things hang in a wall on purpose |

**Not possible from here:** moving, turning or adding a *stand* of the stone museum. Its stands are built into the rooms and their baked light, so that is a release of the museum. **Not checked:** whether a thing stands in another thing; a preview shows that.

### The bin

What is deleted goes into the bin (`sd_bin`: the rows whole, as Postgres writes them) and can be put back by whoever may delete it: files and pictures in tiles, exhibitions with their works, stories, tasks, safety copies, comments, prints, enquiries. A deleted record of an exhibition stays in its museum's own history and is put back from "Taken away". For good it goes only by the owner role, after a fresh sign-in, and with its title given back (`POST …/bin/:id/gone { title }`); a file that is still used, or used by an exhibition in the bin, is refused. Tiles are counted out of their description, since we may not list a bucket. An exhibition's history and figures stay in their tables until then. The exhibition a museum was built with can be hidden, not deleted, as in its studio. An object that a museum puts up itself (`museums/<id>/puts-up.json`) cannot be deleted: the museum would show it again.
Without the bin: what a visitor or a maker takes back or asks to be erased, comments past the days an owner has set, and old automatic safety copies. Keys, hooks, connections, links and people's access are not kept things: they end, and are made anew.

**Files are looked at.** A file is taken only when its first bytes are what its name says. Whoever uploads holds a signed address for a quarter of an hour, and only they can finish what they began, in the museum they began it in; so the file is first copied to a place nobody else can write to, and looked at there; its final name is therefore not the one of the upload.

**Size and time.** A rewrite has the host's limits for both. Files go straight to the bucket by a signed address, never through the door (the bucket's CORS must allow every door), and long checks and agents are jobs that are followed.

### Three small additions to a museum

Old studios stay. These make the rest work, and are released in all four museums (docs/MUSEUM-SIDE.md):
reading `sd_values` it declares; `?preview=<signed>` for drafts; `?review` (picture, place and look sent to Sutradhar's window by `postMessage`, exact origin only).

## Where everything is on the screen
Six places and the settings stand in the rail; the pages of a place are its tabs (`src/ui/lib/places.ts`). No address has changed: a page's old link still opens it. `Ctrl K` finds places, records and acts; `g` and a letter go to a page.

| Before, in the list of sixteen | Now | Address under `/m/<museum>/` |
| --- | --- | --- |
| Today | Today | `today` |
| Content | Museum, Content (pictures, table, plan) | `content`; the whole editor: `edit/<type>/<id>` |
| Rooms and plan | Museum, Rooms | `plan` |
| Walks and films | Museum, Walks | `films` |
| Files | Museum, Files | `files` |
| Behaviour | Museum, Behaviour, where a museum has any | `behaviour` |
| Pages and look | Museum, Look | `look` |
| Languages | Museum, Languages | `languages` |
| (new) | Museum, Everything, where a museum has a ledger | `everything` |
| Walk and review | Review, Points | `review` |
| Tasks | Review, Tasks | `tasks` |
| Checks | Review, Checks; also “Check” in the tray | `checks` |
| Stories from makers | Review, Stories | `stories`, `consent` |
| Agents | Agents; also beside every page with `Ctrl J` | `agents` |
| Publishing | Publish; also in the tray | `publishing` |
| Visitors | Visitors (figures, comments, prints, enquiries) | `visitors` |
| Settings | Settings | `settings` |
| Content types | Settings, Types | `types` |
| People and access | Settings, People | `people` |
| Connections | Settings, Connections (agents, helpers, services and their keys) | `connections` |
| System | Settings, System (copies, visitors' data, other systems, the log) | `system` |

What moved inside a page:

| Before | Now |
| --- | --- |
| Content, "More to do", "Columns of the table" | The button "Columns" above the table; the order of the columns is drawn there too, their width at the edge of each heading |
| Content, "Type in the table": a field in every cell | The same button: a sheet. A press chooses a cell, typing writes in it, Enter and Tab go on, Shift chooses several, copy and paste go to and from a spreadsheet, `Ctrl Z` takes the last back. The way into a record is at the end of its line |
| Publishing, "What is planned": a small month and a list | One month or week with the entries in their days; a press opens one |
| (new) | Languages, "How this museum writes": its manner and its words |
| (new) | Languages, "Translate many" and "Have it translated"; Content, "Have them translated" for chosen records. The proposals are read and taken under Agents |
| Connections, "Connect your agent": the steps for Claude and ChatGPT, open on the page | Connections, the buttons "Connect Claude" and "Connect ChatGPT": address, steps, the way there |
| Connections, "What agents may do for you" | In the same two dialogs, under the steps |
| Everything: a long text was only shown in its line | A field of three lines, typed in there; the whole text in the panel |
| (new) | Agents, "Try it first"; under a job "Say more", "Pause", "Go on", "Do it for real", "Take back all of this"; the same beside every page with "Talk" |
| (new) | Agents, "Planned jobs": jobs that begin by themselves |
| (new) | Your account, "Your own keys": a key for each company that only this person uses, with one limit; Connections says for each use who pays |
| (new) | System, "Who did what": "Person" shows what one of them did |
| (new) | The letters `n`, `u` and `c` press "New", "Undo" and "Check" where the page has them; the list with `?` |

## In the plan and not built

One list, for the whole of Sutradhar. Whoever builds or proves one takes it out of here. "Hidden" means that no screen shows it (rule 5).

| What | How it stands | What it needs |
|---|---|---|
| "No room became slower" | Built on both sides: stone, clay and hand block measure one visit in ten and send it. The rule can be chosen in a museum as soon as measurements have come from it; until then it cannot be chosen | Visits, and a look at the first numbers |
| Agents with a museum's own key | Proved with stand-ins for Anthropic, OpenAI and Google. No real key was ever used; prices are typed in and must be looked at when a company changes them | A trial with a real key and a small limit |
| The connector in a real program | Proved with the protocol's official client, old and new, never with a real Claude or ChatGPT. The same for helpers: no real program has ever worked as one | The owner’s own sign-in: Settings, Connections, "Connect Claude" |
| `compare_controls` and `copy_controls` on the server's own `controls/compare` and `controls/fill` | They work, by code of their own in `src/server/agent/kit/controls.ts` | To be built on those two addresses, so that there is one way |
| The spoken guide (ElevenLabs, Sarvam) | Proved with stand-ins that answer as the companies' pages say (25 December 2026). No real key was ever used and no real voice heard. Prices are typed in, without tax. It is proposed where a museum plays it: at the stops of clay and hand block, for a work (`works.spoken`), and in stone and metal for a room (`rooms.spoken`: “Everything”, “Recording of what is told about a room”) | A trial with a real key, a small limit and one text |
| Gemini as a voice of the guide | Left out. It answers with sound that is not packed (WAV) and is paid by tokens, while everything here joins, stores and prices MP3 by the letter; there is nothing here that packs sound | Something that makes MP3 on the server, and a price by tokens |
| Writing down a maker’s recording by a machine (`listen`) | Built with ElevenLabs only (`src/server/agent/heard.ts`), proved with a stand-in; no real voice was ever sent. Shut until an owner allows it for the museum (`sd_service_uses`, `listen`), and only for a maker who agreed to that use. The words are answered, not stored: a person corrects them and keeps them | A trial with a real key and a recording made for it; Sarvam’s direct way takes only 30 seconds |
| Translation by a machine | Proved with stand-ins for Sarvam and Anthropic; no real key was ever used and no real translation read. Sarvam knows no glossary: the museum’s words are looked for afterwards, and those missing are named in the proposal. A model gets the glossary, and is checked in the same way. Its estimate is the most it can cost, far above the usual price | A trial with a real key, and somebody who reads each language |
| Sound effects by a service | Built with ElevenLabs only, 30 seconds at most, proved with a stand-in. The sound lies in the library, marked as made by a machine | A trial with a real key |
| Questions to the person with a form inside the program | Not built: a form would ask what the conversation can ask | A tool that needs it |
| Moving, turning or adding a stand in stone | Not possible from here | A release of that museum |
| Whether a thing that is moved stands in another thing | Not looked at | The sizes of all things in the manifest |
| Deleting a museum's record for good | It is taken away and stays in the museum's own history | A decision: it would write into the museums' history |
| Behaviour: rules of one's own (who, when, what happens); games: which, how hard, what they give | Hidden | Museums that read them |
| Lines of the ledger, `docs/CONTROL.md`, that cannot be changed | 19 in clay, 17 in hand block, 30 in stone, 32 in metal, each with its reason there. Some lines still want a further reach (a room, an hour, a language): 15 in clay, 7 in hand block, 3 in metal | Whoever wants one of them; after each release of a museum `scripts/museums/ledger.mjs … --released <commit>` (docs/MUSEUM-SIDE.md) |
| Shop: open or closed, paying online, currency, where orders go | Hidden | The same; paying needs a company for payments |
| Pages and look: parts of a page and their order, corners, letters of titles, the pages About, Visit, Shop and Page not found | Hidden | The same |
| Checks: contrast, buttons without a name | Hidden | A browser in the museums' own checks |
| The most important place of a picture | Kept by the server, hidden | Museums that read it |
| Walks and films: the museum's own picture while playing; tracks for voice, sound and hour | Hidden | Museums that can play a walk inside our window |
| Versions of a museum: a preview for chosen people, a copy to work in | Hidden | A decision about where such a copy runs |
| Adding a type or a field, or importing a plan, in a museum with its own program | Hidden; there for museums made here | A release of that museum |

Not a gap: the choices about e-mail do not show on a server that sends none.

### Known and left as it is

Looked at in the review of December 2026 and left: each is small, or its cure would cost more than it brings.

- A direct link to a file of the library works for 75 minutes, and the word that shows drafts in a museum up to 55 minutes after its person was removed.
- The limit on many tries takes the place from the first entry of `x-forwarded-for` (`src/server/auth/door.ts`), and counts in each server process for itself.
- A `.gltf` may name files elsewhere, and a file field takes any https address (`src/server/museum/plain.ts`); the museums' own gates decide what they load.
- Whoever only looks sees the last four signs of a company's key and who set it.
- The talk of an older job over all museums may still quote another museum.
- A translator with the right to settings can plan a job that is refused when it starts.
- A translator's yes for what the museum pays for stays when their role changes through the museum's own list or a domain. It counts only while they are a translator.

## Order

1. Ground: database, sign-in, grants, museums, manifests and gates, shell. 2. Content, editor, publishing, history, languages, files, people, account.
3. Walk and review, agents, connector, tasks, checks. 4. Plan, walks and films, behaviour, look, settings, types, new museum, visitors, system, phone. Each stage is a CMS that works. All four are built.
