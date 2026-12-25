# On your own computer

You need Node 24 and this folder. In a terminal, in this folder:

```bash
npm ci
npm run local
```

`npm ci` is needed once, and again after an update. The first `npm run local` also builds Sutradhar, which takes a minute or more; later starts take seconds.

- **Address:** when it is ready it prints a link, `http://localhost:3401/…`. Open that. It signs you in as the test owner, `owner@example.org`, and goes on to <http://localhost:3400/sutradhar>. The link is a new one at every start, and works only on this computer.
- **Stop:** Ctrl+C in the terminal. What you did is kept.
- **After an update:** `npm run local -- --build`.
- **Begin again from nothing:** stop it and delete the folder `.data/local`.
- **Another port:** set `PORT`; the link then uses the next one.

## What is in it

The works, rooms, walks and makers of all four museums as their own builds bring them; those of metal come from the code it is being built with. What curators changed in the live museums is not in it. What you plan is published by itself, once a minute. After twelve hours publishing asks for a new sign-in: stop it and start it again.

## What it cannot touch

It has a database and a folder for files of its own, in `.data/local`, and never opens the live ones, whatever `.env.local` says. It sends no e-mail. The pictures of works are looked up at the museums' own websites, so an internet connection is needed to see them; nothing is written there. Otherwise only two things leave this computer, and only if you enter them yourself: a museum's key for agents, which is then used and costs money, and the address of another system under "Hooks".

## What does not work there

- Signing in with Google.
- Showing drafts in a museum's own rooms.
- Walking through a museum inside Sutradhar. The museums allow this only from Sutradhar's own address online.
- Connecting Claude or ChatGPT in the browser: they cannot reach a computer of your own. A program that runs on the same computer can.

## Memory

Measured on GitHub's Windows computer with 4 processors (25 December 2026), without the browser, which needs its own:

| | At most |
|---|---|
| The first start, while it builds | 950 MB |
| Each start, while the database is prepared | 680 MB |
| Running, with stone checked whole and published | 620 MB |
| Running, nobody asking | 410 MB |

The first start took 52 seconds there and a later one 7; a laptop takes longer. With less than about 1.5 GB free, close other programs before the first start: building takes the most, and more processors can make it take more. On Linux it was more: 1.2 GB at most, and 580 MB at rest.

## While you change the program

- `npm run dev` starts it with every change shown at once, on port 3400, with a database of its own in `.data/`. To sign in there without Google, put two lines into `.env.local`: `SUTRADHAR_DEV_SIGNIN=1` and `MASTER_ADMIN_EMAILS=owner@example.org`. A new database holds a few samples; `SUTRADHAR_LOCAL_CONTENT=real` fills it with the museums' works. `.env.example` says what else can be set.
- `npm run check` runs the types, the rules of writing and all tests. The tests need no database and no network.
- The tests of the screens in Chrome run on GitHub: `ui.yml`, `controls.yml` and `days.yml`, started by hand.
