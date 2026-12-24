# Sutradhar: how it is built

One CMS for every museum, present and future. The design is in `design/` (one file a screen); it is the minimum, not a sketch.
This file is the contract between the parts. Change it first, then the code.

## Rules that are never bent

1. **Every query names the museum.** `site` defaults to `hand-block` in the shared tables, so a forgotten `site` writes into the wrong museum.
   All access goes through `src/server/museum/*`, whose functions take a museum id first. Tests write as one museum and prove the others' rows byte-equal.
2. **Nothing that exists is altered.** Sutradhar adds tables beginning `sd_`, tracked in `sd_migrations`. It never changes a shared table, a check, or a row in `_museum_migrations`.
   The museums' own studios go on working beside it.
3. **A museum's own gate decides.** What a museum's studio refuses, Sutradhar refuses, with the museum's own code (`museums/<id>/gate.mjs`, generated from its repository).
4. **Nobody sees a change before it is published**, in any museum. Edits are rows in `sd_changes`; publishing writes them.
5. **No dead knobs.** A setting the manifest does not say the museum reads is shown as "Not read by this museum yet" and cannot be mistaken for working.
6. **Agents can do what people can, except four things:** publish, delete for good, money, access. The server refuses these for agent tokens, whatever the screen shows.
   Text from visitors and makers is marked as untrusted when an agent reads it.
7. **Secrets are never stored in the database, shown, or logged.** Model keys live in the environment or the parameter store; the CMS stores only that one is set.
8. A screen counts as done when its control changes what it says it changes and a test proves it. Until then it says so.

## Stack

Next.js 16.5 (App Router), React 19, TypeScript, plain CSS with tokens, `pg`, `jose`, `zod`. Node 24. Development and tests use PGlite, so there is one SQL dialect. Port 3400.
Read `node_modules/next/dist/docs/` before writing Next code. No visual framework. Font: Hanken Grotesk and Noto, self-hosted.

## Shape

```
museums/<id>/manifest.json   what a museum is: types, fields, rooms, stands, tour, settings it really reads, addresses
museums/<id>/gate.mjs        its own checks, bundled, pure (no network, no database, no DOM)
scripts/museums/make.mjs     makes both from a museum's repository; the same input gives the same bytes
src/server/db                pool, PGlite, migrations (sd_migrations)
src/server/auth              Google sign-in, shared users and sessions, grants, agent tokens
src/server/museum            read, change, publish, history, files, visitors, for any museum
src/server/agent             connector (MCP), jobs, the museum's own key
src/ui                       shell, controls, one folder a screen
app/                         routes only; they call src/
```

A museum that has no repository yet (made on "New museum") has a manifest in `sd_museums.manifest`, edited on "Content types" (`PATCH /museums/:m { manifest, was }`), its records in `sd_values`, checks read from its manifest, and is read by visitors' programs through `/api/v1/museums/<id>`.

## Tables

| Table | Holds |
|---|---|
| `sd_museums` | id, name, craft, state (draft, building, live, closed), address, picture, manifest (null: from the file), sort |
| `sd_grants` | pattern (address or @domain), museum (id or `*`), role, added by |
| `sd_roles` | role, rights (json); seeded: owner, editor, curator, translator, viewer |
| `sd_changes` | id, museum, exhibition, collection, item, field path, before, after, op, state (proposed, draft, published, refused, undone), batch, base stamp, by person, by agent, job, at |
| `sd_batches` | a publication: number, note, by, planned for, at, what it held; put back = a new number |
| `sd_values` | settings, rules, pages and types that have no place in the shared tables: museum, scope (`museum`, `room:<id>`, `*`; also `files`: notes on a file, `readings`: "read and right"), key, json |
| `sd_points` | walk and review: museum, room, verdict, kind, words, who mends, place, look, hour, quality, picture, state, job |
| `sd_walks` | rooms walked, by whom, verdict |
| `sd_jobs` | agent jobs: request, where, agent, state, steps, limits, cost |
| `sd_tasks` | tasks: title, who, due, column, link to a record or point |
| `sd_tokens` | connector grants: person, client, hash, scopes, last used, revoked |
| `sd_clients`, `sd_asks` | programs that registered, and their questions to be connected (ten minutes) |
| `sd_prefs` | a person's language, comfort, emails |
| `sd_log` | who did what (person, agent for person), museum, record, one line |

Publishing one batch is one transaction: lock the museum, check base stamps (409 with both versions when somebody else saved), run the gate on the whole result, write `content_items`,
`content_revisions`, `audit_log` and the `version` key exactly as the museum's own server does, and for stone also its numbered release. Then it is live.

## Roles and rights

`read, works, words, settings, types, figures, shop, publish, people`. The owner's addresses come from `MASTER_ADMIN_EMAILS`. The shared `access_list` is read as a floor (curator there = curator here, admin = editor) and never written.
At least one owner always remains; nobody can raise themselves.
Only a proved address (`users.email_verified`) has rights. `users.role` belongs to the museums and is never written here. Accounts and sessions are the shared
tables; the cookie is Sutradhar's own (`sutradhar_session`). No `sd_` table has a foreign key to a shared one: it would put triggers on their table.
The seeded roles, each with all of the one before: viewer (read), translator (words), curator (works, figures), editor (settings, shop, publish), owner (types, people).
What a museum keeps for its admins (stone: lifting a hold) needs editor or owner here, which is the right `publish`; never for an agent.

## API (all under `/api`, JSON, errors `{ error, message, field? }`)

`GET /me` · `PATCH /me` · `GET /museums` · `POST /museums` · `GET|PATCH /museums/:m`
`GET /museums/:m/manifest` · `GET /museums/:m/records?type&q&room&state&cursor` · `GET /museums/:m/records/:type/:id` (published, draft, where each value comes from)
`POST /museums/:m/changes` `{ edits: [{ type, id, path, value, base }], proposal? }` · `GET /museums/:m/changes?state` · `POST /museums/:m/changes/decide` `{ ids, take }` · `DELETE /museums/:m/changes/:id`
`POST /museums/:m/check` · `POST /museums/:m/publish` `{ ids, note, at?, digest }` · `GET /museums/:m/batches` · `POST /museums/:m/batches/:n/back`
`GET|PUT /museums/:m/values/:scope/:key` · `GET|POST|PATCH /museums/:m/points` · `/walks` · `/tasks` · `/jobs` · `/files` · `/figures`. The screen Checks asks `/check` without `ids`; `{ quick: true }` leaves out what takes seconds, publishing never does.
`GET|POST|PATCH|DELETE /people` · `GET|PATCH /roles` · `GET /search?q` · `GET /log`
`POST /agent` is the connector (MCP over streamable HTTP, versions 2026-07-28 and the older ones with `initialize`; OAuth 2.1 with PKCE, a program named by its
metadata address or by registration, sign-in by Google). `/oauth/authorize` → the screen `/connect/<id>` (`GET|POST /api/connect/:id`) → `/oauth/token`. Its tools call the same API with the same token, so the same rules hold. Public and read-only: `GET /v1/museums/:id` (a museum that is live; content only of one made here).
`GET /cron` with `Authorization: Bearer <CRON_SECRET>` publishes what is due: a scheduler has to call it every few minutes.

Also: `GET /auth/options`, `POST /auth/google|dev|signout`, `GET /me/sessions`, `DELETE /me/sessions/:id`, `GET /museums/:m/history|trash|comments|prints|enquiries|readings`, `GET|DELETE /connections`.
Every answer and body is typed in `src/shared/types.ts`; its last part, `Api`, lists the addresses. Every route is one entry in `src/server/api/routes.ts` that states the right it needs,
what agents may do with it and which rows it writes; `src/server/api/handle.ts` enforces that in one place.
`base` is the stamp of a record as it was loaded; an edit gives it back, and "new" makes a record.
A server database is opened only in production or with `SUTRADHAR_USE_DATABASE=1`; otherwise PGlite in `.data/`, whatever `.env.local` says.

## Museum side

Old studios stay. Three small additions to a museum make the rest work, each on its own branch and released only with that museum's next release:
reading `sd_values` it declares; `?preview=<signed>` for drafts; `?review` (picture, place and look sent to Sutradhar's window by `postMessage`, exact origin only).

## Order

1. Ground: database, sign-in, grants, museums, manifests and gates, shell. 2. Content, editor, publishing, history, languages, files, people, account.
3. Walk and review, agents, connector, tasks, checks. 4. Plan, walks and films, behaviour, look, settings, types, new museum, visitors, system, phone. Each stage is a CMS that works.
