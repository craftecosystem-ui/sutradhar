# Going live

One Vercel project (`sutradhar`), one shared database, the museums' own bucket. Nothing deploys by itself: a push only runs the checks. All commands from this folder, linked to the project (`npx vercel link --project sutradhar`), with `aws` and `vercel` signed in. No script prints a value.

## Before the first day

1. **Commit.** One of `main` with `checks` green: types, lint, tests (`tests/server/attacks.test.ts` among them) in PGlite and in Postgres 17.6, build, doors.
2. **Only the owner can:**
   - name the address, and add it (`https://…`, no path) to the Google client's authorized JavaScript origins. Without it nobody can sign in;
   - add it to the bucket's CORS for `PUT` with the headers `content-type` and `cache-control`. Without it no file can be uploaded;
   - confirm who is in `MASTER_ADMIN_EMAILS`;
   - read the museums' shared access list. It counts here **from the first minute and in every museum**: curator there is Curator here, admin there is Editor here and may publish; a whole domain gives it to everybody there. `node scripts/deploy/with-live.mjs access` counts it, reads only and names nobody.
3. **Settings.** `node scripts/deploy/settings.mjs SUTRADHAR_ADDRESS=https://…`, then `--check`.

| | Names |
|---|---|
| Made here once, at random | `SUTRADHAR_SEAL` (never changed: every key kept in the database is locked with it), `CRON_SECRET`, `SUTRADHAR_PREVIEW_SECRET` (the museums have the same one) |
| From the museums' stores | `DATABASE_URL`, `DATABASE_SSL`, `DATABASE_CA_CERT`, `MASTER_ADMIN_EMAILS`, `GOOGLE_CLIENT_ID`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_ENDPOINT`; `S3_BUCKET_…`, `S3_PREFIX_…`, `S3_PUBLIC_BASE_URL_…` for `STONE`, `CLAY`, `HAND_BLOCK` |
| Kept beside them, never on the site | `DIRECT_DATABASE_URL`, for the migration |
| Said by us | `SUTRADHAR_ADDRESS`; `SUTRADHAR_LOOK_ONLY`, at first `*, stone, metal`; `SUTRADHAR_DOORS`, each released museum with its own address (`clay=https://…, hand-block=https://…`), all of them each time; `SUTRADHAR_MAIL_FROM` and `SUTRADHAR_MAIL_REGION`, for letters. They stay as they were said when the script runs again |
| In each museum's own project, for its release | `SUTRADHAR_URL` and `NEXT_PUBLIC_SUTRADHAR_ORIGIN`, both Sutradhar's own address, there before the build and added with `--no-sensitive` (docs/MUSEUM-SIDE.md says why); `SUTRADHAR_PREVIEW_SECRET`, the same as here; `SUTRADHAR_VALUES=1`. What each does: docs/MUSEUM-SIDE.md |
| Empty until wanted | `SUTRADHAR_RUPEES_PER_DOLLAR`, `DATABASE_POOL_MAX` |
| Never there | `SUTRADHAR_LOCAL`, `SUTRADHAR_DEV_SIGNIN`, `SUTRADHAR_USE_DATABASE` |

`DATABASE_SSL`, `DATABASE_CA_CERT`, `S3_ENDPOINT` and an `S3_PREFIX_…` may be empty; the script says so. An empty prefix is right only if that museum itself runs without one.

When a museum is released with Sutradhar: its address must be an allowed origin of the Google client; its name goes into `SUTRADHAR_DOORS`, deploy Sutradhar again, then its own four names, then the museum. The secret goes over without being shown, from the museum's folder: `aws ssm get-parameter --name /iit/sutradhar/SUTRADHAR_PREVIEW_SECRET --with-decryption --region ap-south-1 --query Parameter.Value --output text | tr -d '\r\n' | npx vercel env add SUTRADHAR_PREVIEW_SECRET production --sensitive` (Git Bash: `MSYS_NO_PATHCONV=1` before `aws`).

## The day

1. **A preview without a database.** Deploy with none of the settings. `/` must lead to `/sutradhar`, and the sign-in page must stand and say that signing in is not set up. It shows nothing else: that the packed functions find `museums/` is seen only in step 5. Sutradhar has never run on Vercel before this.
2. **A copy of the shared database**, made by whoever may.
3. **The tables:** `node scripts/deploy/with-live.mjs migrate`. By hand, never by the running site. It runs `001_ground`, `002_agents`, `003_checks_stories`, `004_own_agent_system`, `005_bin_companies_pace` and what has come since, and says so; a second run says "Nothing to do".
   - They make and extend only tables named `sd_…`; `strayStatement` (`src/server/db/migrate.ts`) refuses any other statement before it runs. No foreign key to a museum's table, so no trigger on one.
   - They lie in the schema `public` beside the museums' tables, **not in a schema of their own**. Row security is on with no policy: Supabase's public API gives nothing of them.
   - No museum's table is altered. The running site does write rows in them: `users` and `sessions` at a sign-in; content, makers, exhibitions, files, comments, prints, enquiries, history and audit when somebody publishes or moderates.
4. **Production**, with every museum look-only.
5. **Try, as an owner:** sign in; every museum opens and says that it can only be looked at and drafted in; a draft in clay; "Check" on it (this proves that the museums' own checks are in the package); take the draft back. Then, with a Google account that is not on the roster: it is refused, by its address, and is not signed in.
6. **The clock.** `vercel.json` has Vercel ask `/sutradhar/api/cron` every five minutes, with `CRON_SECRET` as the Bearer. Vercel's list of cron runs must show 200.
7. **Open clay and hand block:** `node scripts/deploy/settings.mjs "SUTRADHAR_LOOK_ONLY=stone, metal"`, and deploy again: a running deployment keeps its old settings. Publish one small change in clay, see it in the museum, put it back, see that too. Then upload one picture and put it in the bin.

## Who can come in

Only who is on the roster: an owner by the settings, an address or whole domain added under "People and access", or one in the museums' shared access list. Everybody else is told which address they used, gets no session, and leaves no row in `users`. Taken off or suspended, their sessions and connections end at once. The first owner is whoever is in `MASTER_ADMIN_EMAILS` and proves that address through Google or a letter to it. Nobody becomes owner by being first; a password counts only for an address that was proved, and the dev sign-in does not exist in production.

### When the roster and passwords go live (`010_roster`)

1. `with-live.mjs migrate` **before** the deployment. The running version goes on with it; the new version does not stand without it.
2. Everybody signs in once more: only sessions written down in `sd_sessions` count from then on.
3. With `SUTRADHAR_MAIL_FROM` set, invitations, new passwords and requests go out, **and so does the hourly news** each person chose under their account. Without it the pages say that no letter is sent, and an owner can copy a link to pass on.
4. Try: an address that is not on the list asks for access; the owner gets a letter and lets it in; "Forgot password?" for an address of your own; then sign in with that password.
5. **Going back to an older version** opens the door again to whoever is suspended, refused or past their end but still has a role: the older one does not know these. Take their roles away first.

### When the second step goes live (`011_second_step`)

1. `with-live.mjs migrate` **before** the deployment: the new version asks these tables at every sign-in and does not stand without them. The running version goes on with them.
2. Nothing changes for anybody until they turn it on under "Your account". `SUTRADHAR_SEAL` must be set, and stay as it is: with another one the app's codes are not readable, and only recovery codes open.
3. **An owner named in `MASTER_ADMIN_EMAILS` who has lost both phone and recovery codes** cannot be helped by another owner in the pages. Whoever keeps the database removes their row, by hand: `DELETE FROM sd_second WHERE person = (SELECT id FROM users WHERE email = '…')`.
4. **Going back to an older version** lets everybody in without the second step.

## What works on the first day

- **Clay, hand block,** once opened: works, words, makers, exhibitions, translations, files, drafts, proposals, checks, publishing, putting back, the bin, comments and prints. What is published is in the **live museum at once**: both read these rows already, and our copies of their checks are made from the commits that are live (`source.commit` in `museums/<id>/manifest.json`).
- **Stone:** look and draft. Our plan and checks come from its next release (branch `join/next`), not from what is live, so a release made here could name stands the live museum does not have. Opened after that release, once `source.commit` is the commit that is live.
- **Metal:** its rooms and plan.
- **Waits for each museum's next release:** drafts shown in its rooms, walking in it from "Walk and review", `/sutradhar` on its own site, the times of its rooms.

Whether a museum may be opened: `source.commit` of its manifest is the commit of its live site. Look again before every opening.

## Taking it back

| What | How |
|---|---|
| All writing, at once | `node scripts/deploy/settings.mjs "SUTRADHAR_LOOK_ONLY=*, stone, metal"`, deploy again. Signing in still writes |
| The site | Vercel's instant rollback, or take the address away. The museums do not need Sutradhar and go on |
| The site, to a version from before `012_helpers` | First `node scripts/deploy/with-live.mjs narrow`, which only counts, then the same with `end`: it ends the helpers and the connections kept to less, which an older version would let do all their person may. Then roll back at once, and run it once more: until then people could make new ones. Those people connect again |
| One publication | "Put back" under Publish, or the history in the museum's own studio |
| One person | Suspend them under People and access: out at once, also when the museums' list would let them in |
| Everybody's sign-in | Sessions lie in the museums' `sessions`: do not empty it, that signs people out of the museums too. Take the address away instead |
| The tables | Leave them: no museum reads `sd_…`. Dropping them loses drafts, the bin and safety copies: only on the owner's word |

What was published stays published when the site goes.
