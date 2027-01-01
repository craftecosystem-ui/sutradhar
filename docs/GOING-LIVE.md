# Going live

Sutradhar is live since 25 December 2026. This says how a release is made, how a museum is opened, how all of it is taken back, and what a first day needs, for whoever sets it up anew.

One Vercel project, one shared database, the museums' own bucket. Nothing deploys by itself: a push only runs the checks. All commands from this folder, linked to the project, with `aws` and `vercel` signed in. No script prints a value.

## Each release

1. **One commit** of `main` with `checks` green: types, lint, tests (`tests/server/attacks.test.ts` among them) in PGlite and in Postgres 17.6, build, doors.
2. **The tables first:** `node scripts/deploy/with-live.mjs migrate`. By hand, never by the running site. It runs what has come since the last time and says so; a second run says "Nothing to do". The newest is `028` (`src/server/db/migrations.ts`; there is no `008` and no `025`). The running version goes on with the new tables; the new version may not stand without them.
   - They make and extend only tables named `sd_…`; `strayStatement` (`src/server/db/migrate.ts`) refuses any other statement before it runs. No foreign key to a museum's table, so no trigger on one.
   - They lie in the schema `public` beside the museums' tables, **not in a schema of their own**. Row security is on with no policy: Supabase's public API gives nothing of them.
   - No museum's table is altered. The running site does write rows in them: `users` and `sessions` at a sign-in; content, makers, exhibitions, files, comments, prints, enquiries, history and audit when somebody publishes or moderates.
3. **Deploy to production.**
4. **Try, as an owner:** sign in; every museum opens; a draft in one; "Check" on it (this proves that the museums' own checks are in the package); take the draft back.
5. **The clock.** `vercel.json` has Vercel ask `/sutradhar/api/cron` every five minutes. Vercel's list of cron runs must show 200.

## Settings

`node scripts/deploy/settings.mjs NAME=value`, then `--check`, then deploy again: a running deployment keeps its old settings. What each one means: `.env.example`.

| | Names |
|---|---|
| Made once, at random | `SUTRADHAR_SEAL` (never changed: every key kept in the database is locked with it), `CRON_SECRET`, `SUTRADHAR_PREVIEW_SECRET` (the museums have the same one) |
| From the museums' stores | `DATABASE_URL`, `DATABASE_SSL`, `DATABASE_CA_CERT`, `MASTER_ADMIN_EMAILS`, `GOOGLE_CLIENT_ID`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_ENDPOINT`; `S3_BUCKET_…`, `S3_PREFIX_…`, `S3_PUBLIC_BASE_URL_…` for each museum |
| Kept beside them, never on the site | `DIRECT_DATABASE_URL`, for the migration |
| Said by us | `SUTRADHAR_ADDRESS`; `SUTRADHAR_LOOK_ONLY`; `SUTRADHAR_DOORS`, each released museum with its own address (`clay=https://…, hand-block=https://…`), all of them each time; `SUTRADHAR_MAIL_FROM` and `SUTRADHAR_MAIL_REGION`, for letters. They stay as they were said when the script runs again |
| In each museum's own project, for its release | `SUTRADHAR_URL`, `NEXT_PUBLIC_SUTRADHAR_ORIGIN`, `SUTRADHAR_PREVIEW_SECRET`, `SUTRADHAR_VALUES=1`. What each does and how it goes in: [MUSEUM-SIDE.md](MUSEUM-SIDE.md) |
| Empty until wanted | `SUTRADHAR_RUPEES_PER_DOLLAR`, `DATABASE_POOL_MAX`, `SUTRADHAR_OPENAI_CHALLENGE` |
| Never there | `SUTRADHAR_LOCAL`, `SUTRADHAR_DEV_SIGNIN`, `SUTRADHAR_USE_DATABASE` |

`DATABASE_SSL`, `DATABASE_CA_CERT`, `S3_ENDPOINT` and an `S3_PREFIX_…` may be empty; the script says so. An empty prefix is right only if that museum itself runs without one.

## Opening a museum

`SUTRADHAR_LOOK_ONLY` names the museums that can only be looked at and drafted in. Stone, clay and hand block are open since 25 December 2026, metal since its release.

1. **Is what we have what visitors have?** `source.commit` in `museums/<id>/manifest.json` must be the commit of its live site: our copy of its checks is made from it. Look again before every opening. If not, make the museum's files anew (`bash scripts/museums/again.sh <museum> <its repository> <the live commit>`).
2. Its address must be an allowed origin of the Google client.
3. Its address goes into `SUTRADHAR_DOORS`; deploy Sutradhar again.
4. Then the museum's own four settings, then the museum's release. `SUTRADHAR_PREVIEW_SECRET` is carried over from the store where `settings.mjs` keeps it, straight into the museum's project, without being shown.
5. Take it out of `SUTRADHAR_LOOK_ONLY`, deploy again. When no museum waits any more, say `SUTRADHAR_LOOK_ONLY=none`: the script takes no empty value, and no museum is called so. Publish one small change, see it in the museum, put it back, see that too.

What is published is in the live museum at once. In stone, works, film, opening hour and introduction go out as a numbered release; settings go out by themselves and make no release.

## A first day, from nothing

Only an owner can:

- name the address, and add it (`https://…`, no path) to the Google client's authorized JavaScript origins. Without it nobody can sign in;
- add it to the bucket's CORS for `PUT` with the headers `content-type` and `cache-control`. Without it no file can be uploaded;
- confirm who is in `MASTER_ADMIN_EMAILS`;
- read the museums' shared access list. It counts here **from the first minute and in every museum**: curator there is Curator here, admin there is Editor here and may publish; a whole domain gives it to everybody there. `node scripts/deploy/with-live.mjs access` counts it, reads only and names nobody.

Then: a preview without a database, in which `/` leads to `/sutradhar` and the sign-in page says that signing in is not set up; a copy of the shared database, made by whoever may; the settings; the tables; production with every museum look-only (`SUTRADHAR_LOOK_ONLY=*`); the trial above, and with a Google account that is not on the roster, which must be refused, by its address, and not signed in; then the museums, one after the other.

## Who can come in

Only who is on the roster: an owner by the settings, an address or whole domain added under "People and access", or one in the museums' shared access list. Everybody else is told which address they used, gets no session, and leaves no row in `users`. Taken off or suspended, their sessions and connections end at once. The first owner is whoever is in `MASTER_ADMIN_EMAILS` and proves that address through Google or a letter to it. Nobody becomes owner by being first; a password counts only for an address that was proved, and the dev sign-in does not exist in production.

- With `SUTRADHAR_MAIL_FROM` set, invitations, new passwords and requests go out, and so does the hourly news each person chose under their account. Without it the pages say that no letter is sent, and an owner can copy a link to pass on.
- The second step is off for everybody until they turn it on under "Your account". `SUTRADHAR_SEAL` must be set and stay as it is: with another one the app's codes are not readable, and only recovery codes open.
- **An owner named in `MASTER_ADMIN_EMAILS` who has lost both phone and recovery codes** cannot be helped by another owner in the pages. Whoever keeps the database removes their row, by hand: `DELETE FROM sd_second WHERE person = (SELECT id FROM users WHERE email = '…')`.

## Taking it back

| What | How |
|---|---|
| All writing, at once | `SUTRADHAR_LOOK_ONLY` set to `*`, and beside it the names of museums that wait for their release, if there are any; deploy again. Signing in still writes |
| The site | Vercel's instant rollback, or take the address away. The museums do not need Sutradhar and go on |
| The site, to a version from before `028_own_keys` | It does not know people's own keys (`sd_runs.own`, `own` of a task in `sd_makes`): whatever was begun with one, and still waits or works, its scheduler would take up with the museum's key, and the museum would pay. Holding alone only puts that off. So first, in the running version, press "Stop the agents of all museums" under Settings, Connections (an owner of every museum). Then, in each museum under Agents, open every job that waits for the agent or is working and press "Stop": a job does not show whose key pays, so all of them. Then roll back, and let the agents go on. Whoever lets a job try again from then on does it with the museum's key, as with every job of that version |
| The site, to a version from before `012_helpers` | First `node scripts/deploy/with-live.mjs narrow`, which only counts, then the same with `end`: it ends the helpers and the connections kept to less, which an older version would let do all their person may. Then roll back at once, and run it once more: until then people could make new ones. Those people connect again |
| The site, to a version from before `011_second_step` | It lets everybody in without the second step |
| The site, to a version from before `010_roster` | It opens the door again to whoever is suspended, refused or past their end but still has a role. Take their roles away first |
| One publication | "Put back" under Publish, or the history in the museum's own studio |
| One person | Suspend them under People and access: out at once, also when the museums' list would let them in |
| Everybody's sign-in | Sessions lie in the museums' `sessions`: do not empty it, that signs people out of the museums too. Take the address away instead |
| The tables | Leave them. A released museum reads `sd_values`, and `sd_changes` for a link to drafts; without them it is as it was built. Dropping them loses values, drafts, the bin and safety copies: only on the owner's word |

What was published stays published when the site goes.
