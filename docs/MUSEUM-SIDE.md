# The museums' side

What a museum's own program does for Sutradhar, and what Sutradhar has to send. All of it is off until it is configured. Written for whoever builds the other end.

All four museums have all of this in the release that is live (`source.commit` in `museums/<id>/manifest.json`).

| Setting, in the museum | When it is read | What it turns on |
| --- | --- | --- |
| `SUTRADHAR_URL` | build | `/sutradhar` and `/sutradhar/:path+` are forwarded to the same address there; staff see "Open in Sutradhar" |
| `NEXT_PUBLIC_SUTRADHAR_ORIGIN` | build | Sutradhar's own address may frame `/gallery` and use `?review` and `?preview` |
| `SUTRADHAR_PREVIEW_SECRET` | run | signed `?preview=` links show drafts; 32 characters or more, the same in Sutradhar |
| `SUTRADHAR_VALUES=1` | run | the museum reads `sd_values`; without it, its settings are as it was built |

Both addresses are `https://<host>` with nothing behind them, not even a slash. A wrong `SUTRADHAR_URL` stops the build; a wrong origin counts as none.

The two rules cannot be one with `:path*`: where nothing follows, Vercel makes `/sutradhar/` of it, Sutradhar sends that back to `/sutradhar`, and so for ever. `next start` does not add the slash, so no proof on a computer or a runner shows it. After a museum's first release with it, ask the real address: `curl -sI https://<museum>/sutradhar` must not answer 308.

The museums are built on GitHub after `vercel pull`, and a value that Vercel keeps as Secret (what `vercel env add` does by itself) comes there as a placeholder. So the two that are read at the build go in with `--no-sensitive`: they are public addresses. The two that are read at run may stay secret:

```
printf https://… | npx vercel env add SUTRADHAR_URL production --no-sensitive
printf https://… | npx vercel env add NEXT_PUBLIC_SUTRADHAR_ORIGIN production --no-sensitive
```
Sutradhar under a museum's own `/sutradhar` may use `?review` and `?preview` of that museum without the second setting. It cannot frame another museum from there: only the own address can.

With `SUTRADHAR_URL` set, the museum's own header rule leaves out `/sutradhar` and all below it, because it switches the microphone off (`Permissions-Policy`), and makers record there. Only Sutradhar's own headers stand on those paths, so Sutradhar sends all it needs itself. Look at a real answer after a museum's first release with it: `curl -sI https://<museum>/sutradhar`.

## `?review`

Open `/gallery?review=&autostart=#zone=<room>` in a frame; `autostart` skips the door. Another `#zone=` takes the visitor to that room, once they are inside. Every message is `{ sutradhar: 1, … }`; the museum answers its parent only, and only at the address above.

- to the museum: `{ type: 'hello' }`, `{ type: 'look', id? }`
- from the museum: `{ type: 'ready', museum }`; `{ type: 'look', id, museum, at }` as the answer; `{ type: 'point', museum, at }` when "Point at this" is pressed
- from the museum: `{ type: 'escape', museum }` when Escape is pressed and the museum has nothing of its own to close (a panel, a menu, the locked mouse, in stone also the film, a piece, a station, the camera, the tour); not while somebody types. The office makes its large window small again. A locked mouse takes the first Escape for itself
- `at` is null while the museum loads, else `{ room, place: [x, y, z], look: { yawDeg, pitchDeg }, hour, quality, record: { type, id } | null, picture }`. Heading 0 is north, 90 east. `picture` is a JPEG as `data:`, at most 1280 wide, or null. It fits `PointBody`.
- In clay and hand block `place[1]` is always 0, also on a balcony. In stone it is the height of the floor.
- Clay's older `?review` also shows the names of the traditions that are not confirmed, each marked “Unconfirmed”. It has no sign-in: whoever writes `?review` behind the address sees them. The messages above are another thing: only a frame inside Sutradhar gets them.

## `?preview=<token>`

`v1.<payload>.<signature>`, both base64url. Payload: JSON `{ m: museum, e: exhibition id, exp: seconds since 1970 }`, `exp` at most an hour ahead. Signature: HMAC-SHA256 with the secret over the text `sutradhar-preview.v1.<payload>`. Sign it on the server, for somebody who may read that museum.

The museum lays the changes in state `draft` over what visitors see (not `proposed`). In the page nothing is written to the museum's `/api`, whatever is pressed. A bad or old link shows the museum as visitors see it, and says so. A draft exhibition stays closed to such a link. Drafts are not checked by the museum's gate again.

## How fast the rooms run

`src/museum/sutradhar/pace.ts`, the same file in every museum. With `SUTRADHAR_URL` set, one visit in ten measures: each room once at most, from three seconds after arriving, for ten seconds, only while the visitor walks and sees the page. Sent is `{ room, tier, ms }`, the middle time between two pictures, to `/sutradhar/api/v1/museums/<id>/pace` of the museum's own site. No id, no place, no device. Nothing is sent with “do not track” or Global Privacy Control, with `?noanalytics`, or in a page Sutradhar opened. During those ten seconds each picture costs one number written into a list; the rest is done when the browser is idle.

## `sd_values`

A museum reads, with `SUTRADHAR_VALUES=1`, one row for each line of the ledger (`docs/CONTROL.md`) that somebody has set: `key` is the line's id (`light.lamps`), `scope` where it holds (one place: `*`, `museum`, `exhibition:<id>`, `room:<id>` or `work:<type>/<id>`; then, in this order, `;lang:<id>`, `;hour:<id>`, `;quality:<id>`), `json` the value. The nearest wins, by the same `src/shared/reach.ts` as here.

- What may be set, with its form, its limits and what the museum does without it, stands in one file of the museum: `src/museum/sutradhar/settings.ts` in clay and hand block, `src/stone/sutradhar/settings.ts` in stone. The ledger is made from it, so a new line there needs `npx tsx scripts/museums/ledger.mjs <repository> --ref <commit>` here and nothing else.
- A row that is unknown, out of its limits or in a place it does not reach is left out, and the museum's own value holds. Without the switch, without the table, or when the query fails, the museum is as it was built.
- The values come with the museum's content (`/api/content`, in stone `/api/stone/content`), so they need no request of their own. `?static` leaves the content out, and with it the values.
- Of what a visitor chooses for themselves, their own choice goes first.
- After a museum's release: `npx tsx scripts/museums/ledger.mjs <repository> --ref <commit> --released <commit>`, then `--table`. That names the lines that release reads; before it, they are shown to nobody.

## Releases and later builds

A release row (`stone-releases`, stone and metal) holds `content`, the whole, and `over`: only what curators changed against the build. The museum lays `over` on the build that runs (`src/server/over.ts` there, `src/server/museum/built.ts` here), so a later build's works and corrected words arrive, and a curator's own field stays.

- `over`: `{ v: 1, pieces: { id: { field: value or null } }, added: [works], gone: [ids], film?, opening?, texts? }`.
- A release without `over` (before 30 December 2026) is shown as it was stored. Its next publication gets one, or "Back to what the museum’s build brings" sets the museum to release 0: the build itself.
- A museum's program without `src/server/over.ts` ignores `over` and shows `content`: nothing is lost, but it stays as it was published.
- After a museum's release, make `museums/<id>/content.json` from it again: Sutradhar knows a build by that file.

## Stone, since its release

- Released on 25 December 2026; `museums/stone` is made from that commit. Its own check keeps `mount` and `grey`, and the spoken lines of its film have lasting names.
- Works and tours that were saved in a museum's own studio before that release stay without these fields until they are saved again from the build's version.

## Metal

- Its code lies in `museum/` of its repository. `bash scripts/museums/again.sh metal <its repository> <the live commit>` makes its files here anew, reads the ledger and runs the tests that go with them.
- **Its exhibition `metal-bell` is made by the museum itself**, with all works as they are built, at the first request that needs the database: `https://<metal>/api/stone/content` answers 200 then. Until that request there is no row. The walk opens with what is built; here the lists are empty, every setting can be seen and drafted, and publishing says that there is no exhibition yet.
- The hour a visit begins in is `gold` until somebody sets another. The first publication keeps it.
- Its beds of the great machines are not among the stands: their names hold spaces. What else is left out, and why, stands in `leftOver` of the manifest.

## Proof

`.github/workflows/together.yml`, by hand: a museum's real code and Sutradhar over one empty Postgres, in Chrome. The museum is built from `main` of its public repository, which is what is released, with the Node it names; the run says the commit. A second part (`tests/together/path.mjs`) takes one text of stone from the first page to the visitors and back, at the size of a desk and of a telephone. It needs no secret and reaches no live museum.

The runner has no graphics chip: the museum paints there only while a picture is wanted, and at the lowest quality. Such a run proves that everything arrives, not how a room looks or how fast it is.
