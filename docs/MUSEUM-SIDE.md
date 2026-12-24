# The museums' side

What a museum's own program does for Sutradhar, and what Sutradhar has to send. All of it is off until it is configured. Written for whoever builds the other end.

| Setting, in the museum | When it is read | What it turns on |
| --- | --- | --- |
| `SUTRADHAR_URL` | build | `/sutradhar/:path*` is forwarded to `<it>/sutradhar/:path*`; staff see "Open in Sutradhar" |
| `NEXT_PUBLIC_SUTRADHAR_ORIGIN` | build | Sutradhar's own address may frame `/gallery` and use `?review` and `?preview` |
| `SUTRADHAR_PREVIEW_SECRET` | run | signed `?preview=` links show drafts; 32 characters or more, the same in Sutradhar |
| `SUTRADHAR_VALUES=1` | run | clay and hand block read `sd_values` |

Both addresses are `https://<host>` with nothing behind them, not even a slash. A wrong `SUTRADHAR_URL` stops the build; a wrong origin counts as none.
Sutradhar under a museum's own `/sutradhar` may use `?review` and `?preview` of that museum without the second setting. It cannot frame another museum from there: only the own address can.

With `SUTRADHAR_URL` set, the museum's own header rule leaves out `/sutradhar` and all below it, because it switches the microphone off (`Permissions-Policy`), and makers record there. Only Sutradhar's own headers stand on those paths, so Sutradhar sends all it needs itself. Look at a real answer after a museum's first release with it: `curl -sI https://<museum>/sutradhar`.

## `?review`

Open `/gallery?review=&autostart=#zone=<room>` in a frame; `autostart` skips the door. Another `#zone=` takes the visitor to that room, once they are inside. Every message is `{ sutradhar: 1, … }`; the museum answers its parent only, and only at the address above.

- to the museum: `{ type: 'hello' }`, `{ type: 'look', id? }`
- from the museum: `{ type: 'ready', museum }`; `{ type: 'look', id, museum, at }` as the answer; `{ type: 'point', museum, at }` when "Point at this" is pressed
- from the museum: `{ type: 'escape', museum }` when Escape is pressed and the museum has nothing of its own to close (a panel, a menu, the locked mouse, in stone also the film, a piece, a station, the camera, the tour); not while somebody types. The office makes its large window small again. A locked mouse takes the first Escape for itself
- `at` is null while the museum loads, else `{ room, place: [x, y, z], look: { yawDeg, pitchDeg }, hour, quality, record: { type, id } | null, picture }`. Heading 0 is north, 90 east. `picture` is a JPEG as `data:`, at most 1280 wide, or null. It fits `PointBody`.
- In clay and hand block `place[1]` is always 0, also on a balcony. In stone it is the height of the floor.
- Clay's older `?review` also shows the names of the traditions that are not confirmed, each marked “Unconfirmed” from the next release on. It has no sign-in: whoever writes `?review` behind the address sees them. The messages above are another thing: only a frame inside Sutradhar gets them.

## `?preview=<token>`

`v1.<payload>.<signature>`, both base64url. Payload: JSON `{ m: museum, e: exhibition id, exp: seconds since 1970 }`, `exp` at most an hour ahead. Signature: HMAC-SHA256 with the secret over the text `sutradhar-preview.v1.<payload>`. Sign it on the server, for somebody who may read that museum.

The museum lays the changes in state `draft` over what visitors see (not `proposed`). In the page nothing is written to the museum's `/api`, whatever is pressed. A bad or old link shows the museum as visitors see it, and says so. A draft exhibition stays closed to such a link. Drafts are not checked by the museum's gate again.

## How fast the rooms run

`src/museum/sutradhar/pace.ts`, the same file in every museum. With `SUTRADHAR_URL` set, one visit in ten measures: each room once at most, from three seconds after arriving, for ten seconds, only while the visitor walks and sees the page. Sent is `{ room, tier, ms }`, the middle time between two pictures, to `/sutradhar/api/v1/museums/<id>/pace` of the museum's own site. No id, no place, no device. Nothing is sent with “do not track” or Global Privacy Control, with `?noanalytics`, or in a page Sutradhar opened. During those ten seconds each picture costs one number written into a list; the rest is done when the browser is idle.

## `sd_values`

One record is read by clay and hand block: scope `museum`, key `walking`, `{ speed: 0.6–2.5, run: 1–5 }` (metres a second). A value out of range changes nothing. Stone declares none. To offer it, the museum's manifest needs a type `walking`, `many: false`, of the museum, stored in `{ table: 'sd_values', key: 'walking' }`: add it only when the museum's release with this is out.

## When the museums' releases are out

- Stone keeps `mount` and `grey`, clay's tour keeps `chapter`, `cue` and `perch`. The adapters still say that they are lost: `scripts/museums/adapters/facts-stone.mjs` (`leftOver`, `stripped`), `facts-clay.mjs` (`lost`), and `DROPPED` in `tests/museums/gates.test.ts`. Make the two museums again after that.
- Works and tours saved in a museum's studio before the mend stay without these fields until they are saved again from the build's version.

## Metal, when it is taken over

Metal is made from stone, so take these from stone: the commit "Sutradhar under /sutradhar of this site …" with `src/museum/office.ts` and `tests/unit/sutradhar-door.test.ts`, then stone's branch `sutradhar/hooks`. Check that metal's own check keeps every field of a work (`tests/unit/stone-keeps.test.ts`). Its settings are the first three above, in the same four places as its other settings; no real address in the repository.

## Proof

`.github/workflows/together.yml`, by hand: a museum's real code and Sutradhar over one empty Postgres, in Chrome. The branches of the museums lie in `tests/together/bundles` until they are released; after that, name the released commit in `tests/together/museums.mjs`. It needs no secret and reaches no live museum.

The runner has no graphics chip: the museum paints there only while a picture is wanted, and at the lowest quality. Such a run proves that everything arrives, not how a room looks or how fast it is.
