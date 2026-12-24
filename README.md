# Sutradhar

One CMS for every virtual museum. How it is built and what is still missing: `docs/PLAN.md`. What a museum has to do: `docs/MUSEUM-SIDE.md`.

## On your own computer

You need Node 24 and this folder. In a terminal, in this folder:

```
npm ci
npm run local
```

`npm ci` is needed once, and again after an update. The first `npm run local` also builds Sutradhar, which takes a minute or more; later starts take seconds.

- **Address:** when it is ready it prints a link, `http://localhost:3401/…`. Open that. It signs you in as the test owner, `owner@example.org`, and goes on to <http://localhost:3400/sutradhar>. The link is a new one at every start, and works only on this computer.
- **Stop:** Ctrl+C in the terminal. What you did is kept.
- **After an update:** `npm run local -- --build`.
- **Begin again from nothing:** stop it and delete the folder `.data/local`.
- **Another port:** set `PORT`; the link then uses the next one.

**What is in it.** The works, rooms, walks and makers of clay, hand block and stone as their own builds bring them; metal has its rooms only, as it has no works yet. What curators changed in the live museums is not in it. What you plan is published by itself, once a minute. After twelve hours publishing asks for a new sign-in: stop it and start it again.

**What it cannot touch.** It has a database and a folder for files of its own, in `.data/local`, and never opens the live ones, whatever `.env.local` says. It sends no e-mail. The pictures of works are looked up at the museums' own websites, so an internet connection is needed to see them; nothing is written there. Otherwise only two things leave this computer, and only if you enter them yourself: a museum's key for agents, which is then used and costs money, and the address of another system under "Hooks".

**What does not work there.** Signing in with Google, showing drafts in a museum's own rooms, and walking through a museum inside Sutradhar, for that needs a museum that has been released with it.

**Memory.** Measured on GitHub's Windows computer with 4 processors (25 December 2026), without the browser, which needs its own:

| | At most |
|---|---|
| The first start, while it builds | 950 MB |
| Each start, while the database is prepared | 680 MB |
| Running, with stone checked whole and published | 620 MB |
| Running, nobody asking | 410 MB |

The first start took 52 seconds there and a later one 7; a laptop takes longer. With less than about 1.5 GB free, close other programs before the first start: building takes the most, and more processors can make it take more. On Linux it was more: 1.2 GB at most, and 580 MB at rest.
